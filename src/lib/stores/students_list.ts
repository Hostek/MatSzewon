import { writable } from "svelte/store"
import type { StudentsJsonData } from "../../../src-tauri/bindings/StudentsJsonData"

export const students_list = writable<StudentsJsonData>({ students: [] })
