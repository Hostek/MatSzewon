-- problem 2: multiplication
function problemStatement_problem2(a, b)
    return string.format([[Compute $%d \times %d$.]], a, b)
end

function ans_problem2(a, b)
    return tostring(a * b)
end
