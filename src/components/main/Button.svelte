<script lang="ts">
    export let variant: "primary" | "secondary" = "primary"
    export let type: "button" | "submit" | "reset" = "button"
    export let onClick: (
        e: MouseEvent & {
            currentTarget: EventTarget & HTMLButtonElement
        }
    ) => any = () => {}
</script>

<button
    {type}
    class="px-4 py-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2
    {variant === 'primary'
        ? 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 dark:bg-indigo-700 dark:hover:bg-indigo-600 dark:focus:ring-indigo-400'
        : 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:focus:ring-gray-500'}
    disabled={$$props.disabled}"
    {...$$restProps}
    on:click={onClick}
>
    <slot />
</button>
