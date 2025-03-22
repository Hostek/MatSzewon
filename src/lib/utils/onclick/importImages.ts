import Swal from "sweetalert2"
import { invoke_typesafe } from "../../../gen/commands"
import { toast } from "svelte-sonner"
import { DEFAULT_TOAST_DATA } from "../../../constants"

export async function importImages() {
    const res = await Swal.fire({
        title: "Are you sure?",
        text: "It is possible that some files may be overwritten!",
        icon: "warning",
        showCancelButton: true,
        cancelButtonColor: "#d33",
        confirmButtonColor: "#28a745",
        confirmButtonText: "Yes",
        theme: "dark",
    })

    if (!res.isConfirmed) {
        return
    }

    toast.promise(invoke_typesafe("import_images", {}), {
        ...DEFAULT_TOAST_DATA,
        success: "Successfully imported images!",
    })
}
