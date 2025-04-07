<script lang="ts">
    import LatexEditor from "../../LatexEditor.svelte"
</script>

<!-- @TODO add nice text editor -->

<div class="space-y-6">
    <div class="mt-8 p-4 bg-gray-800 rounded-lg">
        <div class="text-sm font-medium text-gray-300 mb-2">
            Generated test:
        </div>

        <LatexEditor />
    </div>
</div>
