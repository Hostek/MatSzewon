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

<div>
    <button on:click={() => moveProblemUp(id)}>up</button>
    <button on:click={() => moveProblemDown(id)}>down</button>
    <span>{statement}</span>
    <button on:click={() => export_problem()}>export</button>
    <button on:click={() => delete_problem()}>delete</button>
    <!-- <span>id: {id}</span> -->
</div>
