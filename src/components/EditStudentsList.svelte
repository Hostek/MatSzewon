<script lang="ts">
    import { students_list } from "$lib/stores/students_list"
    // console.log({ students_list })
</script>

<div>
    Students list:

    {#each $students_list.students as student, i}
        <div>
            Student #{i + 1}:
            <input
                value={student.name}
                on:change={(e) => {
                    students_list.update((prev) => {
                        const newStudents = prev.students
                        newStudents[i].name = e.currentTarget.value
                        return {
                            students: newStudents,
                        }
                    })
                }}
            />
        </div>
    {/each}
    <div>
        <button
            on:click={() => {
                students_list.update((prev) => {
                    return { students: [...prev.students, { name: "" }] }
                })
            }}>Add New Student</button
        >
    </div>
</div>
