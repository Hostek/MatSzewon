// export const DEFAULT_TEX_FILE = await (await fetch("/tex/default.tex")).text()
import defaultTex from "./tex/default.tex?raw"

export const DEFAULT_TEX_FILE = defaultTex

export const DEFAULT_DATA = {
    problems: [],
    template: DEFAULT_TEX_FILE,
    test_date: "",
    test_name: "",
    test_short_name: "",
}
