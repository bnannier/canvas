import { useState } from "react";
import { Button, Card, ChatComposer, Column, Row, SpeechInput, ThemeProvider, Typography, useReducedMotion } from "@nannier/canvas";

const palettes = ["violet", "cyan", "mint", "rose", "amber"] as const;

export function SpeechInputBody() {
  const [dark, setDark] = useState(true);
  const [glass, setGlass] = useState(false);
  const [palette, setPalette] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [draft, setDraft] = useState("");
  const reduced = useReducedMotion();
  const accent = palettes[palette]!;
  return (
    <ThemeProvider light={!dark} dark={dark} glass={glass} solid={!glass} {...{ [accent]: true }}>
      <Card padded><Column relaxed>
        <Typography>Reduce Motion {reduced ? "on" : "off"}</Typography>
        <Row cozy wrap>
          <Button small outline onPress={() => setDark(!dark)}>{dark ? "Light scheme" : "Dark scheme"}</Button>
          <Button small outline onPress={() => setGlass(!glass)}>{glass ? "Solid surface" : "Glass surface"}</Button>
          <Button small outline onPress={() => setPalette((palette + 1) % palettes.length)}>Palette · {accent}</Button>
        </Row>
        <Typography>Listening sizes</Typography>
        <Row relaxed alignCenter wrap>
          <SpeechInput defaultListening small testID="speech-small" />
          <SpeechInput defaultListening testID="speech-default" />
          <SpeechInput defaultListening large testID="speech-large" />
        </Row>
        <Typography>Idle intents</Typography>
        <Row relaxed alignCenter wrap><SpeechInput /><SpeechInput secondary /><SpeechInput outline /><SpeechInput ghost /></Row>
        <ChatComposer value={draft} onChangeText={setDraft} onSend={() => setDraft("")}
          tools={<SpeechInput defaultListening ghost processing={processing} onStop={() => setProcessing(true)} testID="speech-composer" />} />
        {processing && <Button small secondary onPress={() => setProcessing(false)}>Finish transcription</Button>}
      </Column></Card>
    </ThemeProvider>
  );
}
