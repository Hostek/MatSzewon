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
        ? 'text-white bg-indigo-700 hover:bg-indigo-600 focus:ring-indigo-400'
        : '    bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-gray-500'}
    disabled={$$props.disabled}"
    {...$$restProps}
    on:click={onClick}
>
    <slot />
</button>
