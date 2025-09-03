-- File: problems/problem9_geometry.lua
local Problem = require('problem_base')
local GeometryProblem = {}
GeometryProblem.__index = GeometryProblem
setmetatable(GeometryProblem, { __index = Problem })

function GeometryProblem:get_statement_text()
    local leg1, leg2 = table.unpack(self.params)
    local question = string.format("A right-angled triangle has legs with lengths of %d and %d units.\\par " ..
        "Calculate the following, showing your work:", leg1, leg2)

    local list = [[\begin{itemize}
        \item[(a)] The length of the hypotenuse.
        \item[(b)] The area of the triangle.
    \end{itemize}]]

    return question .. list
end

function GeometryProblem:get_answer_text()
    local leg1, leg2 = table.unpack(self.params)
    local hypotenuse_sq = leg1 ^ 2 + leg2 ^ 2
    local hypotenuse = math.sqrt(hypotenuse_sq)
    local area = 0.5 * leg1 * leg2

    -- Check if hypotenuse is a whole number
    local hypo_text
    if hypotenuse == math.floor(hypotenuse) then
        hypo_text = string.format("%d", hypotenuse)
    else
        hypo_text = string.format("%.2f", hypotenuse)
    end

    return string.format([[\begin{align*}
        \text{(a) Hypotenuse: } & \sqrt{%d^2 + %d^2} = \sqrt{%d} \approx %s \text{ units} \\
        \text{(b) Area: } & \frac{1}{2} \times %d \times %d = %s \text{ square units}
    \end{align*}]], leg1, leg2, hypotenuse_sq, hypo_text, leg1, leg2, tostring(area))
end

return GeometryProblem
