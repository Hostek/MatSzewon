-- File: problems/problem8_probability.lua
local Problem = require('problem_base')
local ProbabilityProblem = {}
ProbabilityProblem.__index = ProbabilityProblem
setmetatable(ProbabilityProblem, { __index = Problem })

-- Helper to generate a unique set of random integers
local function generate_set(min_val, max_val, size)
    local s = {}
    local members = {}
    while #s < size do
        local val = math.random(min_val, max_val)
        if not members[val] then
            table.insert(s, val)
            members[val] = true
        end
    end
    table.sort(s)
    return s
end

-- We'll need this for the answer key
local function gcd(x, y)
    while y ~= 0 do x, y = y, x % y end
    return math.abs(x)
end

function ProbabilityProblem:get_statement_text()
    local x_range, x_size, y_range, y_size = table.unpack(self.params)

    local set_x = generate_set(x_range[1], x_range[2], x_size)
    local set_y = generate_set(y_range[1], y_range[2], y_size)

    -- Store generated sets for the answer function
    self.generated_sets = { X = set_x, Y = set_y }

    local question = string.format(
        "Two sets are given: $X = \\{%s\\}$ and $Y = \\{%s\\}$.\\par " ..
        "We draw one number, $x$, from set $X$ and one number, $y$, from set $Y$, to form an ordered pair $(x, y)$.\\par " ..
        "Calculate the probability of event $A$, which consists of drawing a pair $(x, y)$ that satisfies the condition $x \\cdot y \\ge 0$. Show your calculations.",
        table.concat(set_x, ", "), table.concat(set_y, ", ")
    )
    return question
end

function ProbabilityProblem:get_answer_text()
    local set_x = self.generated_sets.X
    local set_y = self.generated_sets.Y

    local total_outcomes = #set_x * #set_y

    local x_pos, x_neg, x_zero = 0, 0, 0
    for _, v in ipairs(set_x) do
        if v > 0 then
            x_pos = x_pos + 1
        elseif v < 0 then
            x_neg = x_neg + 1
        else
            x_zero = 1
        end
    end

    local y_pos, y_neg, y_zero = 0, 0, 0
    for _, v in ipairs(set_y) do
        if v > 0 then
            y_pos = y_pos + 1
        elseif v < 0 then
            y_neg = y_neg + 1
        else
            y_zero = 1
        end
    end

    -- Favorable outcomes: (pos*pos) + (neg*neg) + (zero from X * any from Y) + (any from X * zero from Y) - (double-counted zero*zero)
    local favorable_outcomes = (x_pos * y_pos) + (x_neg * y_neg) + (x_zero * #set_y) + (#set_x * y_zero) -
    (x_zero * y_zero)

    local common_divisor = gcd(favorable_outcomes, total_outcomes)

    return string.format("The probability is $%s/%s$.", favorable_outcomes / common_divisor,
        total_outcomes / common_divisor)
end

return ProbabilityProblem
