import { writable } from "svelte/store"
import type { Variable } from "../../../src-tauri/bindings/Variable"

export const variables = writable<Variable[]>([])
