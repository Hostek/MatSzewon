import { toast } from "svelte-sonner"
import { invoke_typesafe } from "../../../gen/commands"
import { DEFAULT_TOAST_DATA } from "../../../constants"

export async function backupImages() {
    toast.promise(invoke_typesafe("backup_images", {}), {
        ...DEFAULT_TOAST_DATA,
        success: "Successfully backed up images!",
    })
}
