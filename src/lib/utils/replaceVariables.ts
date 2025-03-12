import type { Variable } from "../../../src-tauri/bindings/Variable"

export function replaceVariables(v: Variable[], s: string): string {
    const variableMap = new Map<string, string>(
        v.map(({ var_name, var_value }) => [var_name, var_value])
    )

    return s.replace(/(?<!\\)\$(\w+)/g, (match, varName) => {
        return variableMap.get(varName) ?? match
    })
}
