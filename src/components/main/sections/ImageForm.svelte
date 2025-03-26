<script lang="ts">
    import { invoke_typesafe } from "../../../gen/commands"
    import Button from "../Button.svelte"
    import Input from "../Input.svelte"

    export let imgName: string
    export let imgNewPath: string
    export let imgCaption: string
    export let imgCustomOptions: string
    export let imgPath: string
    export let handleSubmit: (e: Event) => void
</script>

<form on:submit|preventDefault={handleSubmit} class="space-y-4">
    <Input label="Image Name" bind:value={imgName} required />
    <Input label="New Directory" bind:value={imgNewPath} />
    <Input label="Caption" bind:value={imgCaption} />
    <Input label="Custom Options" bind:value={imgCustomOptions} />

    <div class="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
        <div class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Current Image Directory:
        </div>
        <div class="text-gray-600 dark:text-gray-400 break-words text-sm">
            {imgPath}
        </div>
    </div>

    <div class="flex gap-3 flex-wrap">
        <Button
            type="button"
            variant="secondary"
            on:click={async () => {
                const res = await invoke_typesafe("load_image_path", {})
                imgPath = res
            }}
        >
            Browse Images
        </Button>
        <Button type="submit" variant="primary">Upload Image</Button>
    </div>
</form>
