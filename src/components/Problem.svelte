<script lang="ts">
    export let statement = "problem_statement"
    export let id: string
    export let moveProblemUp: () => void = () => {}
</script>

<div>
    <button on:click={() => moveProblemUp()}>up</button>
    <button>down</button>
    <span>{statement}</span>
    <span>id: {id}</span>
</div>
