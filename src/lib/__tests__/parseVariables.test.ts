import type { Variable } from "../../../src-tauri/bindings/Variable"
import { evaluateVariables } from "../utils/parseVariables"

describe("Variable Evaluation Engine", () => {
    // Basic functionality tests
    describe("Basic Operations", () => {
        test("should handle simple arithmetic", () => {
            const input: Variable[] = [
                { var_name: "a", var_value: "2 + 3 * 4" },
                { var_name: "b", var_value: "(2 + 3) * 4" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "14" },
                { var_name: "b", var_value: "20" },
            ])
        })

        test("should handle variable substitution", () => {
            const input: Variable[] = [
                { var_name: "base", var_value: "10" },
                { var_name: "result", var_value: "($base * 2) + 5" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "base", var_value: "10" },
                { var_name: "result", var_value: "25" },
            ])
        })
    })

    // Edge case tests
    describe("Edge Cases", () => {
        test("should handle division by zero", () => {
            const input: Variable[] = [
                { var_name: "danger", var_value: "5 / (3 - 3)" },
            ]
            expect(() => evaluateVariables(input)).toThrow("Division by zero")
        })

        test("should handle deep nested parentheses", () => {
            const input: Variable[] = [
                { var_name: "deep", var_value: "((((2 + 3) * 4) ^ 2) / 10)" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "deep", var_value: "40" }])
        })

        test("should handle scientific notation", () => {
            const input: Variable[] = [
                { var_name: "tiny", var_value: "2e-3 * 1e3" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "tiny", var_value: "2" }])
        })
    })

    // Complex dependency tests
    describe("Complex Dependencies", () => {
        test("should handle diamond-shaped dependencies", () => {
            const input: Variable[] = [
                { var_name: "a", var_value: "5" },
                { var_name: "b1", var_value: "$a * 2" },
                { var_name: "b2", var_value: "$a + 10" },
                { var_name: "c", var_value: "$b1 + $b2" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "5" },
                { var_name: "b1", var_value: "10" },
                { var_name: "b2", var_value: "15" },
                { var_name: "c", var_value: "25" },
            ])
        })

        test("should throw on circular dependencies", () => {
            const input: Variable[] = [
                { var_name: "a", var_value: "$b + 1" },
                { var_name: "b", var_value: "$a * 2" },
            ]
            expect(() => evaluateVariables(input)).toThrow(
                "Circular dependency"
            )
        })
    })

    // Function handling tests
    // describe("Random Function Handling", () => {
    //     beforeAll(() => {
    //         jest.spyOn(Math, "random").mockReturnValue(0.5)
    //     })

    //     afterAll(() => {
    //         jest.restoreAllMocks()
    //     })

    //     test("should handle ran() function with expressions", () => {
    //         const input: Variable[] = [
    //             { var_name: "x", var_value: "ran(1, 3)" },
    //             { var_name: "y", var_value: "ran($x * 2, 10)" },
    //         ]
    //         const result = evaluateVariables(input)
    //         expect(result).toEqual([
    //             { var_name: "x", var_value: "2" }, // 1 + (3-1)*0.5
    //             { var_name: "y", var_value: "6" }, // 4 + (10-4)*0.5
    //         ])
    //     })
    // })

    // Error handling tests
    describe("Error Handling", () => {
        test("should throw on undefined variables", () => {
            const input: Variable[] = [
                { var_name: "a", var_value: "$ghost + 5" },
            ]
            expect(() => evaluateVariables(input)).toThrow(
                "Undefined variable: $ghost"
            )
        })

        test("should throw on invalid ran() arguments", () => {
            const input: Variable[] = [
                { var_name: "bad_ran", var_value: "ran(1, 2, 3)" },
            ]
            expect(() => evaluateVariables(input)).toThrow(
                "ran() requires 2 arguments"
            )
        })

        test("should throw on malformed expressions", () => {
            const input: Variable[] = [
                { var_name: "malformed", var_value: "3 + * 4" },
            ]
            expect(() => evaluateVariables(input)).toThrow()
        })
    })

    // Precision handling tests
    describe("Precision Handling", () => {
        test("should handle floating point precision", () => {
            const input: Variable[] = [
                { var_name: "float", var_value: "0.1 + 0.2" },
            ]
            const result = evaluateVariables(input)
            expect(result[0].var_value).toBe("0.3")
        })

        test("should handle very large numbers", () => {
            const input: Variable[] = [
                { var_name: "big", var_value: "1e20 * 1e20" },
            ]
            const result = evaluateVariables(input)
            expect(result[0].var_value).toBe("1e+40")
        })
    })

    // Operator precedence tests
    describe("Operator Precedence", () => {
        test("should respect PEMDAS order", () => {
            const input: Variable[] = [
                { var_name: "precedence", var_value: "3 + 4 * 2 / (1 - 5)^2" },
            ]
            const result = evaluateVariables(input)
            // 3 + (4*2)/((-4)^2) = 3 + 8/16 = 3.5
            expect(result).toEqual([
                { var_name: "precedence", var_value: "3.5" },
            ])
        })

        test("should handle right-associative exponent", () => {
            const input: Variable[] = [
                { var_name: "exp", var_value: "2^3^2" }, // 2^(3^2) = 2^9 = 512
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "exp", var_value: "512" }])
        })
    })
})
