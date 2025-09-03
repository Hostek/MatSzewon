-- File: exam_builder.lua

-- Note: We no longer need to load all problem files here.
-- The 'require' function will handle it dynamically.

math.randomseed(os.time())
function R(a, b) return math.random(a, b) end

local function eval_args(args)
    local out = {}
    for i, v in ipairs(args or {}) do
        if type(v) == 'function' then out[i] = v() else out[i] = v end
    end
    return out
end

local function generate_exam_content()
    -- The spec is now much more declarative and readable
    local specs = {
        { class = 'problems.problem1_addition',       args = { 5, 8 },                           space = '3cm' },
        { class = 'problems.problem1_addition',       args = { 7, function() return R(10, 15) end } }, -- No space
        { class = 'problems.problem2_multiplication', args = { 3, function() return R(4, 9) end }, space = '3cm' },
        { class = 'problems.problem3_linear',         args = { 2, 5, 17 },                       space = '4cm' },
        {
            class = 'problems.problem4_longword',
            args = { function() return R(30, 60) end,
                function() return R(10, 30) end,
                function() return R(2, 4) end },
            space = '7cm'
        },
        { class = 'problems.problem5_combinatorics', args = { 5, 3 }, space = '4cm' },
    }

    local output_parts = {}

    for i, spec in ipairs(specs) do
        -- 1. Dynamically load the problem class
        local ProblemClass = require(spec.class)

        -- 2. Evaluate the arguments
        local evaluated_args = eval_args(spec.args)

        -- 3. Create an instance of the problem
        local problem_instance = ProblemClass:new(evaluated_args)

        -- 4. Render the statement using the common method from the base class
        local stmt = problem_instance:render_statement(spec.space)

        table.insert(output_parts, '\\begin{problem}\n' .. stmt .. '\n\\end{problem}\n')
    end

    return table.concat(output_parts, '\n')
end

-- Execute the logic (no changes here)
local exam_tex = generate_exam_content()
local outfile = io.open("exam_problems.texinc", "w")
outfile:write(exam_tex)
outfile:close()

print("Successfully generated exam_problems.texinc")
