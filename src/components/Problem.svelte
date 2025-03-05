<script lang="ts">
    import { moveProblemDown } from "../lib/utils/moveProblemDown"
    import { moveProblemUp } from "../lib/utils/moveProblemUp"

    export let statement = "problem_statement"
    export let id: string
</script>

<div>
    <button on:click={() => moveProblemUp(id)}>up</button>
    <button on:click={() => moveProblemDown(id)}>down</button>
    <span>{statement}</span>
    <span>id: {id}</span>
</div>
