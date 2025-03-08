const tex_file = await (await fetch("/tex/default.tex")).text()

export const DEFAULT_DATA = {
    problems: [],
    template: tex_file,
    test_date: "",
    test_name: "",
    test_short_name: "",
}
