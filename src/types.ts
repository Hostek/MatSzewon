export type StringKeys<T> = {
    [K in keyof T]: T[K] extends string ? K : never
}[keyof T]

export type Maybe<T> = T | undefined | null
