<script lang="ts">
    import { variables } from "$lib/stores/variables"
    import Button from "../Button.svelte"
    import Input from "../Input.svelte"

    export let problem_statement: string
    export let answer: string
    export let handleSubmit: (e: Event) => void

    // Update a single variable property in the store
    function updateVariable(
        index: number,
        key: "var_name" | "var_value",
        value: string
    ) {
        variables.update((vars) => {
            const updated = [...vars]
            updated[index] = { ...updated[index], [key]: value }
            return updated
        })
    }

    // Add a new variable to the store
    function addVariable() {
        // console.log("um..")
        variables.update((vars) => [...vars, { var_name: "", var_value: "" }])
    }
</script>

<form on:submit|preventDefault={handleSubmit} class="space-y-4">
    <Input label="Problem Statement" bind:value={problem_statement} required />
    <Input label="Answer" bind:value={answer} required />

    {#each $variables as vari, i (i)}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
                label={`Variable ${i + 1} Name`}
                value={vari.var_name}
                onInput={(e) =>
                    updateVariable(i, "var_name", e.currentTarget.value)}
            />
            <Input
                label={`Variable ${i + 1} Value`}
                value={vari.var_value}
                onInput={(e) =>
                    updateVariable(i, "var_value", e.currentTarget.value)}
            />
        </div>
    {/each}

    <div class="flex gap-4 items-center">
        <Button onClick={addVariable} variant="secondary">Add Variable</Button>
        <Button type="submit" variant="primary">Save Problem</Button>
    </div>
</form>
