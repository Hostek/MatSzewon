-- problem 5: simple permutations without repetition
-- n: number of distinct letters available; k: word length (k <= n)
function problemStatement_problem5(n, k)
    return string.format(
    [[How many distinct %d-letter strings can be formed using letters from a set of %d distinct letters, if no letter may be repeated?]],
        k, n)
end

function ans_problem5(n, k)
    local p = 1
    for i = 0, k - 1 do p = p * (n - i) end
    return tostring(p)
end
