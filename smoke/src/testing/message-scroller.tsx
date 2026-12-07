import { useEffect, useRef, useState } from "react";
import { Button, Column, MessageScroller, MessageScrollerItem, Row, Typography, type MessageScrollerHandle, type MessageScrollerVisibility } from "@nannier/canvas";

type RowData = { id: string; text: string; anchor?: boolean };
const initial: RowData[] = Array.from({ length: 16 }, (_, index) => ({ id: "history-" + index, text: "Review update " + (index + 1) }));

export function MessageScrollerBody() {
  const handle = useRef<MessageScrollerHandle>(null);
  const [rows, setRows] = useState(initial);
  const [stream, setStream] = useState<string | null>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const [visible, setVisible] = useState<MessageScrollerVisibility>({ ids: [], anchorId: null });
  const counter = useRef(0);
  useEffect(() => {
    if (!stream) return;
    let line = 0;
    const timer = setInterval(() => {
      const text = "\nVerified revision " + ++line;
      setRows(previous => previous.map(row => row.id === stream ? { ...row, text: row.text + text } : row));
      if (line === 24) setStream(null);
    }, 170);
    return () => clearInterval(timer);
  }, [stream]);
  function append() {
    const turn = ++counter.current;
    const answer = "answer-" + turn;
    setRows(previous => [...previous, { id: "question-" + turn, text: "What changed in revision " + turn + "?", anchor: true }, { id: answer, text: "Reviewing the changes." }]);
    setStream(answer);
  }
  function prepend() {
    const batch = ++counter.current;
    setRows(previous => [...Array.from({ length: 10 }, (_, i) => ({ id: "before-" + batch + "-" + i, text: "Earlier review " + batch + "." + i })), ...previous]);
  }
  return (
    <Column snug>
      <MessageScroller ref={handle} follows showJump streaming={!!stream} onScrollableChange={setEdges} onVisibleChange={setVisible} style={{ height: 280 }} testID="message-scroller-check">
        {rows.map(row => <MessageScrollerItem key={row.id} id={row.id} anchor={row.anchor} testID={row.id}><Typography medium={row.anchor}>{row.text}</Typography></MessageScrollerItem>)}
      </MessageScroller>
      <Row wrap snug>
        <Button onPress={append}>Append anchored turn</Button>
        <Button onPress={prepend}>Prepend ten rows</Button>
        <Button onPress={() => handle.current?.scrollToStart()}>Oldest</Button>
        <Button onPress={() => handle.current?.scrollToMessage("history-8", { center: true })}>Center update 9</Button>
        <Button onPress={() => handle.current?.scrollToEnd()}>Newest</Button>
      </Row>
      <Typography>Above: {String(edges.start)} · Below: {String(edges.end)}</Typography>
      <Typography>Anchor: {visible.anchorId ?? "none"} · Visible: {visible.ids.join(", ")}</Typography>
    </Column>
  );
}
