<script lang="ts">
    import ChevronDown from "./ChevronDown.svelte"

    export let title: string
    export let position: "left" | "right" = "left"
</script>

<div class="relative group" role="group">
    <button
        class="px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md flex items-center gap-1 focus:ring-2 focus:ring-blue-500 border border-transparent hover:border-gray-300 dark:hover:border-gray-600 transition-colors cursor-pointer"
        aria-haspopup="true"
    >
        {title}
        <svelte:component
            this={ChevronDown}
            className={[]}
            classNameRot={false}
        />
    </button>
    <div
        class={`invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute top-full ${position}-0 mt-1 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-md py-1 border border-gray-200 dark:border-gray-700 transition-all duration-200 ease-out cursor-pointer`}
    >
        <slot />
    </div>
</div>
