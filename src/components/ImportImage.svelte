<script lang="ts">
    import { invoke_typesafe } from "../gen/commands"

    let imgName = ""
    let imgPath = ""
</script>

<div>
    Import Image ..

    <form>
        Image name: <input type="text" bind:value={imgName} /><br />
        <button
            on:click={async () => {
                const res = await invoke_typesafe("load_image_path", {})

                imgPath = res

                console.log({ res })
            }}>import image</button
        ><br />
        <button type="submit">add image</button>
    </form>
</div>
