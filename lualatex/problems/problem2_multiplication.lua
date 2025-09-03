-- File: problems/problem2_multiplication.lua

-- Import the base class
local Problem = require('problem_base')

-- Create the MultiplicationProblem CLASS that inherits from Problem
local MultiplicationProblem = {}
MultiplicationProblem.__index = MultiplicationProblem
setmetatable(MultiplicationProblem, { __index = Problem })

-- Implement the required method for the statement
function MultiplicationProblem:get_statement_text()
    local a, b = table.unpack(self.params)
    return string.format("Compute $%d \\times %d$.", a, b)
end

-- Implement the answer method
function MultiplicationProblem:get_answer_text()
    local a, b = table.unpack(self.params)
    return tostring(a * b)
end

-- Export the new class
return MultiplicationProblem
