<script lang="ts">
    import Problem from "../components/Problem.svelte"
    import { problems } from "../lib/stores/problems"
    import { v4 } from "uuid"
    import { invoke_typesafe } from "../gen/commands"
    import { template } from "$lib/stores/template"

    async function fetch_problems() {
        try {
            const res = await invoke_typesafe("load_data", {})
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
        <button
            on:click={async () => {
                const res = await invoke_typesafe("load_tex", {})

                template.set(res)
            }}>change template</button
        >
        <button>add problem</button>
        <button
            on:click={async () => {
                await fetch_problems()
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
    <div>
        dbg:
        <div>
            template:
            {$template.substring(0, 10)} (\dots)
        </div>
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
