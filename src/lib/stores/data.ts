import { writable } from "svelte/store"
import type { JsonData } from "../../../src-tauri/bindings/JsonData"

export const data = writable<JsonData | null>(null)
