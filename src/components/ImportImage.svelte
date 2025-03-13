<script lang="ts">
    import { data } from "$lib/stores/data"
    import { invoke_typesafe } from "../gen/commands"

    let imgName = ""
    let imgNewPath = ""
    let imgPath = ""
    let imgCaption = ""
    let imgCustomOptions = ""
</script>

<div>
    Import Image ..

    <form
        on:submit={async (e) => {
            e.preventDefault()

            // console.log({ imgName, imgPath })

            await invoke_typesafe("copy_image", {
                imgPath: imgPath,
                imgName: imgNewPath,
            })

            data.update((prev) => {
                return {
                    ...prev,
                    images: [
                        ...prev.images,
                        {
                            custom_options: imgCustomOptions,
                            image_caption: imgCaption,
                            image_name: imgName,
                            image_path: imgNewPath,
                        },
                    ],
                }
            })

            // console.log({ res })
        }}
    >
        Image name: <input type="text" bind:value={imgName} /><br />
        Image new dir: <input type="text" bind:value={imgNewPath} /><br />
        Image caption: <input type="text" bind:value={imgCaption} /><br />
        Image custom options:
        <input type="text" bind:value={imgCustomOptions} /><br />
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
