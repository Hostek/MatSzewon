<script lang="ts">
    export let title: string
</script>

<!-- @TODO add option to collapse section -->

<div
    class=" bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-700 transition-colors"
>
    <h2 class="text-xl font-semibold text-gray-200 mb-4">
        {title}
    </h2>
    <slot />
</div>
