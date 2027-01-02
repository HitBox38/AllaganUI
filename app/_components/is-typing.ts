/* Whether a key press belongs to a field, so a page shortcut leaves it alone. */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  )
}

export { isTyping }
