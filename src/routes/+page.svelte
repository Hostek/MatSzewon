<script lang="ts">
    import { locally_generated_test } from "$lib/stores/locally_generated_test"
    import { evaluateVariables } from "$lib/utils/parseVariables"
    import Buttons from "../components/Buttons.svelte"
    import CreateProblemForm from "../components/CreateProblemForm.svelte"
    import Problem from "../components/Problem.svelte"
    import TestMetadata from "../components/TestMetadata.svelte"
    import { data } from "../lib/stores/data"
</script>

<main class="ubuntu-mono-regular">
    <div class="title">MatSzewon</div>
    <Buttons />
    <hr />
    <TestMetadata />
    <hr />
    <CreateProblemForm />
    <hr />
    {#if $data}
        <div>
            {#each $data.problems as problem}
                <Problem
                    statement={problem.problem_statement}
                    id={problem.id}
                />
            {/each}
        </div>
    {/if}
    <div>
        dbg:
        <div>
            template:
            {$data ? $data.template.substring(0, 10) : ""} (\dots)
        </div>

        <code>
            {locally_generated_test}
        </code>
    </div>
</main>

<style lang="scss">
    main {
        background-color: rgb(62, 50, 45);
        color: white;
        min-height: 100vh;

        .title {
            text-align: center;
            font-size: 3rem;
        }
    }
</style>
