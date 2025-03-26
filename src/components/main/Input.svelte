<script lang="ts">
    import { v4 } from "uuid"

    export let label: string | null
    export let type = "text"
    export let value: string
    export let required = false
    export let onInput: (
        e: Event & {
            currentTarget: EventTarget & HTMLInputElement
        }
    ) => any = () => {}

    const id = v4()
</script>

<div class="space-y-1 w-full">
    {#if label}
        <label
            for={id}
            class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
            {label}
        </label>
    {/if}
    <input
        {id}
        {type}
        bind:value
        on:input={onInput}
        {required}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2
            focus:ring-indigo-500 focus:border-indigo-500 dark:border-gray-600 dark:bg-gray-800
            dark:text-white dark:focus:ring-indigo-400 transition-all placeholder-gray-400 dark:placeholder-gray-500"
        {...$$restProps}
    />
</div>
