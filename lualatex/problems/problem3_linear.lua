-- problem 3: solve linear equation ax + b = c
-- expects integers a, b, c with a \neq 0
function problemStatement_problem3(a, b, c)
    return string.format([[Solve for $x$: $%d x + %d = %d$.]], a, b, c)
end

function ans_problem3(a, b, c)
    -- x = (c - b) / a (exact rational allowed)
    local num = (c - b)
    if num % a == 0 then
        return tostring(num // a)
    else
        -- return as a simplified fraction
        local function gcd(x, y)
            while y ~= 0 do x, y = y, x % y end
            return math.abs(x)
        end
        local g = gcd(num, a)
        return string.format("%d/%d", num / g, a / g)
    end
end
