import { writable } from "svelte/store"
import type { JsonData } from "../../../src-tauri/bindings/JsonData"
import { DEFAULT_DATA } from "../../constants"

export const data = writable<JsonData>(DEFAULT_DATA)
