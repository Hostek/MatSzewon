import { data } from "../stores/data"

export function moveProblemDown(problemId: string) {
    data.update((current_data) => {
        if (!current_data) return current_data

        const currentProblems = current_data.problems

        // 1. Create a copy of the array to avoid mutation
        const newProblems = [...currentProblems]

        // 2. Find the index of the problem to move
        const currentIndex = newProblems.findIndex((p) => p.id === problemId)

        // 3. Check if the element exists and isn't already at the bottom
        if (currentIndex === -1 || currentIndex === newProblems.length - 1) {
            return current_data
        }

        // 4. Swap with the next element using destructuring
        ;[newProblems[currentIndex], newProblems[currentIndex + 1]] = [
            newProblems[currentIndex + 1],
            newProblems[currentIndex],
        ]

        return {
            ...current_data,
            problems: newProblems,
        }
    })
}
