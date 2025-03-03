<script lang="ts">
    import { invoke } from "@tauri-apps/api/core"
    import Problem from "../components/Problem.svelte"

    const problems = []
</script>

<main class="ubuntu-mono-regular">
    <div class="title">MatSzewon</div>
    <div class="btns">
        <button>New</button>
        <button>Import</button>
        <button>Export</button>
        <button>change template</button>
        <button>add problem</button>
        <button
            on:click={async () => {
                try {
                    const e = await invoke("load_problems")
                    console.warn({ e })
                } catch (error) {
                    console.error(error)
                }
            }}>dev</button
        >
    </div>
    <hr />
    <div>
        <Problem />
    </div>
</main>

<style lang="scss">
    main {
        background-color: rgb(62, 50, 45);
        color: white;
        min-height: 100vh;

        .title {
            text-align: center;
            font-size: 3rem;
        }

        .btns {
            button {
                font-size: 2rem;
            }
        }
    }
</style>
