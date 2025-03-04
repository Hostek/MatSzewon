<script lang="ts">
    import { invoke } from "@tauri-apps/api/core"
    import Problem from "../components/Problem.svelte"
    import type { JsonData } from "../../src-tauri/bindings/JsonData"
    import { problems } from "../lib/stores/problems"
    import { v4 } from "uuid"

    async function fetch_problems() {
        try {
            const res = (await invoke("load_data")) as JsonData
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

    function moveProblemUp(problemId: string) {
        problems.update((currentProblems) => {
            // 1. Create a copy of the array to avoid mutation
            const newProblems = [...currentProblems]

            // 2. Find the index of the problem to move
            const currentIndex = newProblems.findIndex(
                (p) => p.id === problemId
            )

            // 3. Check if the element exists and isn't already at the top
            if (currentIndex === -1 || currentIndex === 0) {
                return newProblems // No change needed
            }

            // 4. Swap with previous element using destructuring
            ;[newProblems[currentIndex - 1], newProblems[currentIndex]] = [
                newProblems[currentIndex],
                newProblems[currentIndex - 1],
            ]

            return newProblems
        })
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
    </div>
    <hr />
    <div>
        {#each $problems as problem}
            <Problem
                statement={problem.problem_statement}
                id={problem.id}
                moveProblemUp={() => moveProblemUp(problem.id)}
            />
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
