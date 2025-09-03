-- File: problems/problem10_quadratic.lua
local Problem = require('problem_base')
local QuadraticProblem = {}
QuadraticProblem.__index = QuadraticProblem
setmetatable(QuadraticProblem, { __index = Problem })

local function shuffle_table(t)
    local n = #t
    for i = n, 2, -1 do
        local j = math.random(i)
        t[i], t[j] = t[j], t[i]
    end
    return t
end

function QuadraticProblem:get_statement_text()
    local a, b, c, x = table.unpack(self.params)

    -- Function string representation, handling signs nicely
    local b_str = b > 0 and ("+ " .. b .. "x") or ("- " .. math.abs(b) .. "x")
    if b == 0 then b_str = "" end
    local c_str = c > 0 and ("+ " .. c) or ("- " .. math.abs(c))
    if c == 0 then c_str = "" end

    local func_str = string.format("%dx^2 %s %s", a, b_str, c_str)

    -- Calculate correct answer and distractors
    local correct_answer = a * x ^ 2 + b * x + c
    local distractor1 = a * x ^ 2 - b * x + c -- Common sign error
    local distractor2 = correct_answer + a
    local distractor3 = correct_answer - b

    local options = { correct_answer, distractor1, distractor2, distractor3 }
    shuffle_table(options)

    local question = string.format("For the quadratic function $f(x) = %s$, find the value of $f(%d)$.", func_str, x)

    local choices = string.format(
        "\n\\begin{enumerate}[label=\\Alph*)]\\item %s \\item %s \\item %s \\item %s \\end{enumerate}",
        options[1], options[2], options[3], options[4])

    return question .. choices
end

function QuadraticProblem:get_answer_text()
    local a, b, c, x = table.unpack(self.params)
    return tostring(a * x ^ 2 + b * x + c)
end

return QuadraticProblem
