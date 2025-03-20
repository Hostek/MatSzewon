import fs from "fs/promises"
import path from "path"
import { fileURLToPath } from "url"
import prettier from "prettier"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function prettifyFile(content, config) {
    return prettier.format(content, {
        parser: "typescript",
        ...config,
    })
}

// Ensure a file path is provided.
const args = process.argv.slice(2)
if (args.length < 1) {
    console.error("Usage: node prettify.mjs <path-to-ts-file>")
    process.exit(1)
}

const tsFilePath = args[0]

try {
    const fileContent = await fs.readFile(tsFilePath, "utf8")

    const configPath = path.join(__dirname, "..", ".prettierrc.json")
    const configContent = await fs.readFile(configPath, "utf8")
    const prettierConfig = JSON.parse(configContent)

    const formattedContent = await prettifyFile(fileContent, prettierConfig)

    await fs.writeFile(tsFilePath, formattedContent, "utf8")
    console.log(`File "${tsFilePath}" formatted successfully.`)
} catch (error) {
    console.error("Error processing the file:", error)
    process.exit(1)
}
