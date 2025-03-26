<script lang="ts">
    import ChevronDown from "./ChevronDown.svelte"

    export let section: string
    export let activeDropdown: string | null
    export let setActive: (s: string | null) => void
</script>

<div class="relative">
    <button
        on:click={() => setActive(activeDropdown === section ? null : section)}
        class="w-full flex justify-between items-center px-3 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
    >
        <slot name="title" />
        <svelte:component
            this={ChevronDown}
            className={["transform transition-transform"]}
            classNameRot={activeDropdown === section}
        />
    </button>
    <div
        class:block={activeDropdown === section}
        class:hidden={activeDropdown !== section}
        class="pl-4"
    >
        <slot name="content" />
    </div>
</div>
