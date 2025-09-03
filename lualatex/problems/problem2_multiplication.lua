function problemStatement_problem2(a, b, space)
    local stmt = string.format("Compute $%d \\times %d$.", a, b)
    if space and space ~= "" then
        stmt = stmt .. "\n\n\\vspace*{" .. space .. "}"
    end
    return stmt
end

function ans_problem2(a, b)
    return tostring(a * b)
end
