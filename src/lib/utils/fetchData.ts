import { v4 } from "uuid"
import { invoke_typesafe } from "../../gen/commands"
import { data } from "$lib/stores/data"

export async function fetch_data() {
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
