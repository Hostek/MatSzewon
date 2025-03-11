const fs = require("fs")
const path = require("path")

const fixImports = (dir) => {
    // console.log({ dir })

    const files = fs.readdirSync(dir)

    files.forEach((file) => {
        const filePath = path.join(dir, file)
        const stat = fs.statSync(filePath)

        if (stat.isDirectory()) {
            fixImports(filePath)
        } else if (filePath.endsWith(".cjs")) {
            let content = fs.readFileSync(filePath, "utf8")

            // Fix import/export statements
            content = content
                .replace(/from ['"](.*?)\.js['"]/g, 'from "$1.cjs"')
                .replace(/require\(['"](.*?)\.js['"]\)/g, 'require("$1.cjs")')

            fs.writeFileSync(filePath, content)
        }
    })
}

fixImports(path.join(process.cwd(), "dist-tests"))
