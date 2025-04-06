<script lang="ts">
    export let onClick: () => void
</script>

<button
    on:click={onClick}
    class="w-full px-4 py-2 text-left text-gray-200 hover:bg-gray-700 focus:bg-gray-700"
    role="menuitem"
>
    <slot />
</button>
