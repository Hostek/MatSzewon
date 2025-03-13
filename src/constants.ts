// export const DEFAULT_TEX_FILE = await (await fetch("/tex/default.tex")).text()
import type { JsonData } from "../src-tauri/bindings/JsonData"
import defaultTex from "./tex/default.tex?raw"

export const DEFAULT_TEX_FILE = defaultTex

export const DEFAULT_DATA: JsonData = {
    problems: [],
    images: [],
    template: DEFAULT_TEX_FILE,
    ans_sheet_template: DEFAULT_TEX_FILE,
    test_date: "",
    test_name: "",
    test_short_name: "",
}
