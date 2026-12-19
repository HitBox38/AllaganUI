/* Wrapped code breaks at its spaces and before the address's path, never inside a word. */
function keepWhole(code: string) {
  return code.split(/(\s+|(?<=\w)(?=\/r\/))/).map((part, index) =>
    part.trim() ? (
      <span key={index} className="inline-block">
        {part}
      </span>
    ) : (
      part
    )
  )
}

export { keepWhole }
