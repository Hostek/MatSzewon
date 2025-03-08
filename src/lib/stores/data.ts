import { writable } from "svelte/store"
import type { JsonData } from "../../../src-tauri/bindings/JsonData"

export const data = writable<JsonData>({
    problems: [],
    template: "",
    test_date: "",
    test_name: "",
    test_short_name: "",
})
