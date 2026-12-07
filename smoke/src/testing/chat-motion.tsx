import { Profiler, useRef, useState } from "react";
import { Button, ChatThread, Column, Row, Typography, type ChatMessageData } from "@nannier/canvas";

function CommitReadout({ read }: { read: () => number }) {
  const [sample, setSample] = useState<number>();
  return <Row snug alignCenter>
    <Button onPress={() => setSample(read())}>Sample commits</Button>
    <Typography>Thread commits at last sample: {sample ?? "—"}</Typography>
  </Row>;
}

export function ChatMotionBody() {
  const next = useRef(0);
  const commits = useRef(0);
  const [messages, setMessages] = useState<ChatMessageData[]>([
    { id: "question", role: "user", content: "Review the release notes.", attachments: [{ id: "file", name: "Changes.md" }] },
    { id: "answer", role: "assistant", content: "Reading the draft.", streaming: true },
  ]);
  function change(where: "append" | "prepend" | "replace") {
    const id = ++next.current;
    const row: ChatMessageData = { id, role: "user", content: `Revision ${id}`, attachments: [{ id: "draft", name: "Draft.md" }], actions: [{ id: "accept", label: "Accept" }] };
    setMessages(history => where === "replace" ? [row] : where === "prepend" ? [row, ...history] : [...history, row]);
  }
  return <Column relaxed>
    <Row snug wrap>
      <Button onPress={() => change("append")}>Append</Button>
      <Button onPress={() => change("prepend")}>Prepend</Button>
      <Button onPress={() => change("replace")}>Replace</Button>
    </Row>
    <CommitReadout read={() => commits.current} />
    <Profiler id="chat-motion" onRender={() => { commits.current++; }}>
      <ChatThread messages={messages} onAction={() => {}} style={{ height: 360 }} />
    </Profiler>
  </Column>;
}
