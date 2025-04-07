<script lang="ts">
    import { data } from "$lib/stores/data"
    import Swal from "sweetalert2"
    import { invoke_typesafe } from "../gen/commands"
    import { moveProblemDown } from "../lib/utils/moveProblemDown"
    import { moveProblemUp } from "../lib/utils/moveProblemUp"

    export let statement = "problem_statement"
    export let id: string

    function export_problem() {
        invoke_typesafe("save_data", {
            data: JSON.stringify($data.problems.find((p) => p.id === id)),
        })
    }

    function delete_problem() {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
            theme: "dark",
        }).then((result) => {
            if (result.isConfirmed) {
                try {
                    data.update((prev) => ({
                        ...prev,
                        problems: prev.problems.filter(
                            (problem) => problem.id !== id
                        ),
                    }))
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your file has been deleted.",
                        icon: "success",
                        theme: "dark",
                    })
                } catch {
                    Swal.fire({
                        icon: "error",
                        title: "Oops...",
                        text: "Something went wrong!",
                        theme: "dark",
                    })
                }
            }
        })
    }
</script>

<div
    class="flex items-center gap-4 p-4 bg-gray-800 rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-200 border border-gray-700"
>
    <div class="flex items-center gap-2">
        <button
            on:click={() => moveProblemUp(id)}
            class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-md text-sm font-medium transition-colors duration-150 hover:ring-1 hover:ring-gray-500"
        >
            ↑
        </button>
        <button
            on:click={() => moveProblemDown(id)}
            class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-md text-sm font-medium transition-colors duration-150 hover:ring-1 hover:ring-gray-500"
        >
            ↓
        </button>
    </div>

    <span class="flex-1 text-gray-300 font-medium truncate">{statement}</span>

    <div class="flex items-center gap-2">
        <button
            on:click={() => export_problem()}
            class="px-3 py-1.5 bg-blue-900/30 hover:bg-blue-800/40 text-blue-300 rounded-md text-sm font-medium transition-colors duration-150 hover:ring-1 hover:ring-blue-400"
        >
            Export
        </button>
        <button
            on:click={() => delete_problem()}
            class="px-3 py-1.5 bg-red-900/30 hover:bg-red-800/40 text-red-300 rounded-md text-sm font-medium transition-colors duration-150 hover:ring-1 hover:ring-red-400"
        >
            Delete
        </button>
    </div>
</div>
