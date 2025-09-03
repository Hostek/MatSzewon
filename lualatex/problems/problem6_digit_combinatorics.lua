-- File: problems/problem6_digit_combinatorics.lua
local Problem = require('problem_base')
local DigitCombinatoricsProblem = {}
DigitCombinatoricsProblem.__index = DigitCombinatoricsProblem
setmetatable(DigitCombinatoricsProblem, { __index = Problem })

-- A local helper function to shuffle the options for multiple choice
local function shuffle_table(t)
    local n = #t
    for i = n, 2, -1 do
        local j = math.random(i)
        t[i], t[j] = t[j], t[i]
    end
    return t
end

function DigitCombinatoricsProblem:get_statement_text()
    -- local digit_to_count = self.params[1]

    -- The core logic for calculating the correct answer
    local correct_answer
    local distractors
    -- if digit_to_count == 0 then
    -- Case 1: 0 is the last digit (_ _ 0). First digit 1-9, second 1-9. 9*9=81
    local case1 = 81
    -- Case 2: 0 is the middle digit (_ 0 _). First digit 1-9, last is {2,4,6,8}. 9*4=36
    local case2 = 36
    correct_answer = case1 + case2      -- 117
    distractors = { case1, case2, 120 } -- Common errors are forgetting a case or rounding.
    -- else
    --     -- This logic can be expanded for other digits, but we focus on the requested problem.
    --     -- For now, we'll stick to the d=0 case as it's the most interesting.
    --     correct_answer = 117
    --     distractors = { 81, 36, 120 }
    -- end

    local options = { correct_answer, distractors[1], distractors[2], distractors[3] }
    shuffle_table(options)

    local question = string.format(
        "Complete the sentence. Choose the correct answer from the options provided.\\par " ..
        "The total number of 3-digit even natural numbers, in which the digit %d appears exactly once, is",
        0)

    local choices = string.format(
        "\n\\begin{enumerate}[label=\\Alph*)]\\item %s \\item %s \\item %s \\item %s \\end{enumerate}",
        options[1], options[2], options[3], options[4])

    return question .. choices
end

function DigitCombinatoricsProblem:get_answer_text()
    -- For now, we hardcode the answer for the d=0 case.
    -- This could be made more dynamic if the statement logic were expanded.
    return "117"
end

return DigitCombinatoricsProblem
