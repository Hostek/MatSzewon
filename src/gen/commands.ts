import type { Image } from "../../src-tauri/bindings/Image"
import type { JsonData } from "../../src-tauri/bindings/JsonData"
import type { Problem } from "../../src-tauri/bindings/Problem"
import type { Student } from "../../src-tauri/bindings/Student"
import type { StudentsJsonData } from "../../src-tauri/bindings/StudentsJsonData"
import type { Variable } from "../../src-tauri/bindings/Variable"
export type names =
    | `copy_image`
    | `load_data`
    | `load_image_path`
    | `load_problem`
    | `load_students_list`
    | `load_tex`
    | `save_data`
export type CommandArgs = {
    copy_image: { imgPath: string; imgName: string }
    load_data: {}
    load_image_path: {}
    load_problem: {}
    load_students_list: {}
    load_tex: {}
    save_data: { data: string; defaultName?: string }
}

export type CommandReturn = {
    copy_image: string
    load_data: JsonData
    load_image_path: string
    load_problem: Problem
    load_students_list: StudentsJsonData
    load_tex: string
    save_data: void
}

export type CommandFunction<T extends names> = (
    args: CommandArgs[T]
) => CommandReturn[T]

export type ThirdParam<T extends (...args: any) => any> = Parameters<T>[2]
import { invoke } from "@tauri-apps/api/core"
export function invoke_typesafe<T extends names>(
    name: T,
    args: CommandArgs[T],
    options?: ThirdParam<typeof invoke>
): Promise<CommandReturn[T]> {
    return invoke(name, args, options)
}
