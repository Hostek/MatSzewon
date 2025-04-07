// export const DEFAULT_TEX_FILE = await (await fetch("/tex/default.tex")).text()
import type { JsonData } from "../src-tauri/bindings/JsonData"
import defaultTex from "./tex/default.tex?raw"
import defaultMultipleTex from "./tex/default_multiple.tex?raw"

export const DEFAULT_TEX_FILE = defaultTex
export const DEFAULT_TEX_MULTIPLE_FILE = defaultMultipleTex

export const DEFAULT_DATA: JsonData = {
    problems: [],
    images: [],
    template: DEFAULT_TEX_FILE,
    ans_sheet_template: DEFAULT_TEX_FILE,
    test_date: "",
    test_name: "",
    test_short_name: "",
}

export const DEFAULT_TOAST_DATA = {
    loading: "Loading",
    success: "Success!",
    error: "Some error occurred",
} as const

export const GREEN_COLOR = "#28a745" as const

export const DEFAULT_EDITOR_VALUE = `% generate test to see the results!`
