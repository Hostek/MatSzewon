-- File: exam_builder.lua (Updated)

math.randomseed(os.time())
function R(a, b) return math.random(a, b) end

local function shuffle_table(t)
    local n = #t
    for i = n, 2, -1 do
        local j = math.random(i)
        t[i], t[j] = t[j], t[i]
    end
    return t
end

local function eval_args(func_table)
    local out = {}
    for i, func in ipairs(func_table or {}) do
        out[i] = func()
    end
    return out
end

local function generate_exam_content()
    -- 1. Load the spec definitions from the auto-generated file.
    local specs = require('exam_config')

    -- 2. Shuffle the entire list of problems for random order.
    shuffle_table(specs)

    -- 3. Render the problems into TeX code.
    local output_parts = {}
    for i, spec in ipairs(specs) do
        local ProblemClass = require(spec.class)
        local final_args = eval_args(spec.args)
        local problem_instance = ProblemClass:new(final_args)
        local stmt = problem_instance:render_statement(spec)
        table.insert(output_parts, '\\begin{problem}\n' .. stmt .. '\n\\end{problem}\n')
    end

    return table.concat(output_parts, '\n')
end

local exam_tex = generate_exam_content()
local outfile = io.open("exam_problems.texinc", "w")
outfile:write(exam_tex)
outfile:close()

print("Successfully generated exam_problems.texinc from config.")
