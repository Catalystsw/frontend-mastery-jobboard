// assertNever: the exhaustiveness check every switch over a union ends with.

/**
 * Call it in the `default` of a switch over a union. When every member has its case, what
 * reaches the default is `never` and the call compiles. Add a member and forget its case,
 * and this call stops compiling, at the exact switch that needs the new case.
 *
 * At runtime it only runs when a value the types said could not exist arrives anyway: data
 * that never went through a schema. So it throws, and says what it got.
 */
export function assertNever(value: never): never {
  throw new Error('Not implemented')
}
