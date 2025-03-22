import Swal from "sweetalert2"
import { invoke_typesafe } from "../../../gen/commands"
import { toast } from "svelte-sonner"
import { DEFAULT_TOAST_DATA, GREEN_COLOR } from "../../../constants"

export async function importImages() {
    const res = await Swal.fire({
        title: "Are you sure?",
        text: "It is possible that some files may be overwritten!",
        icon: "warning",
        showCancelButton: true,
        cancelButtonColor: "#d33",
        confirmButtonColor: GREEN_COLOR,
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
