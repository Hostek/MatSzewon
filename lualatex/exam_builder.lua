-- File: exam_builder.lua

-- Load all problem definitions first
dofile('problems/problem1_addition.lua')
dofile('problems/problem2_multiplication.lua')
dofile('problems/problem3_linear.lua')
dofile('problems/problem4_longword.lua')
dofile('problems/problem5_combinatorics.lua')

-- Seed RNG
math.randomseed(os.time())

-- Helper for random integers
function R(a, b) return math.random(a, b) end

-- Helper to evaluate function arguments
local function eval_args(args)
    local out = {}
    for i, v in ipairs(args or {}) do
        if type(v) == 'function' then out[i] = v() else out[i] = v end
    end
    return out
end

-- Main function to generate the TeX content
local function generate_exam_content()
    local specs = {
        { id = 'problem1', args = { 5, 8, "5cm" } },
        { id = 'problem1', args = { 7, function() return R(10, 15) end }, nil },
        { id = 'problem2', args = { 3, function() return R(4, 9) end },   nil },
        {
            id = 'problem3',
            args = { function() return R(2, 9) end,
                function() return R(1, 9) end,
                function() return R(10, 20) end, nil }
        },
        {
            id = 'problem4',
            args = { function() return R(30, 60) end,
                function() return R(10, 30) end,
                function() return R(2, 4) end, nil }
        },
        { id = 'problem5', args = { 5, 3, nil } },
        { id = 'problem3', args = { 2, 5, 17, nil } },
        { id = 'problem2', args = { function() return R(6, 12) end, 11 }, nil },
    }

    local output_parts = {} -- A list to hold the TeX for each problem

    for i, spec in ipairs(specs) do
        local fn_name = 'problemStatement_' .. spec.id
        local fn = _G[fn_name]
        if not fn then
            table.insert(output_parts, '\\par\\textbf{[Error]} Problem function ' .. fn_name .. ' not found.\\par\n')
        else
            local args = eval_args(spec.args)
            local stmt = fn(table.unpack(args))
            -- Use the standard 'problem' environment we defined in main.tex
            table.insert(output_parts, '\\begin{problem}\n' .. stmt .. '\n\\end{problem}\n')
        end
    end

    return table.concat(output_parts, '\n') -- Join all parts with newlines
end

-- Execute the logic
local exam_tex = generate_exam_content()
local outfile = io.open("exam_problems.texinc", "w")
outfile:write(exam_tex)
outfile:close()

print("Successfully generated exam_problems.texinc")
