-- File: problem_base.lua

-- Define the Problem base "class"
local Problem = {}
Problem.__index =
Problem                   -- This is the magic for inheritance: if a key is not in an instance, look for it in the class table.

-- The "constructor" for our class.
-- It takes a table of parameters for the problem.
function Problem:new(params)
    local instance = {}
    instance.params = params or {} -- Store the parameters
    setmetatable(instance, self)   -- Make it an "instance" of this class
    return instance
end

-- This is a "virtual" method. Subclasses MUST implement it.
function Problem:get_statement_text()
    error("Subclass must implement get_statement_text()")
end

-- This is a "virtual" method for the answer key.
function Problem:get_answer_text()
    error("Subclass must implement get_answer_text()")
end

-- This is the common logic that was repetitive before.
-- It calls the specific implementation and adds the spacing.
function Problem:render_statement(space)
    -- 1. Get the core text from the subclass
    local stmt = self:get_statement_text()

    -- 2. Add the optional spacing (common logic)
    if space and space ~= "" then
        stmt = stmt .. "\n\n\\vspace*{" .. space .. "}"
    end

    -- 3. Return the final, complete string
    return stmt
end

return Problem
