<script lang="ts">
    import Problem from "../components/Problem.svelte"
    import type { JsonData } from "../../src-tauri/bindings/JsonData"
    import { problems } from "../lib/stores/problems"
    import { v4 } from "uuid"
    import { invoke_typesafe } from "../gen/commands"

    async function fetch_problems() {
        try {
            const res = (await invoke_typesafe("load_data", {})) as JsonData
            problems.set(
                res.problems.map((problem) => {
                    return {
                        ...problem,
                        id: v4(),
                    }
                })
            )
        } catch (error) {
            console.error(error)
        }
    }
</script>

<main class="ubuntu-mono-regular">
    <div class="title">MatSzewon</div>
    <div class="btns">
        <button>New</button>
        <button>Import</button>
        <button>Export</button>
        <button>change template</button>
        <button>add problem</button>
        <button
            on:click={async () => {
                fetch_problems()
            }}>dev</button
        >
        <button>gen</button>
    </div>
    <hr />
    <div>
        {#each $problems as problem}
            <Problem statement={problem.problem_statement} id={problem.id} />
        {/each}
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

        .btns {
            button {
                font-size: 2rem;
            }
        }
    }
</style>
