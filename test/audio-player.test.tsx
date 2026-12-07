import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { AudioPlayer, type AudioPlayerHandle } from "../src/molecules/audio-player/audio-player.tsx";
import { createAudioPlayer } from "../src/molecules/audio-player/audio-player.shared.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
interface FakeAudio {
  options: { updateInterval: number };
  muted: boolean;
  seeks: number[];
  status: { playing: boolean; currentTime: number };
  emit(status: Record<string, unknown>): void;
}
function engine() { return (globalThis as unknown as { __expoAudioPlayers: FakeAudio[] }).__expoAudioPlayers[0]!; }
const source = { uri: "/test.m4a" };
const button = (name: string) => screen.getByRole("button", { name });
const slider = (name = "Seek audio") => screen.getByRole("slider", { name });
const ready = () => act(() => engine().emit({ duration: 12, isLoaded: true }));

test("the play, skip and mute controls drive the engine and report each change", () => {
  const playing = mock(), time = mock(), muted = mock();
  render(<ThemeProvider><AudioPlayer source={source} showSkip showMute onPlayingChange={playing} onCurrentTimeChange={time} onMutedChange={muted} /></ThemeProvider>);
  ready();
  expect(engine().options.updateInterval).toBe(250);
  fireEvent.click(button("Play audio"));
  expect(playing).toHaveBeenCalledWith(true);
  fireEvent.click(button("Forward 10 seconds"));
  expect(time).toHaveBeenCalledWith(10);
  fireEvent.click(button("Back 10 seconds"));
  expect(engine().seeks).toEqual([10, 0]);
  fireEvent.click(button("Mute audio"));
  expect(engine().muted).toBe(true);
  expect(muted).toHaveBeenCalledWith(true);
  fireEvent.click(button("Pause audio"));
  expect(playing).toHaveBeenLastCalledWith(false);
});

test("K, J, L and M work from any control in the player and from no other", () => {
  const changes = mock(), other = mock();
  render(<ThemeProvider><AudioPlayer accessibilityLabel="One" duration={20} currentTime={10} onPlayingChange={changes} onCurrentTimeChange={changes} onMutedChange={changes} />
    <AudioPlayer accessibilityLabel="Two" duration={20} onPlayingChange={other} onCurrentTimeChange={other} onMutedChange={other} /></ThemeProvider>);
  for (const key of ["K", "J", "L", "M"]) fireEvent.keyDown(slider("Seek One"), { key });
  expect(changes.mock.calls).toEqual([[true], [0], [20], [true]]);
  expect(other).not.toHaveBeenCalled();
});

test("without expo-audio a player with a source renders every control disabled at the same size", () => {
  const Missing = createAudioPlayer({}, null);
  const view = render(<ThemeProvider><AudioPlayer duration={12} showSkip showMute showVolume /></ThemeProvider>);
  const layout = screen.getByRole("group").getAttribute("class");
  const counts = [screen.getAllByRole("button").length, screen.getAllByRole("slider").length];
  view.rerender(<ThemeProvider><Missing source={source} showSkip showMute showVolume /></ThemeProvider>);
  expect(button("audio cannot be played")).toBeTruthy();
  expect(screen.getByRole("group").getAttribute("class")).toBe(layout);
  const controls = [...screen.getAllByRole("button"), ...screen.getAllByRole("slider")];
  expect(controls.length).toBe(counts[0]! + counts[1]!);
  expect(controls.every(c => c.getAttribute("aria-disabled") === "true" || c.hasAttribute("disabled"))).toBe(true);
});

test("a failed load shows that the audio cannot be played and disables the controls", () => {
  render(<ThemeProvider><AudioPlayer source={source} /></ThemeProvider>);
  act(() => engine().emit({ error: "Decode failure" }));
  expect(button("audio cannot be played")).toBeTruthy();
  expect(slider().getAttribute("aria-disabled")).toBe("true");
});

test("reports the position every update while playing and does not report a seek the app asked for", () => {
  const time = mock(), ended = mock();
  const player = (value?: number) => <ThemeProvider><AudioPlayer source={source} currentTime={value} onCurrentTimeChange={time} onEnd={ended} /></ThemeProvider>;
  const view = render(player());
  ready();
  act(() => engine().emit({ currentTime: 2.5, playing: true }));
  expect(time).toHaveBeenCalledWith(2.5);
  view.rerender(player(2.5));
  expect(engine().seeks).toEqual([]);
  view.rerender(player(6));
  expect(engine().seeks).toEqual([6]);
  expect(time.mock.calls).toEqual([[2.5]]);
  act(() => engine().emit({ currentTime: 12, playing: false, didJustFinish: true }));
  expect(ended).toHaveBeenCalledTimes(1);
});

test("an app-owned player shows its props and only calls back", () => {
  const change = mock();
  render(<ThemeProvider><AudioPlayer duration={12} currentTime={4} showMute onPlayingChange={change} onMutedChange={change} /></ThemeProvider>);
  fireEvent.click(button("Play audio"));
  fireEvent.click(button("Mute audio"));
  expect(change.mock.calls).toEqual([[true], [true]]);
  expect(button("Play audio")).toBeTruthy();
  expect(button("Mute audio")).toBeTruthy();
  expect(screen.getByRole("group", { name: "audio player" })).toBeTruthy();
  expect(slider().getAttribute("aria-valuetext")).toBe("0:04 of 0:12");
});

test("pending marks Play busy and error wins over pending", () => {
  const view = render(<ThemeProvider><AudioPlayer pending /></ThemeProvider>);
  expect(button("Play audio").getAttribute("aria-busy")).toBe("true");
  view.rerender(<ThemeProvider><AudioPlayer pending error /></ThemeProvider>);
  expect(button("audio cannot be played").getAttribute("aria-busy")).not.toBe("true");
});

test("an unknown duration removes the seek slider from the tab order", () => {
  render(<ThemeProvider><AudioPlayer /></ThemeProvider>);
  expect(slider().getAttribute("tabindex")).not.toBe("0");
  expect(slider().getAttribute("aria-valuetext")).toBe("0:00 of --:--");
});

test("the handle plays, pauses and seeks in both modes", () => {
  const ref = createRef<AudioPlayerHandle>(), change = mock();
  const view = render(<ThemeProvider><AudioPlayer ref={ref} duration={12} onPlayingChange={change} onCurrentTimeChange={change} /></ThemeProvider>);
  act(() => { ref.current!.play(); ref.current!.pause(); ref.current!.seekTo(3); ref.current!.seekBy(1); });
  expect(change.mock.calls).toEqual([[true], [false], [3], [1]]);
  view.rerender(<ThemeProvider><AudioPlayer ref={ref} source={source} /></ThemeProvider>);
  ready();
  act(() => ref.current!.play());
  expect(engine().status.playing).toBe(true);
  act(() => ref.current!.seekTo(5));
  act(() => ref.current!.seekBy(3));
  act(() => ref.current!.pause());
  expect(engine().status.playing).toBe(false);
  expect(engine().seeks).toEqual([5, 8]);
});

test("arrows and endpoints operate on buttons and sliders retain their own steps", () => {
  const time = mock(), volume = mock();
  render(<ThemeProvider><AudioPlayer duration={12} currentTime={5} volume={0.5} onCurrentTimeChange={time} onVolumeChange={volume} /></ThemeProvider>);
  const play = button("Play audio");
  for (const key of ["ArrowRight", "ArrowLeft", "Home", "End", "ArrowUp", "ArrowDown"])
    expect(fireEvent.keyDown(play, { key })).toBe(false);
  fireEvent.keyDown(slider(), { key: "ArrowRight" });
  expect(time.mock.calls).toEqual([[10], [0], [0], [12], [6]]);
  expect(volume.mock.calls).toEqual([[0.55], [0.45]]);
});

test("the volume slider is hidden on a coarse pointer", () => {
  const match = window.matchMedia.bind(window);
  const pointer = spyOn(window, "matchMedia").mockImplementation(query => query === "(pointer: coarse)"
    ? { ...match(query), matches: true, addEventListener() {}, removeEventListener() {} } as MediaQueryList : match(query));
  try {
    render(<ThemeProvider><AudioPlayer duration={12} showMute showVolume /></ThemeProvider>);
    expect(screen.queryByRole("slider", { name: "Volume audio" })).toBeNull();
    expect(button("Mute audio")).toBeTruthy();
  } finally {
    pointer.mockRestore();
  }
});

test("a looping clip signals completion when the native clock wraps, and an explicit backward seek stays a seek", () => {
  const ended = mock(), ref = createRef<AudioPlayerHandle>();
  render(<ThemeProvider><AudioPlayer source={source} loop onEnd={ended} ref={ref} /></ThemeProvider>);
  ready();
  act(() => engine().emit({ playing: true, currentTime: 11.9 }));
  act(() => engine().emit({ currentTime: 0.1 }));
  expect(ended).toHaveBeenCalledTimes(1);
  act(() => ref.current!.seekTo(9));
  act(() => ref.current!.seekTo(2));
  expect(ended).toHaveBeenCalledTimes(1);
});
