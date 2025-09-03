-- File: problems/problem4_longword.lua

-- Import the base class
local Problem = require('problem_base')

-- Create the LongWordProblem CLASS that inherits from Problem
local LongWordProblem = {}
LongWordProblem.__index = LongWordProblem
setmetatable(LongWordProblem, { __index = Problem })

-- Implement the required method for the statement
function LongWordProblem:get_statement_text()
    local s1, s2, t1 = table.unpack(self.params)

    local paragraph = string.format([[A hiker walks from Camp~A to Camp~B at a constant speed of %d~km/h for %d~hours.
After a short rest, they return along the same trail at %d~km/h.
Assume motion is along a straight trail and turn-around time is negligible.]], s1, t1, s2)

    local list = [[\begin{itemize}
\item[(a)] How far is Camp~B from Camp~A?
\item[(b)] How long does the return trip take?
\item[(c)] What is the hiker's average speed for the entire out-and-back trip?
\end{itemize}]]

    return paragraph .. list
end

-- Implement the answer method
function LongWordProblem:get_answer_text()
    local s1, s2, t1 = table.unpack(self.params)
    local d = s1 * t1
    local t2 = d / s2
    local avg = (2 * d) / (t1 + t2)
    local function fmt(x)
        if math.abs(x - math.floor(x + 0.5)) < 1e-9 then
            return string.format("%d", math.floor(x + 0.5))
        else
            return string.format("%.2f", x)
        end
    end
    return string.format([[\begin{align*}
\text{(a)}\; d &= %d\text{ km}\\
\text{(b)}\; t_{\text{return}} &= %s\text{ h}\\
\text{(c)}\; v_{\text{avg}} &= %s\text{ km/h}
\end{align*}]], d, fmt(t2), fmt(avg))
end

-- Export the new class
return LongWordProblem
