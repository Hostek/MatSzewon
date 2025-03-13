import type { Image } from "../../../src-tauri/bindings/Image"
import { join } from "path-browserify"

export function replaceImageTags(
    text: string,
    images: Image[],
    prefix: string
): string {
    return text.replace(/(?<!\\)@([^@]+?)@/g, (match, capturedName) => {
        const foundImage = images.find(
            (image) => image.image_name === capturedName
        )
        if (foundImage) {
            return `\\begin{figure}[H]
      \\centering
      \\includegraphics[${foundImage.custom_options ? foundImage.custom_options : "width=1\\textwidth"}]{${join(prefix, foundImage.image_path)}}
      ${foundImage.image_caption ? `\\caption{${foundImage.image_caption}}` : "% \\caption{}"}
  \\end{figure}`
        }
        return match
    })
}
