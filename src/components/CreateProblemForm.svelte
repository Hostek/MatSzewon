<script lang="ts">
    import { data } from "$lib/stores/data"
    import { v4 } from "uuid"
    import type { Variable } from "../../src-tauri/bindings/Variable"

    let problem_statement = ""
    let answer = ""
    let variables: Variable[] = []

    function clear_stuff() {
        problem_statement = ""
        answer = ""
        variables = []
    }
</script>

<div>
    <div>Add new problem</div>
    <button
        on:click={() => {
            variables = [...variables, { var_name: "", var_value: "" }]
        }}>add variable</button
    >
    <form
        on:submit={(e) => {
            e.preventDefault()
            clear_stuff()
            data.update((prev) => {
                return {
                    ...prev,
                    problems: [
                        ...prev.problems,
                        {
                            id: v4(),
                            answer,
                            images: [],
                            problem_statement,
                            variables,
                        },
                    ],
                }
            })
        }}
    >
        <div>
            Problem statement: <input bind:value={problem_statement} />
        </div>
        <div>
            Answer: <input bind:value={answer} />
        </div>
        {#each variables as vari, i}
            <div>
                Variable {i} name:
                <input
                    bind:value={vari.var_name}
                    on:input={() => (variables = variables)}
                />
            </div>
            <div>
                Variable {i} value:
                <input
                    bind:value={vari.var_value}
                    on:input={() => (variables = variables)}
                />
            </div>
        {/each}

        <button type="submit">add!</button>
    </form>
</div>
