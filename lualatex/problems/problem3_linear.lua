function problemStatement_problem3(a, b, c, space)
    local stmt = string.format("Solve for $x$: $%dx + %d = %d$.", a, b, c)
    if space and space ~= "" then
        stmt = stmt .. "\n\n\\vspace*{" .. space .. "}"
    end
    return stmt
end

-- The ans_ function remains unchanged.
function ans_problem3(a, b, c)
    local num = (c - b)
    if num % a == 0 then
        return tostring(num // a)
    else
        local function gcd(x, y)
            while y ~= 0 do x, y = y, x % y end
            return math.abs(x)
        end
        local g = gcd(num, a)
        return string.format("%d/%d", num / g, a / g)
    end
end
