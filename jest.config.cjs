module.exports = {
    testMatch: ["**/dist-tests/**/*.test.cjs"],
    moduleFileExtensions: ["cjs", "js", "json"],
    moduleNameMapper: {
        "^\\$lib/(.*)$": "<rootDir>/src/lib/$1",
        "^\\$app/(.*)$": "<rootDir>/.svelte-kit/runtime/app/$1",
    },
    transform: {},
    testEnvironment: "node",
    runner: "jest-runner",
    verbose: true,
    resetMocks: true,
}
