import { useState } from "react";
import { Button, Card, Column, Persona, Row, ThemeProvider, Typography, useReducedMotion } from "@nannier/canvas";

const states = ["idle", "listening", "thinking", "speaking", "asleep"] as const;
const palettes = ["violet", "cyan", "mint", "rose", "amber"] as const;
function propsFor(state: (typeof states)[number]) {
  return {
    listening: state === "listening",
    thinking: state === "thinking",
    speaking: state === "speaking",
    asleep: state === "asleep",
  };
}

export function PersonaBody() {
  const [index, setIndex] = useState(0);
  const [palette, setPalette] = useState(0);
  const [dark, setDark] = useState(true);
  const [glass, setGlass] = useState(false);
  const reduced = useReducedMotion();
  const state = states[index]!;
  const accent = palettes[palette]!;
  return (
    <ThemeProvider
      dark={dark}
      light={!dark}
      mint={accent === "mint"}
      cyan={accent === "cyan"}
      rose={accent === "rose"}
      amber={accent === "amber"}
      glass={glass}
      solid={!glass}
    >
      <Card padded>
        <Column relaxed>
          <Typography>Reduced Motion {reduced ? "on" : "off"}</Typography>
          <Row wrap snug>
            <Button outline small onPress={() => setDark(!dark)}>
              {dark ? "Light scheme" : "Dark scheme"}
            </Button>
            <Button outline small onPress={() => setGlass(!glass)}>
              {glass ? "Solid surface" : "Glass surface"}
            </Button>
            <Button outline small onPress={() => setPalette((palette + 1) % palettes.length)}>
              Palette · {accent}
            </Button>
          </Row>
          <Persona large stacked {...propsFor(state)} testID="persona-current">
            {state}
          </Persona>
          <Row wrap snug>
            <Button small onPress={() => setIndex((index + 1) % states.length)}>
              Next state
            </Button>
            {states.map((s, i) => (
              <Button outline small key={s} onPress={() => setIndex(i)}>
                {s}
              </Button>
            ))}
          </Row>
          {states.map((s) => (
            <Row alignCenter wrap snug key={s}>
              <Persona small {...propsFor(s)} />
              <Persona {...propsFor(s)} />
              <Persona large {...propsFor(s)}>
                {s}
              </Persona>
            </Row>
          ))}
          <Row wrap snug>
            {Array.from({ length: 12 }, (_, i) => (
              <Persona small key={i} {...propsFor(state)} />
            ))}
          </Row>
        </Column>
      </Card>
    </ThemeProvider>
  );
}
