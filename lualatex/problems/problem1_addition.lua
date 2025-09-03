-- File: problems/problem1_addition.lua

-- Import the base class
local Problem = require('problem_base')

-- Create the AdditionProblem CLASS that inherits from Problem
local AdditionProblem = {}
AdditionProblem.__index = AdditionProblem
setmetatable(AdditionProblem, { __index = Problem })

-- Implement the required method for the statement
function AdditionProblem:get_statement_text()
    local a, b = table.unpack(self.params)
    return string.format("Compute $%d + %d$.", a, b)
end

-- Implement the answer method
function AdditionProblem:get_answer_text()
    local a, b = table.unpack(self.params)
    return tostring(a + b)
end

-- Export the new class
return AdditionProblem
