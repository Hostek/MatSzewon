function problemStatement_problem4(s1, s2, t1, space)
    local paragraph = string.format([[A hiker walks from Camp~A to Camp~B at a constant speed of %d~km/h for %d~hours.
After a short rest, they return along the same trail at %d~km/h.
Assume motion is along a straight trail and turn-around time is negligible.]], s1, t1, s2)

    local list = [[\begin{itemize}
\item[(a)] How far is Camp~B from Camp~A?
\item[(b)] How long does the return trip take?
\item[(c)] What is the hiker's average speed for the entire out-and-back trip?
\end{itemize}]]

    local stmt = paragraph .. list
    if space and space ~= "" then
        stmt = stmt .. "\n\n\\vspace*{" .. space .. "}"
    end
    return stmt
end

-- The ans_ function remains unchanged.
function ans_problem4(s1, s2, t1)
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
