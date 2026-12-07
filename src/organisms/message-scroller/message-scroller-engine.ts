import { AccessibilityInfo, Platform, type ScrollView, type View } from "react-native";
import { atTail, followsAfterScroll, TAIL_TOLERANCE } from "../../style/tail-follow.js";
import { devWarn } from "../../style/dev-warn.js";
import { alignedOffset, anchorTarget, AUTO_SCROLL_TIMEOUT_MS, diffOrder, edgesOf, PEEK, spacerFor, VISIBLE_SAMPLE_MS, type Row } from "./message-scroller.logic.js";
import type { MessageScrollerProps, MessageScrollerScrollOptions, MessageScrollerVisibility } from "./message-scroller.shared.js";

type Opening = "anchor" | "end" | "start";
type Measurement = { y: number; height: number };
type Timer = ReturnType<typeof setTimeout>;

export class MessageScrollerEngine {
  scroll: ScrollView | null = null;
  spacerNode: View | null = null;
  nodes = new Map<string, View>();
  private order: readonly Row[] = [];
  private readonly restoreOnWeb = Platform.OS === "web";
  private props: MessageScrollerProps = {};
  private live = new Map<string, string | undefined>();
  private viewport = 0;
  private content = 0;
  private offset = 0;
  private padding = 0;
  private reduced = false;
  private mode: "free" | "anchored" | "following" = "free";
  private opening: Opening | null = null;
  private permalink?: { id: string; options: MessageScrollerScrollOptions };
  private anchor?: string;
  private hold = false;
  private settling = false;
  private target = 0;
  private firstY?: number;
  private restore?: { id: string; y: number; offset: number };
  private revision = 0;
  private command = 0;
  private geometry = 0;
  private frame?: number;
  private auto?: number;
  private timeout?: Timer;
  private sample?: Timer;
  private sampleSequence = 0;
  private visible?: MessageScrollerVisibility;
  private spacer = 0;
  private edges = { start: false, end: false };
  private reach = true;
  private listeners = new Set<() => void>();
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getSpacer = () => this.spacer;
  getEnd = () => this.edges.end;
  private notify() { for (const fn of this.listeners) fn(); }
  private setSpacer(size: number) {
    if (Math.abs(this.spacer - size) < 0.1) return;
    this.spacer = size;
    this.notify();
  }
  configure(props: MessageScrollerProps, padding: number, reduced: boolean) {
    const startSampling = !!props.onVisibleChange && !this.props.onVisibleChange;
    if (!props.onVisibleChange) this.visible = undefined;
    this.props = props;
    this.padding = padding;
    this.reduced = reduced;
    if (startSampling) this.request();
    if (!props.follows && this.mode === "following") this.mode = "free";
  }
  commit(next: readonly Row[], opening: Opening) {
    const previous = this.order;
    const diff = diffOrder(previous, next);
    this.order = next;
    ++this.revision;
    if (diff.replaced) {
      this.clearAuto();
      this.mode = "free";
      this.anchor = undefined;
      this.restore = undefined;
      this.setSpacer(0);
      this.firstY = undefined;
      this.opening = next.length ? opening : null;
      this.reach = true;
      this.live.clear();
      if (!next.length) {
        this.visible = undefined;
        if (this.edges.start || this.edges.end) {
          this.edges = { start: false, end: false };
          this.notify();
          this.props.onScrollableChange?.(this.edges);
        }
      }
    } else {
      if (this.anchor && !next.some(row => row.id === this.anchor)) {
        this.anchor = undefined;
        this.mode = "free";
        this.setSpacer(0);
      }
      if (diff.prepended) this.reach = true;
      if (diff.prepended && this.restoreOnWeb && previous[0] && next[diff.prepended]?.id === previous[0].id) {
        this.restore ??= { id: previous[0].id, y: this.firstY ?? this.padding, offset: this.offset };
      }
      for (const row of diff.appended) this.live.set(row.id, undefined);
      if (diff.anchor) {
        this.clearAuto();
        this.opening = null;
        this.anchor = diff.anchor;
        this.mode = "anchored";
        this.hold = this.settling = true;
      }
    }
    const ids = new Set(next.map(row => row.id));
    for (const id of this.live.keys()) if (!ids.has(id)) this.live.delete(id);
    for (const id of this.nodes.keys()) devWarn(!ids.has(id), "[canvas] <MessageScroller />: pass each item directly or in a fragment.");
    for (const row of next) {
      if (this.live.has(row.id) && row.announcement && row.announcement !== this.live.get(row.id)) {
        this.live.set(row.id, row.announcement);
        AccessibilityInfo.announceForAccessibility(row.announcement);
      }
    }
    this.request();
  }
  private measure(node: View | undefined | null): Promise<Measurement | undefined> {
    const inner = (this.scroll as unknown as { getInnerViewRef?(): View } | null)?.getInnerViewRef?.();
    if (!inner || !node?.measureLayout) return Promise.resolve(undefined);
    return new Promise(resolve => node.measureLayout(inner, (_x, y, _w, height) => resolve({ y, height }), () => resolve(undefined)));
  }
  private request() {
    if (this.frame != null) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = undefined;
      void this.layout();
    });
  }
  private async layout() {
    if (this.viewport <= 0 || this.content <= 0 || !this.order.length) return;
    const seq = ++this.geometry;
    const rev = this.revision;
    const current = () => seq === this.geometry && rev === this.revision;
    if (this.restore) {
      const restore = this.restore;
      const row = await this.measure(this.nodes.get(restore.id));
      if (!current()) return;
      if (row) {
        // The row already reflects this commit. The asynchronous content-size
        // event may still describe the shorter transcript, so let the host
        // clamp the measured offset against its actual scroll extent.
        this.clearAuto();
        this.offset = Math.max(0, restore.offset + row.y - restore.y);
        this.scroll?.scrollTo({ y: this.offset, animated: false });
      }
      this.restore = undefined;
    }
    const first = this.order[0]!;
    if (this.restoreOnWeb) {
      void this.measure(this.nodes.get(first.id)).then(row => {
        if (row && current()) this.firstY = row.y;
      });
    }
    if (this.opening && this.permalink) {
      const { id, options } = this.permalink;
      this.permalink = undefined;
      if (this.order.some(row => row.id === id)) {
        this.opening = null;
        this.scrollToMessage(id, options);
        return;
      }
      devWarn(true, "[canvas] <MessageScroller />: the opening rows do not include the requested message.");
    }
    const opening = this.opening;
    const anchor = opening === "anchor" ? this.order.filter(row => row.anchor).pop()?.id : this.anchor;
    if (anchor) {
      const [row, end] = await Promise.all([this.measure(this.nodes.get(anchor)), this.measure(this.spacerNode)]);
      if (!current() || !row || !end) return;
      this.target = anchorTarget(row.y);
      const size = spacerFor(this.target, this.viewport, end.y, this.padding);
      if (opening) {
        this.opening = size > 0 ? "end" : null;
        if (!size) this.move(this.target, false);
      } else {
        this.setSpacer(size);
        // Wait for the spacer's own layout before asking the host to reach the target.
        if (this.hold && this.auto == null && this.content + 1 >= this.target + this.viewport) {
          if (this.settling || Math.abs(this.offset - this.target) > 1) this.move(this.target, this.settling);
          this.settling = false;
        }
        if (!size) {
          this.anchor = undefined;
          this.mode = this.hold && this.props.follows ? "following" : "free";
        }
      }
    } else if (opening === "anchor") this.opening = "end";
    if (this.opening === "end" || (this.mode === "following" && this.auto == null)) {
      this.scroll?.scrollToEnd({ animated: false });
      // Later follow moves use the offset reported by the host. Predicting it
      // while a streamed row grows would make its old offset look like a drag.
      if (this.opening) this.offset = Math.max(0, this.content - this.viewport);
      this.mode = this.props.follows ? "following" : "free";
    }
    this.opening = null;
    this.publish();
  }
  size(viewport: number | undefined, content: number | undefined) {
    this.viewport = viewport ?? this.viewport;
    this.content = content ?? this.content;
    ++this.geometry;
    if (!this.opening && !this.restore && this.mode === "free" && this.props.follows && this.viewport && this.content &&
      atTail(this.offset, this.viewport, this.content, TAIL_TOLERANCE)) this.mode = "following";
    this.request();
  }
  onScroll(offset: number, viewport: number, content: number) {
    const resized = this.viewport !== viewport || this.content !== content;
    const prior = this.mode;
    if (!this.opening && this.auto == null && this.mode !== "anchored" && this.props.follows) {
      this.mode = followsAfterScroll(prior === "following", this.offset, offset, viewport, content, TAIL_TOLERANCE) ? "following" : "free";
    }
    this.offset = offset;
    this.viewport = viewport;
    this.content = content;
    if (this.auto != null && Math.abs(offset - this.auto) <= 1) this.clearAuto();
    if (resized || (prior !== this.mode && this.mode === "following")) this.request();
    this.publish();
  }
  private publish() {
    if (this.opening || this.restore || !this.viewport || !this.content || !this.order.length) return;
    const next = edgesOf(this.offset, this.viewport, this.content, this.mode === "following");
    const arrived = !next.start && (this.edges.start || this.reach);
    this.reach = false;
    if (next.start !== this.edges.start || next.end !== this.edges.end) {
      this.edges = next;
      this.notify();
      this.props.onScrollableChange?.(next);
    }
    if (arrived) this.props.onReachStart?.();
    if (this.props.onVisibleChange && !this.sample) {
      this.sample = setTimeout(() => {
        this.sample = undefined;
        void this.sampleVisible();
      }, VISIBLE_SAMPLE_MS);
    }
  }
  private async sampleVisible() {
    const seq = ++this.sampleSequence;
    const rev = this.revision, offset = this.offset, bottom = offset + this.viewport;
    const callback = this.props.onVisibleChange;
    if (!callback) return;
    const order = this.order;
    let lo = 0, hi = order.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const box = await this.measure(this.nodes.get(order[mid]!.id));
      if (!box || rev !== this.revision) return;
      if (box.y + box.height <= offset) lo = mid + 1;
      else hi = mid;
    }
    const ids: string[] = [];
    let anchorIndex = lo - 1;
    for (let i = lo; i < order.length; ++i) {
      const row = order[i]!;
      const box = await this.measure(this.nodes.get(row.id));
      if (!box || rev !== this.revision) return;
      if (box.y >= bottom) break;
      ids.push(row.id);
      if (box.y <= offset + PEEK + 1) anchorIndex = i;
    }
    while (anchorIndex >= 0 && !order[anchorIndex]!.anchor) anchorIndex--;
    const anchorId = order[anchorIndex]?.id ?? null;
    if (seq !== this.sampleSequence || rev !== this.revision || offset !== this.offset || !this.props.onVisibleChange) return;
    if (anchorId === this.visible?.anchorId && ids.length === this.visible.ids.length && ids.every((id, i) => id === this.visible!.ids[i])) return;
    this.visible = { ids, anchorId };
    this.props.onVisibleChange(this.visible);
  }
  private move(y: number, animated: boolean) {
    const target = Math.max(0, Math.min(y, this.content - this.viewport));
    this.clearAuto();
    const glide = animated && !this.reduced && Math.abs(target - this.offset) > 1;
    if (glide) {
      this.auto = target;
      this.timeout = setTimeout(this.clearAuto, AUTO_SCROLL_TIMEOUT_MS);
    } else this.offset = target;
    this.scroll?.scrollTo({ y: target, animated: glide });
  }
  clearAuto = () => {
    clearTimeout(this.timeout);
    this.auto = undefined;
  };
  reader = () => {
    ++this.command;
    this.clearAuto();
    this.hold = false;
  };
  scrollToEnd = (options: MessageScrollerScrollOptions = {}) => {
    if (!this.order.length) return false;
    ++this.command;
    this.opening = null;
    if (this.mode === "anchored") this.hold = true;
    else this.mode = this.props.follows ? "following" : "free";
    this.move(this.anchor ? this.target : this.content - this.viewport, !!options.animated);
    this.publish();
    return true;
  };
  scrollToStart = (options: MessageScrollerScrollOptions = {}) => {
    if (!this.order.length) return false;
    this.release();
    this.move(0, !!options.animated);
    this.publish();
    return true;
  };
  private release() {
    this.reader();
    this.opening = null;
    if (!this.anchor) this.mode = "free";
  }
  scrollToMessage = (id: string, options: MessageScrollerScrollOptions = {}) => {
    if (!this.order.length) { this.permalink = { id, options }; return true; }
    if (!this.order.some(row => row.id === id)) return false;
    this.release();
    const command = this.command;
    const node = this.nodes.get(id);
    void this.measure(node).then(box => {
      if (!box || this.command !== command || this.nodes.get(id) !== node) return;
      this.move(alignedOffset(box.y, box.height, this.offset, this.viewport, this.padding, options), !!options.animated);
      this.publish();
    });
    return true;
  };
  dispose() {
    ++this.revision;
    ++this.command;
    if (this.frame != null) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    clearTimeout(this.sample);
    this.sample = undefined;
    this.clearAuto();
  }
}
