/* How full a gauge is drawn, in percent: its fill's width within its track. */
function filled(meter: Element) {
  const fill = meter.querySelector(
    "[data-slot=meter-indicator], [data-slot=progress-indicator]"
  )!
  const track = fill.parentElement!
  const style = getComputedStyle(track)
  const edges = [
    style.paddingLeft,
    style.paddingRight,
    style.borderLeftWidth,
    style.borderRightWidth,
  ].map(parseFloat)
  const room = edges.reduce(
    (width, edge) => width - edge,
    track.getBoundingClientRect().width
  )
  return Math.round((fill.getBoundingClientRect().width / room) * 100)
}

export { filled }
