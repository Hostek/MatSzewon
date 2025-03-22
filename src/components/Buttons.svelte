<script lang="ts">
    import { data } from "$lib/stores/data"
    import { locally_generated_test } from "$lib/stores/locally_generated_test"
    import { writeText } from "@tauri-apps/plugin-clipboard-manager"
    import Swal from "sweetalert2"
    import {
        DEFAULT_DATA,
        DEFAULT_TEX_FILE,
        DEFAULT_TEX_MULTIPLE_FILE,
    } from "../constants"
    import { invoke_typesafe } from "../gen/commands"
    import { evaluateVariables } from "$lib/utils/parseVariables"
    import { fetch_data } from "$lib/utils/fetchData"
    import { replaceVariables } from "$lib/utils/replaceVariables"
    import type { JsonData } from "../../src-tauri/bindings/JsonData"
    import type { StringKeys } from "../types"
    import { replaceImageTags } from "$lib/utils/replaceImageTags"
    import { appDataDir } from "@tauri-apps/api/path"
    import { join } from "path-browserify"
    import { locally_generated_ans_sheet } from "$lib/stores/locally_generated_ans_sheet"
    import { students_list } from "$lib/stores/students_list"
    import { toast } from "svelte-sonner"
    import { Circle } from "svelte-loading-spinners"

    export function SaveChangesPopup(f: () => void, t = true) {
        if ($data === DEFAULT_DATA && t) {
            f()
            return
        }
        Swal.fire({
            title: "Do you want to save the changes?",
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: "Save",
            denyButtonText: `Don't save`,
            icon: "warning",
            theme: "dark",
        }).then(async (result) => {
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
    }

    function getSomeBasicDataFromTest(
        key: StringKeys<JsonData>,
        use_students_list = false
    ) {
        if ($data[key] === "default") {
            data.update((prev) => ({
                ...prev,
                [key]: use_students_list
                    ? DEFAULT_TEX_MULTIPLE_FILE
                    : DEFAULT_TEX_FILE,
            }))
        }

        const template_arr = $data[key].split("\n")
        const problems_iidx = template_arr.findIndex((str) =>
            str.includes("[START_PROBLEMS]")
        )

        return { problems_iidx, template_arr }
    }

    function addMetadataToTest(
        template_arr: string[],
        use_students_list = false
    ) {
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

        if (use_students_list) {
            setup_arr.push(
                `\\newcommand{\\studentlist}{${$students_list.students.map((s) => `{${s.name}}`).join(",")}}`
            )
        }

        template_arr.splice(
            setup_idx + 1,
            end_setup_idx - setup_idx - 1,
            ...setup_arr
        )

        return template_arr
    }

    async function genTest(
        { use_students_list } = { use_students_list: false }
    ) {
        let { problems_iidx, template_arr } = getSomeBasicDataFromTest(
            "template",
            use_students_list
        )

        let {
            problems_iidx: problems_iidx_ans_sheet,
            template_arr: template_arr_ans_sheet,
        } = getSomeBasicDataFromTest("ans_sheet_template", use_students_list)

        // console.log({ problems_iidx, template_arr })

        const pref = join(await appDataDir(), "img")

        const local_answers: string[] = []

        const local_problems = $data.problems.map((p, i) => {
            const v = evaluateVariables(p.variables)

            local_answers.push(`
    \\problem[]{${i + 1}}

    ${replaceImageTags(replaceVariables(v, p.answer), $data.images, pref)}
            `)

            return `
    \\problem[]{${i + 1}}

    ${replaceImageTags(replaceVariables(v, p.problem_statement), $data.images, pref)}
    `
        })

        template_arr.splice(problems_iidx + 1, 0, ...local_problems)
        template_arr = addMetadataToTest(template_arr, use_students_list)
        locally_generated_test.set(template_arr.join("\n"))

        template_arr_ans_sheet.splice(
            problems_iidx_ans_sheet + 1,
            0,
            ...local_answers
        )
        template_arr_ans_sheet = addMetadataToTest(
            template_arr_ans_sheet,
            use_students_list
        )
        locally_generated_ans_sheet.set(template_arr_ans_sheet.join("\n"))
    }

    async function import_problem() {
        const res = await invoke_typesafe("load_problem", {})
        data.update((prev) => {
            return { ...prev, problems: [...prev.problems, res] }
        })
    }
</script>

<div class="btns">
    <button
        on:click={() => {
            SaveChangesPopup(() => data.set(DEFAULT_DATA))
        }}>New</button
    >
    <button
        on:click={async () => {
            SaveChangesPopup(async () => await fetch_data())
        }}
    >
        Import
    </button>
    <button
        on:click={async () => {
            if ($students_list.students.length > 0) {
                const res1 = await Swal.fire({
                    title: "Are you sure?",
                    text: "This will erase current students list!",
                    icon: "warning",
                    theme: "dark",
                    confirmButtonText: "Yes",
                    cancelButtonText: "Cancel",
                    confirmButtonColor: "#bf0a49",
                    showCancelButton: true,
                })

                if (!res1.isConfirmed) {
                    return
                }
            }

            const res = await invoke_typesafe("load_students_list", {})

            students_list.set(res)
        }}
    >
        Import Students List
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
            const res = await invoke_typesafe("save_data", {
                data: JSON.stringify($students_list),
            })
        }}
    >
        Export Students List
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
    <button
        on:click={async () => {
            const res = await invoke_typesafe("load_tex", {})

            data.update((prev) => {
                return { ...prev, ans_sheet_template: res }
            })
        }}
    >
        Change Answer Sheet Template
    </button>
    <button>add problem</button>
    <button on:click={async () => await import_problem()}>import problem</button
    >
    <button
        on:click={() => {
            console.log({
                data1: evaluateVariables([
                    { var_name: "result", var_value: "2 + abc" },
                ]),
            })
        }}
    >
        dev
    </button>
    <button
        on:click={() => {
            genTest()
        }}
    >
        gen
    </button>
    <button
        on:click={() => {
            genTest({ use_students_list: true })
        }}
    >
        gen with students
    </button>

    <button
        on:click={() => {
            writeText($locally_generated_test)
        }}
    >
        copy to clipboard (generated test)
    </button>
    <button
        on:click={() => {
            writeText($locally_generated_ans_sheet)
        }}
    >
        copy to clipboard (ans sheet)
    </button>
    <button
        on:click={async () => {
            Swal.fire({
                title: "Images Directory",
                text: join(await appDataDir(), "img"),
                icon: "info",
                theme: "dark",
                width: "70vw",
            })
        }}
    >
        show images dir
    </button>
    <button
        on:click={async () => {
            await invoke_typesafe("backup_images", {})
        }}
    >
        Backup Images
    </button>

    <button
        on:click={async () => {
            toast.promise(invoke_typesafe("import_images", {}), {
                loading: "Loading",
                success: "Successfully imported images!",
                error: "Some error occurred",
            })
        }}
    >
        Import Images
    </button>
    <!-- {/if} -->
</div>

<style lang="scss">
    .btns {
        button {
            font-size: 2rem;
        }
    }
</style>
