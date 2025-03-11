<script lang="ts">
    import { data } from "$lib/stores/data"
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
</script>

<div>
    <button on:click={() => moveProblemUp(id)}>up</button>
    <button on:click={() => moveProblemDown(id)}>down</button>
    <span>{statement}</span>
    <button on:click={() => export_problem()}>export</button>
    <!-- <span>id: {id}</span> -->
</div>
