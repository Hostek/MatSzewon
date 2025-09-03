-- File: problem_base.lua (Updated)

-- Define the Problem base "class"
local Problem = {}
Problem.__index = Problem

-- The "constructor" for our class.
function Problem:new(params)
    local instance = {}
    instance.params = params or {}
    setmetatable(instance, self)
    return instance
end

-- "Virtual" method for the problem statement text.
function Problem:get_statement_text()
    error("Subclass must implement get_statement_text()")
end

-- "Virtual" method for the answer key text.
function Problem:get_answer_text()
    error("Subclass must implement get_answer_text()")
end

-- This is the common rendering logic, now with points and spacing.
function Problem:render_statement(spec)
    -- spec is now a table, e.g., { space = '5cm', points = 3 }
    local space = spec and spec.space or nil
    local points = spec and spec.points or nil

    -- 1. Get the core text from the subclass
    local core_stmt = self:get_statement_text()

    -- 2. Construct the points label if provided
    local points_label = ""
    if points and points > 0 then
        -- We'll use a LaTeX command to handle the formatting.
        points_label = string.format("\\problempts{%d}", points)
    end

    -- 3. Combine the problem statement and the points label
    local full_stmt = core_stmt .. points_label

    -- 4. Add the optional spacing for the answer
    if space and space ~= "" then
        full_stmt = full_stmt .. "\n\n\\vspace*{" .. space .. "}"
    end

    -- 5. Return the final, complete string
    return full_stmt
end

return Problem
