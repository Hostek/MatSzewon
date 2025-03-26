<script lang="ts">
    import { students_list } from "$lib/stores/students_list"
    import Button from "../Button.svelte"
    import Input from "../Input.svelte"
</script>

<div class="space-y-4">
    {#each $students_list.students as student, i}
        <div class="flex items-center gap-3">
            <span class="w-20 text-gray-700 dark:text-gray-300"
                >Student #{i + 1}</span
            >
            <Input
                label={null}
                bind:value={student.name}
                on:change={(e) => {
                    students_list.update((prev) => {
                        const updated = [...prev.students]
                        updated[i].name = e.detail
                        return { students: updated }
                    })
                }}
            />
        </div>
    {/each}

    <Button
        variant="secondary"
        on:click={() => {
            students_list.update((prev) => ({
                students: [...prev.students, { name: "" }],
            }))
        }}
    >
        Add Student
    </Button>
</div>
