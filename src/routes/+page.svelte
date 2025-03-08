<script lang="ts">
    import { writeText } from "@tauri-apps/plugin-clipboard-manager"
    import Swal from "sweetalert2"
    import { v4 } from "uuid"
    import Problem from "../components/Problem.svelte"
    import { DEFAULT_DATA, DEFAULT_TEX_FILE } from "../constants"
    import { invoke_typesafe } from "../gen/commands"
    import { data } from "../lib/stores/data"

    async function fetch_data() {
        try {
            const res = await invoke_typesafe("load_data", {})
            res.problems = res.problems.map((problem) => {
                return {
                    ...problem,
                    id: v4(),
                }
            })

            data.set(res)
        } catch (error) {
            console.error(error)
        }
    }

    let locally_generated_test = ""

    function gen_test() {
        if ($data.template === "default") {
            data.update((prev) => ({ ...prev, template: DEFAULT_TEX_FILE }))
        }

        const template_arr = $data.template.split("\n")
        const problems_iidx = template_arr.findIndex((str) =>
            str.includes("[START_PROBLEMS]")
        )

        console.log({ problems_iidx, template_arr })

        const local_problems = $data.problems.map((p, i) => {
            return `
            \\problem[]{${i}}

            ${p.problem_statement}
            `
        })

        template_arr.splice(problems_iidx + 1, 0, ...local_problems)

        const setup_idx = template_arr.findIndex((str) =>
            str.includes("START_DEFINE_COMMANDS")
        )
        const end_setup_idx = template_arr.findIndex((str) =>
            str.includes("END_DEFINE_COMMANDS")
        )

        console.log({ setup_idx, end_setup_idx })

        const setup_arr = [
            `\\newcommand{\\testdate}{${$data.test_date}}`,
            `\\newcommand{\\testname}{${$data.test_name}}`,
            `\\newcommand{\\shorttestname}{${$data.test_short_name}}`,
        ]

        template_arr.splice(
            setup_idx + 1,
            end_setup_idx - setup_idx - 1,
            ...setup_arr
        )

        locally_generated_test = template_arr.join("\n")
    }
</script>

<main class="ubuntu-mono-regular">
    <div class="title">MatSzewon</div>
    <div class="btns">
        <button
            on:click={() => {
                Swal.fire({
                    title: "Do you want to save the changes?",
                    showDenyButton: true,
                    showCancelButton: true,
                    confirmButtonText: "Save",
                    denyButtonText: `Don't save`,
                    icon: "warning",
                    theme: "dark",
                }).then(async (result) => {
                    function f() {
                        data.set(DEFAULT_DATA)
                    }

                    if (result.isConfirmed) {
                        await invoke_typesafe("save_data", {
                            data: JSON.stringify($data),
                        })
                        f()
                        Swal.fire({
                            title: "Saved!",
                            icon: "success",
                            theme: "dark",
                        })
                    } else if (result.isDenied) {
                        f()
                        Swal.fire({
                            title: "Changes are not saved",
                            icon: "info",
                            theme: "dark",
                        })
                    }
                })
            }}>New</button
        >
        <button
            on:click={async () => {
                await fetch_data()
            }}
        >
            Import
        </button>
        <button
            on:click={() => {
                invoke_typesafe("save_data", {
                    data: JSON.stringify($data),
                })
            }}
        >
            Export
        </button>
        <button
            on:click={async () => {
                const res = await invoke_typesafe("load_tex", {})

                data.update((prev) => {
                    return { ...prev, template: res }
                })
            }}
        >
            Change Template
        </button>
        <button>add problem</button>
        <button> dev </button>
        <button
            on:click={() => {
                gen_test()
            }}
        >
            gen
        </button>
        <!-- {#if locally_generated_test} -->
        <button
            on:click={() => {
                writeText(locally_generated_test)
            }}
        >
            copy to clipboard (generated test)
        </button>
        <!-- {/if} -->
    </div>
    <hr />
    {#if $data}
        <div>
            {#each $data.problems as problem}
                <Problem
                    statement={problem.problem_statement}
                    id={problem.id}
                />
            {/each}
        </div>
    {/if}
    <div>
        dbg:
        <div>
            template:
            {$data ? $data.template.substring(0, 10) : ""} (\dots)
        </div>

        <code>
            {locally_generated_test}
        </code>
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
