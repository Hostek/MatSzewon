<!-- @TODO code refactor this code .. like fr -->

<script lang="ts">
    import { data } from "$lib/stores/data"
    import { locally_generated_test } from "$lib/stores/locally_generated_test"
    import { writeText } from "@tauri-apps/plugin-clipboard-manager"
    import Swal from "sweetalert2"
    import {
        DEFAULT_DATA,
        DEFAULT_TEX_FILE,
        DEFAULT_TEX_MULTIPLE_FILE,
        DEFAULT_TOAST_DATA,
        GREEN_COLOR,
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
    import { importImages } from "$lib/utils/onclick/importImages"
    import { backupImages } from "$lib/utils/onclick/backupImages"
    import { showImagesDirectory } from "$lib/utils/onclick/showImagesDirectory"
    import Dropdown from "./navbar/Dropdown.svelte"
    import MenuItem from "./navbar/MenuItem.svelte"
    import MobileDropdown from "./navbar/MobileDropdown.svelte"

    let isMobileMenuOpen = false
    let activeDropdown: string | null = null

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
            confirmButtonColor: GREEN_COLOR,
            icon: "warning",
            theme: "dark",
        }).then(async (result) => {
            if (result.isConfirmed) {
                await invoke_typesafe("save_data", {
                    data: JSON.stringify($data),
                })
                f()
                toast.success("Successfully saved data!")
                // Swal.fire({
                //     title: "Saved!",
                //     icon: "success",
                //     theme: "dark",
                // })
            } else if (result.isDenied) {
                f()
                toast.info("Changes are not saved.")
                // Swal.fire({
                //     title: "Changes are not saved",
                //     icon: "info",
                //     theme: "dark",
                // })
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

        // console.log({ setup_idx, end_setup_idx })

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

    async function changeTemplate() {
        const res = await invoke_typesafe("load_tex", {})

        data.update((prev) => {
            return { ...prev, template: res }
        })
    }

    async function changeAnsSheetTemplate() {
        const res = await invoke_typesafe("load_tex", {})

        data.update((prev) => {
            return { ...prev, ans_sheet_template: res }
        })
    }

    async function importStudentsList() {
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
    }
</script>

<!-- bg-white ; border-gray-200 -->
<nav
    class="bg-gray-800 shadow-sm fixed top-0 left-0 right-0 z-50 border-b border-gray-700"
    aria-label="Main navigation"
>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
            <!-- Mobile menu button -->
            <div class="flex items-center lg:hidden">
                <!-- text-gray-700 ; hover:bg-gray-100 -->
                <button
                    on:click={() => (isMobileMenuOpen = !isMobileMenuOpen)}
                    class="p-2 rounded-md text-gray-200 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Open main menu"
                >
                    <svg
                        class="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16"
                        />
                    </svg>
                </button>
            </div>

            <!-- Desktop Left Section -->
            <div class="hidden lg:flex lg:items-center lg:space-x-2">
                <!-- focus:ring-blue-500  -->
                <button
                    on:click={() =>
                        SaveChangesPopup(() => data.set(DEFAULT_DATA))}
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md focus:ring-2 transition-colors focus:ring-offset-2 focus:ring-blue-500
                    focus:ring-offset-gray-800 cursor-pointer"
                    aria-label="Create new document"
                >
                    New Document
                </button>

                <Dropdown title="Data">
                    <MenuItem
                        onClick={async () => {
                            toast.promise(import_problem(), DEFAULT_TOAST_DATA)
                        }}
                    >
                        Import Problem
                    </MenuItem>
                    <div
                        class="border-t my-1 border-gray-600"
                        aria-hidden={true}
                    ></div>
                    <MenuItem
                        onClick={async () =>
                            SaveChangesPopup(() =>
                                toast.promise(fetch_data(), DEFAULT_TOAST_DATA)
                            )}
                    >
                        Import Data
                    </MenuItem>
                    <MenuItem
                        onClick={async () =>
                            toast.promise(
                                importStudentsList,
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Import Student Roster
                    </MenuItem>
                    <!-- border no styles -->
                    <div
                        class="border-t my-1 border-gray-600"
                        aria-hidden={true}
                    ></div>
                    <MenuItem
                        onClick={() =>
                            toast.promise(
                                invoke_typesafe("save_data", {
                                    data: JSON.stringify($data),
                                }),
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Export Data
                    </MenuItem>
                    <MenuItem
                        onClick={async () =>
                            toast.promise(
                                invoke_typesafe("save_data", {
                                    data: JSON.stringify($students_list),
                                }),
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Export Student Roster
                    </MenuItem>
                </Dropdown>

                <Dropdown title="Templates">
                    <MenuItem
                        onClick={async () =>
                            toast.promise(changeTemplate(), DEFAULT_TOAST_DATA)}
                    >
                        Document Template
                    </MenuItem>
                    <MenuItem
                        onClick={async () =>
                            toast.promise(
                                changeAnsSheetTemplate(),
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Answer Sheet Template
                    </MenuItem>
                    <!-- <div
                        class="border-t my-1 border-gray-600"
                        aria-hidden={true}
                    ></div>
                    <MenuItem
                        onClick={async () =>
                            toast.promise(import_problem(), DEFAULT_TOAST_DATA)}
                    >
                        Import Problem Template
                    </MenuItem> -->
                </Dropdown>

                <div class="flex items-center space-x-2">
                    <!--focus:ring-emerald-500 -->
                    <button
                        on:click={() =>
                            toast.promise(genTest(), DEFAULT_TOAST_DATA)}
                        class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md focus:ring-2 focus:ring-offset-2 transition-colors focus:ring-offset-gray-800 cursor-pointer"
                    >
                        Generate Test
                    </button>
                    <button
                        on:click={() =>
                            toast.promise(
                                genTest({ use_students_list: true }),
                                DEFAULT_TOAST_DATA
                            )}
                        class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors focus:ring-offset-gray-800 cursor-pointer"
                    >
                        Generate with Students
                    </button>
                </div>
            </div>

            <!-- Desktop Right Section -->
            <div class="hidden lg:flex lg:items-center lg:space-x-2">
                <Dropdown title="Clipboard" position="right">
                    <MenuItem
                        onClick={() =>
                            toast.promise(
                                writeText($locally_generated_test),
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Copy Generated Test
                    </MenuItem>
                    <MenuItem
                        onClick={() =>
                            toast.promise(
                                writeText($locally_generated_ans_sheet),
                                DEFAULT_TOAST_DATA
                            )}
                    >
                        Copy Answer Sheet
                    </MenuItem>
                </Dropdown>

                <Dropdown title="Images" position="right">
                    <MenuItem onClick={showImagesDirectory}>
                        Show Image Directory
                    </MenuItem>
                    <MenuItem onClick={backupImages}>Backup Images</MenuItem>
                    <MenuItem onClick={importImages}>Import Images</MenuItem>
                </Dropdown>
            </div>
        </div>
    </div>

    <!-- Mobile Menu -->
    <div class="lg:hidden relative">
        <div
            class="origin-top absolute left-0 right-0 bg-gray-800 shadow-lg"
            class:block={isMobileMenuOpen}
            class:hidden={!isMobileMenuOpen}
            role="menu"
        >
            <div class="px-2 pt-2 pb-3 space-y-1">
                <button
                    on:click={() => {
                        SaveChangesPopup(() => data.set(DEFAULT_DATA))
                        isMobileMenuOpen = false
                    }}
                    class="w-full block px-3 py-2 text-left rounded-md bg-blue-600 text-white hover:bg-blue-700"
                >
                    New Document
                </button>

                <MobileDropdown
                    section="data"
                    {activeDropdown}
                    setActive={(s) => (activeDropdown = s)}
                >
                    <span slot="title">Data Management</span>
                    <div slot="content">
                        <MenuItem
                            onClick={async () => {
                                toast.promise(
                                    import_problem(),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Import Problem
                        </MenuItem>
                        <div
                            class="border-t my-1 border-gray-600"
                            aria-hidden={true}
                        ></div>
                        <MenuItem
                            onClick={() => {
                                SaveChangesPopup(() =>
                                    toast.promise(
                                        fetch_data(),
                                        DEFAULT_TOAST_DATA
                                    )
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Import Data
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    importStudentsList,
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Import Student Roster
                        </MenuItem>
                        <div
                            class="border-t my-1 border-gray-600"
                            aria-hidden={true}
                        ></div>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    invoke_typesafe("save_data", {
                                        data: JSON.stringify($data),
                                    }),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Export Data
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    invoke_typesafe("save_data", {
                                        data: JSON.stringify($students_list),
                                    }),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Export Student Roster
                        </MenuItem>
                    </div>
                </MobileDropdown>

                <MobileDropdown
                    section="templates"
                    {activeDropdown}
                    setActive={(s) => (activeDropdown = s)}
                >
                    <span slot="title">Templates</span>
                    <div slot="content">
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    changeTemplate(),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Document Template
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    changeAnsSheetTemplate(),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Answer Sheet Template
                        </MenuItem>
                        <!-- <div
                            class="border-t my-1 border-gray-600"
                            aria-hidden={true}
                        ></div>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    import_problem(),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Import Problem Template
                        </MenuItem> -->
                    </div>
                </MobileDropdown>

                <button
                    on:click={() => {
                        toast.promise(genTest(), DEFAULT_TOAST_DATA)
                        isMobileMenuOpen = false
                    }}
                    class="w-full block px-3 py-2 text-left rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    Generate Test
                </button>
                <button
                    on:click={() => {
                        toast.promise(
                            genTest({ use_students_list: true }),
                            DEFAULT_TOAST_DATA
                        )
                        isMobileMenuOpen = false
                    }}
                    class="w-full block px-3 py-2 text-left rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    Generate with Students
                </button>

                <MobileDropdown
                    section="clipboard"
                    {activeDropdown}
                    setActive={(s) => (activeDropdown = s)}
                >
                    <span slot="title">Clipboard</span>
                    <div slot="content">
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    writeText($locally_generated_test),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Copy Generated Test
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                toast.promise(
                                    writeText($locally_generated_ans_sheet),
                                    DEFAULT_TOAST_DATA
                                )
                                isMobileMenuOpen = false
                            }}
                        >
                            Copy Answer Sheet
                        </MenuItem>
                    </div>
                </MobileDropdown>

                <MobileDropdown
                    section="images"
                    {activeDropdown}
                    setActive={(s) => (activeDropdown = s)}
                >
                    <span slot="title">Images</span>
                    <div slot="content">
                        <MenuItem
                            onClick={() => {
                                showImagesDirectory()
                                isMobileMenuOpen = false
                            }}
                        >
                            Show Image Directory
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                backupImages()
                                isMobileMenuOpen = false
                            }}
                        >
                            Backup Images
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                importImages()
                                isMobileMenuOpen = false
                            }}
                        >
                            Import Images
                        </MenuItem>
                    </div>
                </MobileDropdown>
            </div>
        </div>
    </div>
</nav>
