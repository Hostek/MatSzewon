<script lang="ts">
    import { invoke_typesafe } from "../gen/commands"

    let imgName = ""
    let imgPath = ""
</script>

<div>
    Import Image ..

    <form
        on:submit={async (e) => {
            e.preventDefault()

            console.log({ imgName, imgPath })

            const res = await invoke_typesafe("copy_image", {
                imgPath: imgPath,
                imgName: imgName,
            })

            console.log({ res })
        }}
    >
        Image name: <input type="text" bind:value={imgName} /><br />
        Image directory: {imgPath} <br />
        <button
            type="button"
            on:click={async () => {
                const res = await invoke_typesafe("load_image_path", {})

                imgPath = res

                // console.log({ res })
            }}
        >
            import image
        </button><br />
        <button type="submit">add image</button>
    </form>
</div>
