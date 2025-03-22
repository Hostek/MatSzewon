import { toast } from "svelte-sonner"
import { invoke_typesafe } from "../../../gen/commands"

export async function backupImages() {
    toast.promise(invoke_typesafe("backup_images", {}), {
        loading: "Loading",
        success: "Successfully backed up images!",
        error: "Some error occurred",
    })
}
