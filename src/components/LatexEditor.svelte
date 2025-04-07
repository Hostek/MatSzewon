<script lang="ts">
    import { onDestroy, onMount } from "svelte"
    import * as monaco from "monaco-editor"
    import { locally_generated_test } from "$lib/stores/locally_generated_test"
    import { DEFAULT_EDITOR_VALUE } from "../constants"

    let editor: monaco.editor.IStandaloneCodeEditor
    let container: HTMLDivElement

    // Revised Monarch definition for LaTeX with a third element (empty string) added to each rule.
    const latexLanguage: monaco.languages.IMonarchLanguage = {
        defaultToken: "invalid",
        tokenizer: {
            root: [
                [/(\\[a-zA-Z]+)/, "keyword", ""],
                [/[{}[\]()]/, "@brackets", ""],
                [/%.*/, "comment", ""],
                [/[a-zA-Z]+/, "identifier", ""],
            ],
        },
    }

    onMount(() => {
        // Register the LaTeX language and set its Monarch tokens provider.
        monaco.languages.register({ id: "latex" })
        monaco.languages.setMonarchTokensProvider("latex", latexLanguage)

        // Create the Monaco Editor instance.
        editor = monaco.editor.create(container, {
            value: DEFAULT_EDITOR_VALUE,
            readOnly: true,
            language: "latex",
            theme: "vs-dark",
            automaticLayout: true,
        })

        // Cleanup on component unmount.
        return () => {
            if (editor) {
                editor.dispose()
            }
        }
    })

    const unsubscribe = locally_generated_test.subscribe((value) => {
        if (value) return editor.setValue(value)
        else return DEFAULT_EDITOR_VALUE
    })

    onDestroy(unsubscribe)
</script>

<div bind:this={container} class="editor-container"></div>

<style>
    .editor-container {
        width: 100%;
        height: 500px; /* Adjust as needed */
    }
</style>
