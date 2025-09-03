-- File: exam_builder.lua

-- Seed the random number generator once at the start.
math.randomseed(os.time())

-- Helper function for generating a random integer.
function R(a, b) return math.random(a, b) end

-- Helper function to shuffle a table in-place using the Fisher-Yates algorithm.
local function shuffle_table(t)
    local n = #t
    for i = n, 2, -1 do
        local j = math.random(i)
        t[i], t[j] = t[j], t[i]
    end
    return t
end

-- Helper function to evaluate arguments that might be functions.
local function eval_args(args)
    local out = {}
    for i, v in ipairs(args or {}) do
        if type(v) == 'function' then out[i] = v() else out[i] = v end
    end
    return out
end

-- Main function to generate the content for the exam.
local function generate_exam_content()
    -- This is our master list of problem "templates".
    -- For each template, we define how to generate a problem of that type.
    local problem_templates = {
        { class = 'problems.problem1_addition',            args = function() return { R(10, 99), R(10, 99) } end,                space = '3cm', points = 1 },
        { class = 'problems.problem2_multiplication',      args = function() return { R(2, 12), R(2, 12) } end,                  space = '3cm', points = 1 },
        { class = 'problems.problem3_linear',              args = function() return { R(2, 9), R(1, 10), R(11, 50) } end,        space = '4cm', points = 2 },
        { class = 'problems.problem4_longword',            args = function() return { R(3, 6), R(8, 12), R(2, 4) } end,          space = '7cm', points = 5 },
        { class = 'problems.problem5_combinatorics',       args = function()
            local n = R(5, 8); return { n, R(2, n) }
        end,                                                                                                                     space = '4cm', points = 3 },
        { class = 'problems.problem6_digit_combinatorics', args = function() return { 0 } end,                                   space = '2cm', points = 4 },
        { class = 'problems.problem7_mean_scaling',        args = function() return { R(10, 20), R(2, 4), R(3, 5) } end,         space = '2cm', points = 3 },
        { class = 'problems.problem8_probability',         args = function() return { { -5, 5 }, R(5, 7), { -5, 5 }, R(5,
                7) } end,                                                                                                        space = '6cm', points = 5 },
        { class = 'problems.problem9_geometry',            args = function() return { R(3, 15), R(4, 20) } end,                  space = '5cm', points = 3 },
        { class = 'problems.problem10_quadratic',          args = function() return { R(1, 5), R(-5, 5), R(-10, 10), R(
            -3, 3) } end,                                                                                                        space = '2cm', points = 2 },
    }

    -- 1. Build the full list of 20 problems (2 of each type).
    local specs = {}
    for _, template in ipairs(problem_templates) do
        table.insert(specs, template) -- Add the first instance
        table.insert(specs, template) -- Add the second instance
    end

    -- 2. Shuffle the entire list of 20 problems for random order.
    shuffle_table(specs)

    -- 3. Render the problems into TeX code.
    local output_parts = {}
    for i, spec in ipairs(specs) do
        -- Dynamically load the problem class for the current spec.
        local ProblemClass = require(spec.class)

        -- Generate the random arguments for this specific problem instance.
        -- We wrap the args in a function to ensure they are re-randomized for each instance.
        local final_args = eval_args(spec.args())

        -- Create an instance of the problem with these arguments.
        local problem_instance = ProblemClass:new(final_args)

        -- Render the full statement using the method from the base class.
        -- It handles points and spacing automatically.
        local stmt = problem_instance:render_statement(spec)

        table.insert(output_parts, '\\begin{problem}\n' .. stmt .. '\n\\end{problem}\n')
    end

    return table.concat(output_parts, '\n')
end

-- Execute the logic and write the output file.
local exam_tex = generate_exam_content()
local outfile = io.open("exam_problems.texinc", "w")
outfile:write(exam_tex)
outfile:close()

print("Successfully generated exam_problems.texinc with 20 randomized problems.")
