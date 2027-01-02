import * as React from "react"
import { cn } from "cn"

type ClassName = string | ((state: never) => string | undefined) | undefined

/* UI SDK parts take className as a string or as a function of their state: this adds the part's own classes to either form. */
function withBase<T extends ClassName>(base: string, className: T): T {
  if (typeof className === "function") {
    const resolve = className as (state: unknown) => string | undefined
    return ((state: unknown) => cn(base, resolve(state))) as unknown as T
  }
  return cn(base, className as string | undefined) as T
}

/*
 * Whether a node draws anything, so a part knows when to leave its box out or use its own content.
 * null, undefined, booleans, blank text, and lists or fragments of those draw nothing. 0, a
 * non-breaking space and any other element do. Call a render function first and pass its result.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => {
    if (typeof child === "string") return /[^ \t\r\n\f]/.test(child)
    if (React.isValidElement<React.PropsWithChildren>(child))
      return child.type !== React.Fragment || hasContent(child.props.children)
    return true
  })
}

export { hasContent, withBase }
