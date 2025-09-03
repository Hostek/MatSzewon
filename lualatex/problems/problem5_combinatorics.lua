-- File: problems/problem5_combinatorics.lua

-- Import the base class
local Problem = require('problem_base')

-- Create the CombinatoricsProblem CLASS that inherits from Problem
local CombinatoricsProblem = {}
CombinatoricsProblem.__index = CombinatoricsProblem
setmetatable(CombinatoricsProblem, { __index = Problem })

-- Implement the required method for the statement
function CombinatoricsProblem:get_statement_text()
    local n, k = table.unpack(self.params)
    return string.format(
        "How many distinct %d-letter strings can be formed using letters from a set of %d distinct letters, if no letter may be repeated?",
        k, n)
end

-- Implement the answer method
function CombinatoricsProblem:get_answer_text()
    local n, k = table.unpack(self.params)
    local p = 1
    for i = 0, k - 1 do p = p * (n - i) end
    return tostring(p)
end

-- Export the new class
return CombinatoricsProblem
