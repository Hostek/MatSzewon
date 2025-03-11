type Variable = { var_name: string; var_value: string }

function evaluateVariables(variables: Variable[]): Variable[] {
    const variableMap = new Map<string, Variable>()
    for (const v of variables) {
        if (variableMap.has(v.var_name)) {
            throw new Error(`Duplicate variable name: ${v.var_name}`)
        }
        variableMap.set(v.var_name, v)
    }

    const dependencyMap = buildDependencyMap(variables, variableMap)
    const sortedVariables = topologicalSort(variables, dependencyMap)
    const computedValues = new Map<string, number>()

    for (const v of sortedVariables) {
        computedValues.set(
            v.var_name,
            evaluateVarValue(v.var_value, computedValues)
        )
    }

    return variables.map((v) => ({
        var_name: v.var_name,
        var_value: computedValues.get(v.var_name)!.toString(),
    }))
}

function buildDependencyMap(
    variables: Variable[],
    variableMap: Map<string, Variable>
) {
    const dependencyMap = new Map<string, string[]>()
    for (const v of variables) {
        const dependencies = extractDependencies(v.var_value)
        for (const dep of dependencies) {
            if (!variableMap.has(dep)) {
                throw new Error(`Variable ${dep} not found for ${v.var_name}`)
            }
        }
        dependencyMap.set(v.var_name, dependencies)
    }
    return dependencyMap
}

function extractDependencies(varValue: string): string[] {
    const regex = /\$([a-zA-Z_][a-zA-Z0-9_]*)/g
    const deps = new Set<string>()
    let match
    while ((match = regex.exec(varValue))) {
        deps.add(match[1])
    }
    return Array.from(deps)
}

function topologicalSort(
    variables: Variable[],
    dependencyMap: Map<string, string[]>
) {
    const adjList = new Map<string, string[]>()
    const inDegree = new Map<string, number>()
    const varNames = variables.map((v) => v.var_name)

    varNames.forEach((v) => {
        adjList.set(v, [])
        inDegree.set(v, 0)
    })

    dependencyMap.forEach((deps, v) => {
        deps.forEach((dep) => {
            adjList.get(dep)!.push(v)
            inDegree.set(v, (inDegree.get(v) || 0) + 1)
        })
    })

    const queue: string[] = varNames.filter((v) => inDegree.get(v) === 0)
    const sorted: string[] = []

    while (queue.length) {
        const u = queue.shift()!
        sorted.push(u)
        adjList.get(u)!.forEach((v) => {
            inDegree.set(v, inDegree.get(v)! - 1)
            if (inDegree.get(v) === 0) queue.push(v)
        })
    }

    if (sorted.length !== varNames.length) {
        throw new Error("Circular dependency detected")
    }

    return sorted.map((name) => variables.find((v) => v.var_name === name)!)
}

function evaluateVarValue(
    expr: string,
    computedValues: Map<string, number>
): number {
    const substituted = expr.replace(
        /\$([a-zA-Z_][a-zA-Z0-9_]*)/g,
        (_, name) => {
            if (!computedValues.has(name))
                throw new Error(`Undefined variable: $${name}`)
            return computedValues.get(name)!.toString()
        }
    )
    return evaluateExpression(substituted, computedValues)
}

function evaluateExpression(
    expr: string,
    computedValues: Map<string, number>
): number {
    let currentExpr = expr
    while (currentExpr.includes("ran(")) {
        currentExpr = currentExpr.replace(
            /ran\(([^)]*)\)/,
            (match, argsStr) => {
                const args = splitArgs(argsStr).map((arg) =>
                    evaluateExpression(arg, computedValues)
                )
                if (args.length !== 2)
                    throw new Error(`ran() requires 2 arguments`)
                const [a, b] = args
                return (Math.random() * (b - a) + a).toString()
            }
        )
    }
    return evaluateMath(currentExpr)
}

function splitArgs(argsStr: string): string[] {
    const args: string[] = []
    let current = ""
    let depth = 0

    for (const c of argsStr) {
        if (c === "," && depth === 0) {
            args.push(current.trim())
            current = ""
        } else {
            current += c
            if (c === "(") depth++
            else if (c === ")") depth--
        }
    }
    args.push(current.trim())
    return args
}

function evaluateMath(expr: string): number {
    const tokens = tokenize(expr)
    const postfix = shuntingYard(tokens)
    return evaluatePostfix(postfix)
}

function tokenize(expr: string): (number | string)[] {
    const regex = /(-?\d+\.?\d*|[-+*/^()])/g
    const tokens: (number | string)[] = []
    let match

    while ((match = regex.exec(expr))) {
        const token = match[0]
        if (/^[-+]?\d+\.?\d*$/.test(token)) {
            tokens.push(parseFloat(token))
        } else {
            tokens.push(token)
        }
    }
    return tokens
}

function shuntingYard(tokens: (number | string)[]): (number | string)[] {
    const output: (number | string)[] = []
    const stack: string[] = []
    const precedence: { [key: string]: number } = {
        "^": 4,
        "*": 3,
        "/": 3,
        "+": 2,
        "-": 2,
    }

    let prevToken: string | number | null = null

    for (const token of tokens) {
        if (typeof token === "number") {
            output.push(token)
            prevToken = token
        } else if (token === "(") {
            stack.push(token)
            prevToken = token
        } else if (token === ")") {
            while (stack.length && stack[stack.length - 1] !== "(") {
                output.push(stack.pop()!)
            }
            stack.pop()
            prevToken = token
        } else {
            while (
                stack.length &&
                isHigherPrecedence(stack[stack.length - 1], token, precedence)
            ) {
                output.push(stack.pop()!)
            }
            stack.push(token)
            prevToken = token
        }
    }

    while (stack.length) output.push(stack.pop()!)
    return output
}

function isHigherPrecedence(
    op1: string,
    op2: string,
    precedence: { [key: string]: number }
): boolean {
    if (op1 === "(") return false
    return (
        precedence[op1] > precedence[op2] ||
        (precedence[op1] === precedence[op2] && op2 !== "^")
    )
}

function evaluatePostfix(postfix: (number | string)[]): number {
    const stack: number[] = []
    for (const token of postfix) {
        if (typeof token === "number") {
            stack.push(token)
        } else {
            const b = stack.pop()!
            const a = stack.pop()!
            switch (token) {
                case "+":
                    stack.push(a + b)
                    break
                case "-":
                    stack.push(a - b)
                    break
                case "*":
                    stack.push(a * b)
                    break
                case "/":
                    stack.push(a / b)
                    break
                case "^":
                    stack.push(Math.pow(a, b))
                    break
                default:
                    throw new Error(`Unknown operator: ${token}`)
            }
        }
    }
    return stack[0]
}
