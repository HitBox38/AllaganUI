import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  ChatLog,
  ChatLogBar,
  ChatLogButton,
  ChatLogChannel,
  ChatLogChannelContent,
  ChatLogChannelItem,
  ChatLogChannelTrigger,
  ChatLogField,
  ChatLogInput,
  ChatLogMessage,
  ChatLogPanel,
  ChatLogSender,
  ChatLogTab,
  ChatLogTabs,
  ChatLogTime,
  type ChatChannel,
} from "@/registry/allagan/ui/chat-log"
import {
  DropdownMenu,
  DropdownMenuRadioGroup,
} from "@/registry/allagan/ui/dropdown-menu"
import { renderXiv } from "@/tests/support/render"

const log = page.getByRole("log")
const tab = (name: string) => page.getByRole("tab", { name })

test("each tab shows its own messages, by click and arrow key, and a locked one stays shut", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <ChatLog
      defaultValue="general"
      onValueChange={(value) => onValueChange(value)}
    >
      <ChatLogPanel value="general">
        <ChatLogMessage>
          <ChatLogTime>[21:46]</ChatLogTime>
          <ChatLogSender>Naoh Gamduhla: </ChatLogSender>
          Well met!
        </ChatLogMessage>
      </ChatLogPanel>
      <ChatLogPanel value="event">The bell tolls.</ChatLogPanel>
      <ChatLogBar>
        <ChatLogTabs>
          <ChatLogTab value="general">General</ChatLogTab>
          <ChatLogTab value="battle" disabled>
            Battle
          </ChatLogTab>
          <ChatLogTab value="event">
            {({ selected }) => (selected ? "Event!" : "Event")}
          </ChatLogTab>
        </ChatLogTabs>
      </ChatLogBar>
    </ChatLog>
  )
  await expect
    .element(page.getByRole("tablist", { name: "Chat tabs" }))
    .toBeVisible()
  await expect.element(log).toHaveAccessibleName("Chat messages")
  for (const text of ["[21:46]", "Naoh Gamduhla:", /Well met!/])
    await expect.element(log.getByText(text)).toBeVisible()
  await tab("Event").click()
  await expect.element(log).toHaveTextContent("The bell tolls.")
  await expect.element(tab("Event!")).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(tab("Battle")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(log).toHaveTextContent("The bell tolls.")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(page.getByText(/Well met!/)).toBeVisible()
  expect(onValueChange.mock.calls).toEqual([["event"], ["general"]])
})

const lines = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <ChatLogMessage key={index}>Line {index + 1}</ChatLogMessage>
  ))

function Scrolling({ count }: { count: number }) {
  return (
    <ChatLog defaultValue="general" className="h-40 w-80">
      <ChatLogPanel value="general">{lines(count)}</ChatLogPanel>
    </ChatLog>
  )
}

/* How far the log is scrolled up from its newest line. */
const above = () => {
  const { scrollHeight, scrollTop, clientHeight } = log.element()
  return Math.round(scrollHeight - scrollTop - clientHeight)
}

test("the log opens at its newest line and follows new ones", async () => {
  const { rerender } = await renderXiv(<Scrolling count={30} />)
  await expect.element(page.getByText("Line 30")).toBeInViewport()
  await expect
    .element(page.getByText("Line 1", { exact: true }))
    .not.toBeInViewport()
  await rerender(<Scrolling count={35} />)
  await expect.element(page.getByText("Line 35")).toBeInViewport()
  const thumb = "[data-slot=scroll-area-thumb]"
  await expect
    .poll(() => document.querySelector(thumb)?.checkVisibility())
    .toBe(true)
  await expect.poll(above).toBe(0)
})

test("a log too short to scroll is a Tab stop as well", async () => {
  await renderXiv(<Scrolling count={1} />)
  await userEvent.tab()
  await expect.element(log).toHaveFocus()
})

test("the log is one Tab stop that Home, End and the page keys scroll", async () => {
  const { rerender } = await renderXiv(<Scrolling count={30} />)
  await expect.poll(above).toBe(0)
  await userEvent.tab()
  await expect.element(log).toHaveFocus()
  await userEvent.keyboard("{PageUp}")
  await expect.poll(above).toBeGreaterThan(50)
  await userEvent.keyboard("{PageDown}")
  await expect.poll(above).toBe(0)
  await userEvent.keyboard("{Home}")
  await expect.poll(() => log.element().scrollTop).toBe(0)
  await rerender(<Scrolling count={31} />)
  await expect.element(page.getByText("Line 31")).toBeInTheDocument()
  expect(log.element().scrollTop, "reading on, not pulled down").toBe(0)
  await userEvent.keyboard("{End}")
  await expect.poll(above).toBe(0)
})

test.each<[string, React.ComponentProps<typeof ChatLogPanel>["children"]]>([
  ["nothing", undefined],
  ["blank text", "  "],
  ["a list of nothing", [null, false, ""]],
  ["a function returning null", () => null],
])("a tab holding %s takes no focus", async (_, children) => {
  await renderXiv(
    <ChatLog defaultValue="general">
      <ChatLogPanel value="general" aria-label="General">
        {children}
      </ChatLogPanel>
      <button>Send</button>
    </ChatLog>
  )
  await expect
    .element(page.getByRole("log", { name: "General" }))
    .toHaveAttribute("data-empty")
  await userEvent.tab()
  await expect.element(page.getByRole("button")).toHaveFocus()
})

test.each([
  ["say", "--xiv-say"],
  ["shout", "--xiv-shout"],
  ["yell", "--xiv-yell"],
  ["tell", "--xiv-tell"],
  ["party", "--xiv-party"],
  ["alliance", "--xiv-alliance"],
  ["free-company", "--xiv-fc"],
  ["linkshell", "--xiv-linkshell"],
  ["novice-network", "--xiv-novice-network"],
  ["npc", "--xiv-npc"],
  ["emote", "--xiv-emote"],
  ["system", "--xiv-system"],
  ["echo", "--xiv-echo"],
  ["error", "--xiv-error"],
  [undefined, "--xiv-say"],
  /* From an untyped caller. */
  ["cross-world", "--xiv-say"],
])("a message on the channel %s has the colour %s", async (channel, colour) => {
  await renderXiv(
    <>
      <ChatLogMessage channel={channel as ChatChannel}>message</ChatLogMessage>
      <p style={{ color: `var(${colour})` }}>swatch</p>
    </>
  )
  const paint = (text: string) =>
    getComputedStyle(page.getByText(text).element()).color
  expect(paint("message")).toBe(paint("swatch"))
})

test("a message's own style is added to its channel's colour", async () => {
  await renderXiv(
    <ChatLogMessage channel="error" style={{ opacity: 0.5 }}>
      message
    </ChatLogMessage>
  )
  const message = page.getByText("message")
  await expect.element(message).toHaveStyle({ opacity: "0.5" })
  expect(
    getComputedStyle(message.element()).getPropertyValue("--chat-color")
  ).not.toBe("")
})

const trigger = page.getByRole("button", { name: "Chat mode" })
const menu = page.getByRole("menu", { name: "Chat mode" })
const mode = (name: string) => menu.getByRole("menuitemradio", { name })

function Modes({
  item,
  onLocked,
  onChange,
}: {
  onLocked?: () => void
  item?: Partial<React.ComponentProps<typeof ChatLogChannelItem>>
  onChange?: (mode: string) => void
}) {
  const [value, setValue] = React.useState("Say")
  return (
    <ChatLogInput>
      <DropdownMenu>
        <ChatLogChannelTrigger />
        <ChatLogChannelContent>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => {
              setValue(String(next))
              onChange?.(String(next))
            }}
          >
            <ChatLogChannelItem value="Say" {...item}>
              Say
            </ChatLogChannelItem>
            <ChatLogChannelItem
              value="Tell"
              disabled
              onClick={() => onLocked?.()}
            >
              Tell
            </ChatLogChannelItem>
            <ChatLogChannelItem value="Party" {...item}>
              Party
            </ChatLogChannelItem>
          </DropdownMenuRadioGroup>
        </ChatLogChannelContent>
      </DropdownMenu>
      <ChatLogChannel title="Mode">{value}</ChatLogChannel>
      <ChatLogField />
    </ChatLogInput>
  )
}

test("the chat mode list ticks the current mode, and choosing one closes it", async () => {
  const onChange = vi.fn()
  const onLocked = vi.fn()
  await renderXiv(<Modes onChange={onChange} onLocked={onLocked} />)
  await trigger.click()
  await expect.element(mode("Say")).toBeChecked()
  await expect.element(mode("Party")).not.toBeChecked()
  const tick = (name: string) => mode(name).element().querySelector("svg")
  expect(tick("Say")).not.toBeNull()
  expect(tick("Party")).toBeNull()
  await mode("Tell").click({ force: true })
  await mode("Party").click()
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  await expect.element(page.getByTitle("Mode")).toHaveTextContent("Party")
  expect(onChange.mock.calls).toEqual([["Party"]])
  expect(onLocked).not.toHaveBeenCalled()
})

test("the chat mode list works from the keyboard", async () => {
  const onChange = vi.fn()
  await renderXiv(<Modes onChange={onChange} />)
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(menu).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(menu).toBeVisible()
  await userEvent.keyboard("{End}{Enter}")
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(onChange.mock.calls).toEqual([["Party"]])
})

test("with closeOnSelect off the list stays open", async () => {
  await renderXiv(<Modes item={{ closeOnSelect: false }} />)
  await trigger.click()
  await mode("Party").click()
  await expect.element(mode("Party")).toBeChecked()
  await expect.element(menu).toBeVisible()
})

test("the mode button draws its speech bubble unless your glyph shows something", async () => {
  const button = (
    children: React.ComponentProps<typeof ChatLogChannelTrigger>["children"]
  ) => (
    <DropdownMenu>
      <ChatLogChannelTrigger>{children}</ChatLogChannelTrigger>
    </DropdownMenu>
  )
  const { rerender } = await renderXiv(button(" "))
  await expect.element(trigger).toBeVisible()
  const bubble = () => trigger.element().querySelector("svg")
  expect(bubble()).not.toBeNull()
  await rerender(button((state) => (state.open ? "open" : "shut")))
  await expect.element(trigger).toHaveTextContent("shut")
  expect(bubble()).toBeNull()
})

test("the field takes a message under its default name, and none while disabled", async () => {
  const onValueChange = vi.fn()
  const field = page.getByRole("textbox", { name: "Chat message" })
  const { rerender } = await renderXiv(
    <ChatLogField onChange={(event) => onValueChange(event.target.value)} />
  )
  await field.fill("Well met!")
  await expect.element(field).toHaveValue("Well met!")
  expect(onValueChange).toHaveBeenLastCalledWith("Well met!")
  await expect.element(field).toHaveAttribute("autocomplete", "off")
  await rerender(<ChatLogField disabled />)
  await expect.element(field).toBeDisabled()
})

test("the round buttons are pressed unless disabled", async () => {
  const onClick = vi.fn()
  const { rerender } = await renderXiv(
    <ChatLogButton aria-label="New tab" onClick={() => onClick()} />
  )
  const button = page.getByRole("button", { name: "New tab" })
  await button.click()
  await rerender(
    <ChatLogButton aria-label="New tab" disabled onClick={() => onClick()} />
  )
  await button.click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(1)
})

test("the chat mode list opens above its button, from its left edge", async () => {
  await renderXiv(
    <div style={{ padding: "400px 0 0 400px" }}>
      <Modes />
    </div>
  )
  await trigger.click()
  await expect.element(menu).toBeVisible()
  const side = () => {
    const list = menu.element().getBoundingClientRect()
    const button = trigger.element().getBoundingClientRect()
    return {
      above: list.bottom < button.top + button.height / 2,
      fromLeftEdge: list.left > button.left && list.left < button.right,
    }
  }
  await expect.poll(side).toEqual({ above: true, fromLeftEdge: true })
})

test("className on each part can be a function of its state", async () => {
  await renderXiv(
    <>
      <ChatLog defaultValue="a" className={() => "root"} data-testid="root">
        <ChatLogPanel value="a" className={() => "panel"}>
          {() => "Hi"}
        </ChatLogPanel>
        <ChatLogTabs className={() => "tabs"}>
          <ChatLogTab
            value="a"
            className={({ selected }) => (selected ? "is-open" : "is-shut")}
          >
            A
          </ChatLogTab>
          <ChatLogTab value="b" className="mine">
            B
          </ChatLogTab>
        </ChatLogTabs>
      </ChatLog>
      <ChatLogField className={() => "field"} />
      <ChatLogButton aria-label="New tab" className={() => "button"} />
      <DropdownMenu defaultOpen>
        <ChatLogChannelTrigger
          className={({ open }) => (open ? "is-open" : "is-shut")}
        />
        <ChatLogChannelContent
          className={() => "list"}
          style={() => ({ opacity: 0.5 })}
        >
          <DropdownMenuRadioGroup value="Say">
            <ChatLogChannelItem
              value="Say"
              className={({ checked }) => (checked ? "is-on" : "is-off")}
            >
              {({ checked }) => (checked ? "Say, current" : "Say")}
            </ChatLogChannelItem>
          </DropdownMenuRadioGroup>
        </ChatLogChannelContent>
      </DropdownMenu>
    </>
  )
  const part = (role: "tablist" | "tabpanel" | "textbox" | "button") =>
    page.getByRole(role, { includeHidden: true })
  await expect.element(page.getByTestId("root")).toHaveClass("root")
  await expect.element(part("tabpanel")).toHaveClass("panel")
  await expect.element(part("tabpanel")).toHaveTextContent("Hi")
  await expect.element(part("tablist")).toHaveClass("tabs")
  await expect.element(tab("A")).toHaveClass("is-open")
  await expect.element(tab("B")).toHaveClass("mine")
  await expect.element(part("textbox")).toHaveClass("field")
  await expect.element(part("button").nth(0)).toHaveClass("button")
  await expect.element(part("button").nth(1)).toHaveClass("is-open")
  await expect.element(menu).toHaveClass("list")
  await expect.element(menu).toHaveStyle({ opacity: "0.5" })
  await expect.element(mode("Say, current")).toHaveClass("is-on")
})
