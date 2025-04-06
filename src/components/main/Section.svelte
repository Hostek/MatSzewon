<script lang="ts">
    import { slide } from "svelte/transition"
    import ChevronDown from "../navbar/ChevronDown.svelte"

    export let title: string
    export let shouldCollapse = true

    let isCollapsed = false

    function toggleCollapse() {
        if (shouldCollapse) {
            isCollapsed = !isCollapsed
        }
    }
</script>

<!-- @TODO add option to collapse section -->

<!-- <div
    class=" bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-700 transition-colors"
>
    <h2 class="text-xl font-semibold text-gray-200 mb-4">
        {title}
    </h2>
    <slot />
</div> -->

<div
    class="bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-700 transition-colors"
>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
        class="flex justify-between items-center cursor-pointer"
        on:click={toggleCollapse}
    >
        <h2 class="text-xl font-semibold text-gray-200">
            {title}
        </h2>
        {#if shouldCollapse}
            <button
                class="text-gray-400 hover:text-gray-200 transition-colors"
                aria-label={isCollapsed ? "Expand" : "Collapse"}
            >
                <ChevronDown
                    className={["w-6 h-6 transition-transform"]}
                    classNameRot={isCollapsed}
                />
            </button>
        {/if}
    </div>

    {#if shouldCollapse}
        <div class="overflow-hidden" in:slide|local out:slide|local>
            {#if !isCollapsed}
                <div class="pt-4">
                    <slot />
                </div>
            {/if}
        </div>
    {:else}
        <div class="pt-4">
            <slot />
        </div>
    {/if}
</div>
