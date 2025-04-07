<script>
    import { data } from "$lib/stores/data"
    import Problem from "../../Problem.svelte"
</script>

<div>
    {#if $data}
        {#each $data.problems as problem}
            <Problem statement={problem.problem_statement} id={problem.id} />
        {/each}
    {/if}
</div>
