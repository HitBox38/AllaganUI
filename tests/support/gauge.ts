/* How full a gauge is drawn, in percent: its fill's width within its track. */
function filled(meter: Element) {
  const fill = meter.querySelector("[data-slot=meter-indicator]")!
  const { clientWidth, parentElement } = fill as HTMLElement
  const { paddingLeft, paddingRight } = getComputedStyle(parentElement!)
  const room =
    parentElement!.clientWidth -
    parseFloat(paddingLeft) -
    parseFloat(paddingRight)
  return Math.round((clientWidth / room) * 100)
}

export { filled }
