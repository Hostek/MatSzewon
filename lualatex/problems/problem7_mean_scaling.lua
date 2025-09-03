-- File: problems/problem7_mean_scaling.lua
local Problem = require('problem_base')
local MeanScalingProblem = {}
MeanScalingProblem.__index = MeanScalingProblem
setmetatable(MeanScalingProblem, { __index = Problem })

local function shuffle_table(t)
    local n = #t
    for i = n, 2, -1 do
        local j = math.random(i)
        t[i], t[j] = t[j], t[i]
    end
    return t
end

function MeanScalingProblem:get_statement_text()
    local initial_mean, k1, k2 = table.unpack(self.params)

    -- The sum of the new set is (k1+k2)*(a+b+c). The original sum is 3*initial_mean.
    -- The new mean is (k1+k2)*(3*initial_mean) / 6, which simplifies to (k1+k2)/2 * initial_mean.
    local correct_answer = (k1 + k2) / 2 * initial_mean

    -- Generate plausible wrong answers
    local distractor1 = (k1 + k2) * initial_mean
    local distractor2 = initial_mean
    local distractor3 = correct_answer + 5

    local options = { correct_answer, distractor1, distractor2, distractor3 }
    shuffle_table(options)

    local question = string.format("The arithmetic mean of three numbers $a, b, c$ is equal to %d. \\par " ..
        "Complete the sentence. The arithmetic mean of the six numbers $ %da, %db, %dc, %da, %db, %dc $ is equal to",
        initial_mean, k1, k1, k1, k2, k2, k2)

    local choices = string.format(
        "\n\\begin{enumerate}[label=\\Alph*)]\\item %s \\item %s \\item %s \\item %s \\end{enumerate}",
        options[1], options[2], options[3], options[4])

    return question .. choices
end

function MeanScalingProblem:get_answer_text()
    local initial_mean, k1, k2 = table.unpack(self.params)
    return tostring((k1 + k2) / 2 * initial_mean)
end

return MeanScalingProblem
