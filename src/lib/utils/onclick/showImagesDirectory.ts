import { appDataDir } from "@tauri-apps/api/path"
import { join } from "path-browserify"
import Swal from "sweetalert2"

export async function showImagesDirectory() {
    Swal.fire({
        title: "Images Directory",
        text: join(await appDataDir(), "img"),
        icon: "info",
        theme: "dark",
        width: "70vw",
    })
}
