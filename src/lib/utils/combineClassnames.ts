import type { Maybe } from "../../types"

export function combineClassnames(...classnames: Maybe<string>[]) {
    return classnames.filter(Boolean).join(" ")
}
