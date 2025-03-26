<script lang="ts">
    import { data } from "../lib/stores/data"
    import type { Variable } from "../../src-tauri/bindings/Variable"
    import { v4 } from "uuid"
    import { invoke_typesafe } from "../gen/commands"
    import { students_list } from "$lib/stores/students_list"
    import Input from "../components/other/Input.svelte"
    import Section from "../components/other/Section.svelte"
    import { locally_generated_test } from "$lib/stores/locally_generated_test"

    let problem_statement = ""
    let answer = ""
    let variables: Variable[] = []

    function clear_stuff() {
        problem_statement = ""
        answer = ""
        variables = []
    }

    let imgName = ""
    let imgNewPath = ""
    let imgPath = ""
    let imgCaption = ""
    let imgCustomOptions = ""

    const handleProblemSubmit = (e: Event) => {
        e.preventDefault()
        data.update((prev) => ({
            ...prev,
            problems: [
                ...prev.problems,
                {
                    id: v4(),
                    answer,
                    problem_statement,
                    variables,
                },
            ],
        }))
        clear_stuff()
    }

    const handleImageSubmit = async (e: Event) => {
        e.preventDefault()
        await invoke_typesafe("copy_image", {
            imgPath: imgPath,
            imgName: imgNewPath,
        })

        data.update((prev) => ({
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
        }))
    }
</script>

<main
    class="dark:bg-gray-900 min-h-screen p-8 font-inter transition-colors duration-200"
>
    <div class="max-w-4xl mx-auto space-y-8 text-gray-900 dark:text-gray-100">
        <!-- Header Section -->
        <div class="text-center space-y-4">
            <h1 class="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                MatSzewon
            </h1>
            <p class="text-gray-600 dark:text-gray-400">
                Test Configuration Dashboard
            </p>
        </div>

        <!-- Test Metadata Section -->
        <Section title="Test Metadata">
            <div class="space-y-4">
                <Input
                    label="Test Date"
                    bind:value={$data.test_date}
                    type="date"
                />
                <Input label="Test Name" bind:value={$data.test_name} />
                <Input
                    label="Test Short Name"
                    bind:value={$data.test_short_name}
                />
            </div>
        </Section>

        <!-- Problem Creation Section -->
        <Section title="Problem Management">
            <div class="space-y-6">
                <h3 class="text-lg font-semibold">Add New Problem</h3>
                <button
                    on:click={() => {
                        variables = [
                            ...variables,
                            { var_name: "", var_value: "" },
                        ]
                    }}
                    class="btn-secondary"
                >
                    + Add Variable
                </button>

                <form
                    on:submit|preventDefault={handleProblemSubmit}
                    class="space-y-4"
                >
                    <Input
                        label="Problem Statement"
                        bind:value={problem_statement}
                    />
                    <Input label="Answer" bind:value={answer} />

                    {#each variables as vari, i}
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label={`Variable ${i + 1} Name`}
                                bind:value={vari.var_name}
                                onInput={() => (variables = variables)}
                            />
                            <Input
                                label={`Variable ${i + 1} Value`}
                                bind:value={vari.var_value}
                                onInput={() => (variables = variables)}
                            />
                        </div>
                    {/each}

                    <button type="submit" class="btn-primary">
                        Add Problem
                    </button>
                </form>
            </div>
        </Section>

        <!-- Image Import Section -->
        <Section title="Image Management">
            <form
                on:submit|preventDefault={handleImageSubmit}
                class="space-y-4"
            >
                <Input label="Image Name" bind:value={imgName} />
                <Input label="New Directory" bind:value={imgNewPath} />
                <Input label="Caption" bind:value={imgCaption} />
                <Input label="Custom Options" bind:value={imgCustomOptions} />

                <div class="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                    <label class="block text-sm font-medium mb-2"
                        >Current Image Directory:</label
                    >
                    <div class="text-gray-600 dark:text-gray-400 break-words">
                        {imgPath}
                    </div>
                </div>

                <div class="flex gap-4">
                    <button
                        type="button"
                        on:click={async () => {
                            const res = await invoke_typesafe(
                                "load_image_path",
                                {}
                            )
                            imgPath = res
                        }}
                        class="btn-secondary"
                    >
                        Browse Images
                    </button>
                    <button type="submit" class="btn-primary">Add Image</button>
                </div>
            </form>
        </Section>

        <!-- Student Management Section -->
        <Section title="Student List">
            <div class="space-y-4">
                {#each $students_list.students as student, i}
                    <div class="flex items-center gap-4">
                        <span class="w-24">Student #{i + 1}:</span>
                        <input
                            value={student.name}
                            on:change={(e) => {
                                students_list.update((prev) => {
                                    const newStudents = prev.students
                                    newStudents[i].name = e.currentTarget.value
                                    return { students: newStudents }
                                })
                            }}
                            class="input-field flex-1"
                            id={`student-${i}`}
                        />
                    </div>
                {/each}
                <button
                    on:click={() => {
                        students_list.update((prev) => ({
                            students: [...prev.students, { name: "" }],
                        }))
                    }}
                    class="btn-secondary"
                >
                    + Add Student
                </button>
            </div>
        </Section>

        <!-- Debug Information -->
        <div
            class="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg space-y-2 text-sm"
        >
            <div class="font-mono break-words">
                {locally_generated_test}
            </div>
            <div class="text-gray-600 dark:text-gray-400">
                Template: {$data ? $data.template.substring(0, 10) : ""} (...)
            </div>
        </div>
    </div>
</main>

<style>
    .input-field {
        padding: 0.5rem 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        background-color: white;
        color: #1f2937;
        transition: all 0.2s;
    }

    .dark .input-field {
        border-color: #374151;
        background-color: #111827;
        color: #f3f4f6;
    }

    .btn-primary {
        padding: 0.5rem 1.5rem;
        background-color: #4f46e5;
        color: white;
        border-radius: 0.5rem;
        transition: background-color 0.2s;
    }

    .btn-secondary {
        padding: 0.5rem 1.5rem;
        background-color: #e5e7eb;
        color: #1f2937;
        border-radius: 0.5rem;
        transition: background-color 0.2s;
    }

    .dark .btn-secondary {
        background-color: #374151;
        color: #f3f4f6;
    }
</style>
