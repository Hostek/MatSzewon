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

local function eval_arg_funcs(func_table)
    local out = {}
    for i, func in ipairs(func_table or {}) do
        out[i] = func()
    end
    return out
end

-- Main function to orchestrate the entire generation process.
local function main()
    -- STAGE 1: INSTANTIATION
    -- Load the exam structure and create all problem objects with "frozen" random values.

    local specs = require('exam_config')
    shuffle_table(specs)

    local problem_instances = {}
    for i, spec in ipairs(specs) do
        local ProblemClass = require(spec.class)
        -- Evaluate the random functions ONCE to get the fixed parameters.
        local final_args = eval_arg_funcs(spec.args)
        -- Create the object.
        local instance = ProblemClass:new(final_args)
        -- Store the instance AND its spec data (for points/space) together.
        table.insert(problem_instances, { instance = instance, spec = spec })
    end

    -- STAGE 2: RENDER PROBLEM STATEMENTS
    local statement_parts = {}
    for _, data in ipairs(problem_instances) do
        -- Use the stored instance and spec to render the statement.
        local stmt = data.instance:render_statement(data.spec)
        table.insert(statement_parts, '\\begin{problem}\n' .. stmt .. '\n\\end{problem}\n')
    end

    -- Write the exam problems file.
    local problems_outfile = io.open("exam_problems.texinc", "w")
    problems_outfile:write(table.concat(statement_parts, '\n'))
    problems_outfile:close()
    print("Successfully generated exam_problems.texinc")

    -- STAGE 3: RENDER ANSWER KEY
    local answer_parts = {}
    for _, data in ipairs(problem_instances) do
        -- Use the SAME instance to get the answer text.
        local ans_text = data.instance:get_answer_text()

        -- Format the answer. We'll include the points for reference.
        local points_label = ""
        if data.spec.points and data.spec.points > 0 then
            points_label = string.format("\\problempts{%s}", tostring(data.spec.points))
        end

        table.insert(answer_parts, '\\begin{problem}\n' .. ans_text .. points_label .. '\n\\end{problem}\n')
    end

    -- Write the answer key file.
    local answers_outfile = io.open("exam_answers.texinc", "w")
    answers_outfile:write(table.concat(answer_parts, '\n'))
    answers_outfile:close()
    print("Successfully generated exam_answers.texinc")
end

-- Run the main function.
main()
