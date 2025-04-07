<script lang="ts">
    import { v4 } from "uuid"
    import { onMount } from "svelte"
    import { data } from "$lib/stores/data"
    import type { Variable } from "../../src-tauri/bindings/Variable"
    import { invoke_typesafe } from "../gen/commands"
    import Section from "./main/Section.svelte"
    import MetadataSection from "./main/sections/MetadataSection.svelte"
    import ProblemForm from "./main/sections/ProblemForm.svelte"
    import ImageForm from "./main/sections/ImageForm.svelte"
    import StudentList from "./main/sections/StudentList.svelte"
    import PreviewSection from "./main/sections/PreviewSection.svelte"
    import { variables } from "$lib/stores/variables"
    import ProblemListSection from "./main/sections/ProblemListSection.svelte"

    // console.log({ $variables })

    let problem_statement = ""
    let answer = ""
    // let variables: Variable[] = []

    function clear_stuff() {
        problem_statement = ""
        answer = ""
        // variables = []
        variables.set([])
    }

    let imgName = ""
    let imgNewPath = ""
    let imgPath = ""
    let imgCaption = ""
    let imgCustomOptions = ""

    // Date picker fix implementation
    function handleWindowClick(e: MouseEvent) {
        const dateInput = document.querySelector(
            'input[type="date"]'
        ) as HTMLInputElement
        if (
            dateInput &&
            e.target !== dateInput &&
            !dateInput.contains(e.target as Node)
        ) {
            dateInput.blur()
        }
    }

    onMount(() => {
        window.addEventListener("click", handleWindowClick)
        return () => window.removeEventListener("click", handleWindowClick)
    })

    // Form handlers
    const handleProblemSubmit = () => {
        data.update((prev) => ({
            ...prev,
            problems: [
                ...prev.problems,
                {
                    id: v4(),
                    answer,
                    problem_statement,
                    variables: $variables,
                },
            ],
        }))
        clear_stuff()
    }

    const handleImageSubmit = async () => {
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

<main class="min-h-screen bg-gray-900 p-6 md:p-8 transition-colors">
    <div class="max-w-5xl mx-auto space-y-8">
        <header class="text-center space-y-3">
            <h1 class="text-3xl md:text-4xl font-boldtext-indigo-400">
                MatSzewon
            </h1>
            <p class="text-gray-400 text-lg">Test Configuration System</p>
        </header>

        <Section title="Test Metadata">
            <MetadataSection />
        </Section>

        <Section title="Problem Management">
            <ProblemForm
                {problem_statement}
                {answer}
                handleSubmit={handleProblemSubmit}
            />
        </Section>

        <Section title="Image Management">
            <ImageForm
                bind:imgName
                bind:imgNewPath
                bind:imgCaption
                bind:imgCustomOptions
                bind:imgPath
                handleSubmit={handleImageSubmit}
            />
        </Section>

        <Section title="Student Roster">
            <StudentList />
        </Section>

        <Section title="Problems List">
            <ProblemListSection />
        </Section>

        <Section title="Test Preview">
            <PreviewSection />
        </Section>
    </div>
</main>
