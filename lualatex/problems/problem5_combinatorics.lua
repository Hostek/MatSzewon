function problemStatement_problem5(n, k, space)
    local stmt = string.format(
        "How many distinct %d-letter strings can be formed using letters from a set of %d distinct letters, if no letter may be repeated?",
        k, n)
    if space and space ~= "" then
        stmt = stmt .. "\n\n\\vspace*{" .. space .. "}"
    end
    return stmt
end

function ans_problem5(n, k)
    local p = 1
    for i = 0, k - 1 do p = p * (n - i) end
    return tostring(p)
end
