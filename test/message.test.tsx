import { afterEach, describe, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Button } from "../src/atoms/button/button.tsx";
import { createMessage, statusOf } from "../src/molecules/message/message.shared.tsx";
import { Message, MessageGroup } from "../src/molecules/message/message.tsx";
import { TYPING } from "../src/molecules/message/message.motion.ts";
import { androidSkin, iosSkin, webSkin } from "../src/molecules/message/message.styles.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import * as loop from "../src/style/loop.tsx";
import * as motion from "../src/style/motion.ts";
import { frostInPageSurfaces } from "./fixtures/material-platform.ts";

afterEach(cleanup);
const ui = (children: ReactNode) => render(<ThemeProvider light solid>{children}</ThemeProvider>);

it("reserves a 32 point avatar gutter, or puts the picture inline in compact density", () => {
  const picture = <Button ghost>Ada</Button>;
  ui(<MessageGroup accessibilityLabel="Ada" testID="group">
    <Message author="Ada" meta="10:41" avatar={picture} testID="first">One</Message>
    <Message indent testID="second">Two</Message>
    <Message compact indent avatar={picture} author="Ada" testID="third">Three</Message>
    <Message end testID="fourth">Four</Message>
  </MessageGroup>);
  const first = screen.getByTestId("first");
  const second = screen.getByTestId("second");
  const third = screen.getByTestId("third");
  expect(getComputedStyle(first).gap).toBe("8px");
  expect(getComputedStyle(first.firstElementChild!).width).toBe("32px");
  expect(getComputedStyle(second.firstElementChild!).width).toBe("32px");
  expect(second.firstElementChild!.textContent).toBe("");
  expect(third.children).toHaveLength(1);
  expect(third.firstElementChild!.firstElementChild!.textContent).toBe("AdaAda");
  expect(getComputedStyle(screen.getByRole("group", { name: "Ada" })).gap).toBe("8px");
  expect(getComputedStyle(screen.getByTestId("fourth")).flexDirection).toBe("row-reverse");
  expect(getComputedStyle(first).flexDirection).toBe("row");
  expect(getComputedStyle(first.lastElementChild!).gap).toBe("10px");
  expect(getComputedStyle(first.lastElementChild!).alignItems).toBe("stretch");
  expect(getComputedStyle(screen.getByTestId("fourth").lastElementChild!).alignItems).toBe("flex-end");
  expect(screen.getByText("10:41").parentElement!.textContent).toBe("Ada10:41");
  expect(getComputedStyle(screen.getByText("One")).fontSize).toBe("14px");
  expect(screen.queryByRole("listitem")).toBeNull();
});

it("names only explicitly labelled rows and runs and keeps nested controls on their layout axes", () => {
  ui(<MessageGroup testID="unnamed"><Message accessibilityLabel="Assistant" footer={<Button ghost>Retry</Button>}>
    <Button small>Open</Button>
  </Message></MessageGroup>);
  expect(screen.getByTestId("unnamed").hasAttribute("role")).toBe(false);
  expect(screen.getByRole("group", { name: "Assistant" }).contains(screen.getByRole("button", { name: "Retry" }))).toBe(true);
  expect(getComputedStyle(screen.getByRole("button", { name: "Open" }).parentElement!).alignSelf).toBe("flex-start");
  expect(getComputedStyle(screen.getByRole("button", { name: "Retry" }).parentElement!).alignSelf).not.toBe("flex-start");
  expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
});

it("a streaming row is a busy progressbar named by its text and an error row announces its description", () => {
  ui(<><Message streaming description="Oliver is typing…" copyValue="draft" /><Message streaming /><Message streaming error description="Not delivered" /></>);
  const progress = screen.getByRole("progressbar", { name: "Oliver is typing…" });
  expect(progress.getAttribute("aria-busy")).toBe("true");
  expect(progress.querySelector('[aria-hidden="true"]')?.children).toHaveLength(3);
  expect(screen.getByRole("progressbar", { name: "Responding…" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Copy" }).getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByText("Not delivered").getAttribute("aria-live")).toBe("polite");
  expect(statusOf({ streaming: true, error: true })).toBe("error");
});

it("parks the shared dot channel under Reduce Motion", () => {
  const channel = loop.createLoopChannel({ period: TYPING.period });
  const play = spyOn(channel, "play");
  const park = spyOn(channel, "park");
  const create = spyOn(loop, "createLoopChannel").mockReturnValue(channel);
  const reduced = spyOn(motion, "useReducedMotion").mockReturnValue(true);
  try {
    ui(<Message streaming />);
    expect(create).toHaveBeenCalledTimes(1);
    expect(park).toHaveBeenCalledWith(0.4);
    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("progressbar").getAttribute("aria-busy")).toBe("true");
  } finally {
    reduced.mockRestore();
    create.mockRestore();
  }
});

it("a Copy action writes its text once, reads Copied, and returns to Copy", () => {
  jest.useFakeTimers();
  const descriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  const order: string[] = [];
  const writeText = mock(async () => { order.push("backend"); });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  const onCopy = mock(() => { order.push("callback"); });
  const Custom = createMessage(webSkin, { Button: props => <Button {...props} testID="injected" /> });
  try {
    ui(<Custom copyValue="The reply" onCopy={onCopy} footer={<Button>Retry</Button>} />);
    const button = screen.getByRole("button", { name: "Copy" });
    expect(screen.getAllByRole("button")[0]).toBe(screen.getByTestId("injected"));
    act(() => button.focus());
    fireEvent.click(button);
    expect(onCopy).toHaveBeenCalledWith("The reply", expect.anything());
    expect(order).toEqual(["callback", "backend"]);
    expect(writeText).toHaveBeenCalledWith("The reply");
    expect(screen.getByRole("button", { name: "Copied" })).toBe(document.activeElement);
    act(() => jest.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "Copy" })).toBe(button);
  } finally {
    if (descriptor) Object.defineProperty(navigator, "clipboard", descriptor);
    else Reflect.deleteProperty(navigator, "clipboard");
    jest.useRealTimers();
  }
});

it("reports a failed write on the button", async () => {
  const descriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw Error("denied"); } } });
  try {
    ui(<Message copyValue="The reply" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));
    expect(screen.getByRole("button", { name: "Copy failed" })).toBeTruthy();
  } finally {
    if (descriptor) Object.defineProperty(navigator, "clipboard", descriptor);
    else Reflect.deleteProperty(navigator, "clipboard");
  }
});

describe("layout material", () => {
  frostInPageSurfaces();
  it("renders the shared row without a pane in either surface", () => {
    expect(iosSkin).toBe(webSkin);
    expect(androidSkin).toBe(webSkin);
    for (const glass of [false, true]) {
      const { container, unmount } = render(<ThemeProvider glass={glass} solid={!glass}><MessageGroup><Message>Reply</Message></MessageGroup></ThemeProvider>);
      expect(container.querySelector('[data-testid="glass-material"]')).toBeNull();
      unmount();
    }
  });
});
