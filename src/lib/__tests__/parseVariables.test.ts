import type { Variable } from "../../../src-tauri/bindings/Variable"
import { evaluateVariables } from "../utils/parseVariables"

// @TODO test if ran() is working properly.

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
    }),
        describe("Basic Operations", () => {
            test("should handle simple arithmetic", () => {
                const input = [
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
                const input = [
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

    describe("Additional Basic Arithmetic", () => {
        test("should handle addition only", () => {
            const input = [{ var_name: "result", var_value: "1 + 2 + 3" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "6" }])
        })

        test("should handle subtraction only", () => {
            const input = [{ var_name: "result", var_value: "10 - 4 - 2" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "4" }])
        })

        test("should handle multiplication only", () => {
            const input = [{ var_name: "result", var_value: "2 * 3 * 4" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "24" }])
        })

        test("should handle division only", () => {
            const input = [{ var_name: "result", var_value: "100 / 5 / 2" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "10" }])
        })

        test("should handle mixed operations", () => {
            const input = [
                { var_name: "result", var_value: "2 + 3 - 1 * 4 / 2" },
            ]
            // Calculation: 1*4=4, 4/2=2 then 2+3-2=3
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "3" }])
        })
    })

    describe("Operator Precedence", () => {
        test("should handle operator precedence without parentheses", () => {
            const input = [{ var_name: "result", var_value: "2 + 3 * 4 - 5" }]
            // 3*4=12, then 2+12=14, then 14-5=9
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "9" }])
        })

        test("should override precedence with parentheses", () => {
            const input = [{ var_name: "result", var_value: "2 * (3 + 4) - 5" }]
            // (3+4)=7, then 2*7=14, then 14-5=9
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "9" }])
        })

        test("should handle nested parentheses", () => {
            const input = [
                { var_name: "result", var_value: "((2 + 3) * (4 - 2))" },
            ]
            // (2+3)=5, (4-2)=2, then 5*2=10
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "10" }])
        })

        test("should handle extra parentheses", () => {
            const input = [{ var_name: "result", var_value: "(((2+3)))" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "5" }])
        })
    })

    describe("Variable Substitution", () => {
        test("should handle multiple substitutions", () => {
            const input = [
                { var_name: "a", var_value: "2" },
                { var_name: "b", var_value: "3" },
                { var_name: "result", var_value: "$a * $b" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "2" },
                { var_name: "b", var_value: "3" },
                { var_name: "result", var_value: "6" },
            ])
        })

        test("should handle variable appearing multiple times", () => {
            const input = [
                { var_name: "a", var_value: "5" },
                { var_name: "result", var_value: "$a + $a" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "5" },
                { var_name: "result", var_value: "10" },
            ])
        })

        test("should handle variable names that are substrings", () => {
            const input = [
                { var_name: "a", var_value: "2" },
                { var_name: "ab", var_value: "3" },
                { var_name: "result", var_value: "$a + $ab" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "2" },
                { var_name: "ab", var_value: "3" },
                { var_name: "result", var_value: "5" },
            ])
        })

        test("should throw on self referencing variable", () => {
            const input = [{ var_name: "a", var_value: "$a + 1" }]
            expect(() => evaluateVariables(input)).toThrow(
                "Circular dependency"
            )
        })

        test("should throw on undefined variable", () => {
            const input = [{ var_name: "result", var_value: "5 + $undefined" }]
            expect(() => evaluateVariables(input)).toThrow("Undefined variable")
        })
    })

    describe("Complex Dependencies", () => {
        test("should handle diamond-shaped dependencies", () => {
            const input = [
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
            const input = [
                { var_name: "a", var_value: "$b + 1" },
                { var_name: "b", var_value: "$a * 2" },
            ]
            expect(() => evaluateVariables(input)).toThrow(
                "Circular dependency"
            )
        })

        test("should handle deep dependency chain", () => {
            const input = [
                { var_name: "a", var_value: "1" },
                { var_name: "b", var_value: "$a + 1" },
                { var_name: "c", var_value: "$b + 1" },
                { var_name: "d", var_value: "$c + 1" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "1" },
                { var_name: "b", var_value: "2" },
                { var_name: "c", var_value: "3" },
                { var_name: "d", var_value: "4" },
            ])
        })

        test("should handle complex dependency chain", () => {
            const input = [
                { var_name: "a", var_value: "2" },
                { var_name: "b", var_value: "$a * 3" },
                { var_name: "c", var_value: "$b + $a" },
                { var_name: "d", var_value: "$c - $a" },
                { var_name: "e", var_value: "$d / 2" },
            ]
            // a=2, b=6, c=8, d=6, e=3
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "a", var_value: "2" },
                { var_name: "b", var_value: "6" },
                { var_name: "c", var_value: "8" },
                { var_name: "d", var_value: "6" },
                { var_name: "e", var_value: "3" },
            ])
        })

        test("should throw on circular dependency chain", () => {
            const input = [
                { var_name: "a", var_value: "$b + 1" },
                { var_name: "b", var_value: "$c + 1" },
                { var_name: "c", var_value: "$a + 1" },
            ]
            expect(() => evaluateVariables(input)).toThrow(
                "Circular dependency"
            )
        })
    })

    describe("Error Handling", () => {
        test("should throw on invalid syntax", () => {
            const input = [{ var_name: "result", var_value: "2 + * 3" }]
            expect(() => evaluateVariables(input)).toThrow()
        })

        test("should throw on missing closing parenthesis", () => {
            const input = [{ var_name: "result", var_value: "(2 + 3" }]
            expect(() => evaluateVariables(input)).toThrow(
                "Unknown operator: ("
            )
        })

        test("should throw on division by zero", () => {
            const input = [{ var_name: "result", var_value: "10 / 0" }]
            expect(() => evaluateVariables(input)).toThrow("Division by zero")
        })

        // @TODO handle this
        // test("should throw on invalid characters", () => {
        //     const input = [{ var_name: "result", var_value: "2 + abc" }]
        //     expect(() => evaluateVariables(input)).toThrow("Invalid expression")
        // })

        test("should throw on multiple operators error", () => {
            const input = [{ var_name: "result", var_value: "5 ++ 3" }]
            expect(() => evaluateVariables(input)).toThrow(
                "Invalid operator placement for '+'"
            )
        })

        test("should throw on just operator", () => {
            const input = [{ var_name: "result", var_value: "*" }]
            expect(() => evaluateVariables(input)).toThrow(
                "Invalid operator placement for '*'"
            )
        })
    })

    describe("Edge Cases", () => {
        test("should throw on empty expression", () => {
            const input = [{ var_name: "result", var_value: "" }]
            expect(() => evaluateVariables(input)).toThrow("Empty expression")
        })

        test("should handle whitespace properly", () => {
            const input = [
                { var_name: "result", var_value: "   2   +  3   *  4   " },
            ]
            // 3*4=12 then 2+12=14
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "14" }])
        })

        test("should handle large numbers", () => {
            const input = [
                { var_name: "result", var_value: "1000000 * 1000000" },
            ]
            const result = evaluateVariables(input)
            expect(result).toEqual([
                { var_name: "result", var_value: "1000000000000" },
            ])
        })

        test("should handle negative numbers", () => {
            const input = [{ var_name: "result", var_value: "-5 + 10" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "5" }])
        })

        test("should handle unary minus", () => {
            const input = [{ var_name: "result", var_value: "-(3 + 2)" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "-5" }])
        })

        test("should handle multiple unary minuses", () => {
            const input = [{ var_name: "result", var_value: "--5" }]
            // --5 should evaluate to 5
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "5" }])
        })

        test("should handle mixed unary plus and minus", () => {
            const input = [{ var_name: "result", var_value: "5 + -3" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "2" }])
        })

        test("should handle parentheses with subtraction", () => {
            const input = [{ var_name: "result", var_value: "(10- (3+2))" }]
            // (3+2)=5, so 10-5=5
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "5" }])
        })

        test("should handle deeply nested parentheses", () => {
            const input = [{ var_name: "result", var_value: "((((2))))" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "2" }])
        })
    })

    describe("Decimal Arithmetic", () => {
        test("should handle decimal addition", () => {
            const input = [{ var_name: "result", var_value: "2.5 + 3.5" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "6" }])
        })

        test("should handle decimal multiplication", () => {
            const input = [{ var_name: "result", var_value: "2.5 * 4" }]
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "10" }])
        })

        test("should handle decimal subtraction", () => {
            const input = [{ var_name: "result", var_value: "5.5 - 2.2" }]
            // 5.5 - 2.2 = 3.3
            const result = evaluateVariables(input)
            expect(result).toEqual([{ var_name: "result", var_value: "3.3" }])
        })
    })

    describe("Some Tests", () => {
        test("should throw on empty expression", () => {
            const input = [{ var_name: "empty", var_value: "" }]
            expect(() => evaluateVariables(input)).toThrow("Empty expression")
        })

        // @TODO handle this
        // test("should throw on invalid tokens", () => {
        //     const input = [{ var_name: "bad", var_value: "2 + abc" }]
        //     expect(() => evaluateVariables(input)).toThrow(
        //         "Invalid token 'abc'"
        //     )
        // })

        test("should throw on NaN results", () => {
            const input = [{ var_name: "nan", var_value: "0/0" }]
            expect(() => evaluateVariables(input)).toThrow("Division by zero")
        })
    })
})
