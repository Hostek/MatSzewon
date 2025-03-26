<script lang="ts">
    import { combineClassnames } from "$lib/utils/combineClassnames"
    import type { Maybe } from "../../types"

    export let className: Maybe<string>[]
    export let classNameRot: boolean
</script>

<svg
    class={combineClassnames("w-4 h-4", ...className)}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    class:rotate-180={classNameRot}
>
    <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M19 9l-7 7-7-7"
    />
</svg>
