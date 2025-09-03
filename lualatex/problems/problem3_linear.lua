-- File: problems/problem3_linear.lua

-- Import the base class
local Problem = require('problem_base')

-- Create the LinearProblem CLASS that inherits from Problem
local LinearProblem = {}
LinearProblem.__index = LinearProblem
setmetatable(LinearProblem, {__index = Problem})

-- Implement the required method for the statement
function LinearProblem:get_statement_text()
    local a, b, c = table.unpack(self.params)
    return string.format("Solve for $x$: $%dx + %d = %d$.", a, b, c)
end

-- Implement the answer method
function LinearProblem:get_answer_text()
    local a, b, c = table.unpack(self.params)
    local num = (c - b)
    if num % a == 0 then
        return tostring(num // a)
    else
        local function gcd(x, y)
            while y ~= 0 do x, y = y, x % y end
            return math.abs(x)
        end
        local g = gcd(num, a)
        return string.format("$%d/%d$", num / g, a / g)
    end
end

-- Export the new class
return LinearProblem