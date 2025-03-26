<script lang="ts">
    import { data } from "$lib/stores/data"
    import { locally_generated_test } from "$lib/stores/locally_generated_test"
    import LatexEditor from "../../LatexEditor.svelte"
    import Problem from "../../Problem.svelte"
</script>

<!-- @TODO add nice text editor -->

<div class="space-y-6">
    {#if $data}
        {#each $data.problems as problem}
            <Problem statement={problem.problem_statement} id={problem.id} />
        {/each}
    {/if}

    <div class="mt-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Debug Preview:
        </div>
        <pre
            class="text-xs font-mono text-gray-600 dark:text-gray-400 break-words">{locally_generated_test}</pre>

        <LatexEditor />
    </div>
</div>
