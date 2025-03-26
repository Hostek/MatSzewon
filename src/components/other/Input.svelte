<script lang="ts">
    export let label: string
    export let type: string = "text"
    export let value: string
</script>

<div class="space-y-1">
    {#if label}
        <label class="block text-sm font-medium" for={label.replace(/ /g, "-")}>
            {label}
        </label>
    {/if}
    <input
        {type}
        id={label?.replace(/ /g, "-")}
        bind:value
        class="input-field w-full"
        {...$$restProps}
    />
</div>
