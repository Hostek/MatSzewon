<script lang="ts">
    export let title: string
</script>

<div
    class="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm transition-colors duration-200"
>
    <h2 class="text-xl font-semibold mb-4">{title}</h2>
    <slot />
</div>
