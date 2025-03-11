import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import prettier from "prettier"
import prettier_config from "../.prettierrc.json" with { type: "json" }

// const config: any = {}
const config = {}

Object.entries(prettier_config).forEach(([k, v]) => {
    config[k] = v
})

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const outputFile = path.join(__dirname, "..", "./src/gen/commands.ts")
const rsTsTypes = path.join(__dirname, "..", "./src-tauri/bindings")

const files1 = fs.readdirSync(rsTsTypes)
const filenamesWithoutExtensions = files1.map((file) => path.parse(file).name)

// console.log({ commandsDir, outputFile })

// const commandTA: { fname: string; freturn: string; fparams: string }[] = []
const commandTA = []
// const commandNames: string[] = []
const commandNames = []

const commandsDir = path.join(__dirname, "..", "./src/gen/command_types.cjs")

// if (!fs.existsSync(commandsDir)) {
//     console.error("Directory does not exist:", commandsDir)
//     process.exit(1)
// }

const files = [commandsDir]

files.forEach((file) => {
    // const filePath = path.join(commandsDir, file)
    const filePath = file
    if (fs.lstatSync(filePath).isFile()) {
        const content = fs.readFileSync(filePath, "utf8")
        const lines = content.split("\n")
        lines.forEach((line) => {
            const trimmedLine = line.trim()
            const prefix = "// [gen-types-x]"
            if (trimmedLine.startsWith(prefix)) {
                const remainder = trimmedLine.slice(prefix.length).trim()
                const tokens = remainder.split(/\s+/)

                const fname = tokens[0]
                commandNames.push(fname)

                const freturn = tokens[1]
                const fparams = tokens.reduce((prev, curr, i) => {
                    if (i === 0 || i === 1) return prev
                    return prev + curr + "\n"
                }, "")

                commandTA.push({ fname, freturn, fparams })
            }
        })
    }
})

// Remove duplicate command names if any
const uniqueCommandNames = Array.from(new Set(commandNames))

// Create a union type string of template literal types
// e.g. `export type names = \`command1\` | \`command2\` | \`command3\`;`
const unionType = uniqueCommandNames.map((name) => `\`${name}\``).join(" | ")

const outputContent = `${filenamesWithoutExtensions
    .map((v) => {
        return `import type { ${v} } from "../../src-tauri/bindings/${v}"`
    })
    .join("\n")}
export type names = ${unionType};\nexport type CommandArgs={${commandTA.map(
    (v) => {
        return `${v.fname}: {${v.fparams}}`
    }
)}}\n
export type CommandReturn={
    ${commandTA.map((v) => {
        return `${v.fname}: ${v.freturn}`
    })}
}\n
export type CommandFunction<T extends names> = (args: CommandArgs[T]) => CommandReturn[T];
\n
export type ThirdParam<T extends (...args: any) => any> = Parameters<T>[2];
import { invoke } from "@tauri-apps/api/core"
export function invoke_typesafe<T extends names>(
    name: T,
    args: CommandArgs[T],
    options?: ThirdParam<typeof invoke>
): Promise<CommandReturn[T]> {
    return invoke(name, args, options)
}

`

// Ensure the output directory exists; if not, create it.
const outputDir = path.dirname(outputFile)
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
}

const outputContent1 = await prettier.format(outputContent, {
    parser: "typescript",
    ...config,
})

// Write the union type to the output file
fs.writeFileSync(outputFile, outputContent1, "utf8")

console.log(`Generated ${outputFile}`)
