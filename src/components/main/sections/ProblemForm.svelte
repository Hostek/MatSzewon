<script lang="ts">
    import type { Variable } from "../../../../src-tauri/bindings/Variable"
    import Button from "../Button.svelte"
    import Input from "../Input.svelte"

    export let variables: Variable[]
    export let problem_statement: string
    export let answer: string
    export let handleSubmit: (e: Event) => void
</script>

<form on:submit|preventDefault={handleSubmit} class="space-y-4">
    <Input label="Problem Statement" bind:value={problem_statement} required />
    <Input label="Answer" bind:value={answer} required />

    {#each variables as vari, i}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
                label={`Variable ${i + 1} Name`}
                bind:value={vari.var_name}
                on:input={() => (variables = variables)}
            />
            <Input
                label={`Variable ${i + 1} Value`}
                bind:value={vari.var_value}
                on:input={() => (variables = variables)}
            />
        </div>
    {/each}

    <div class="flex gap-4 items-center">
        <Button
            on:click={() =>
                (variables = [...variables, { var_name: "", var_value: "" }])}
            variant="secondary"
        >
            Add Variable
        </Button>
        <Button type="submit" variant="primary">Save Problem</Button>
    </div>
</form>
