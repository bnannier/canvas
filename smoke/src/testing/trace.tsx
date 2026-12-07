import { Profiler, useRef, useState } from "react";
import { Button, Card, Column, Container, Input, Row, ThemeProvider, Trace, TraceLine, Typography, useReducedMotion } from "@nannier/canvas";

function CommitReadout({ read }: { read: () => number }) {
  const [sample, setSample] = useState<number>();
  return (
    <Row snug alignCenter wrap>
      <Button outline small testID="trace-sample-commits" onPress={() => setSample(read())}>Sample commits</Button>
      <Typography testID="trace-commits">{`Trace commits in this development session: ${sample ?? "sample to read"}`}</Typography>
    </Row>
  );
}

function MotionReadout() {
  const reduced = useReducedMotion();
  return <Typography testID="trace-reduced-motion">Reduce Motion: {reduced ? "on" : "off"}</Typography>;
}

export function TraceBody() {
  const [running, setRunning] = useState(true);
  const [longTitle, setLongTitle] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [dark, setDark] = useState(true);
  const [glass, setGlass] = useState(false);
  const [choices, setChoices] = useState(0);
  const commits = useRef(0);

  const buildTitle = running
    ? longTitle ? "Running pnpm build for the full application and the documentation site" : "Running pnpm build"
    : "Ran pnpm build";

  return (
    <ThemeProvider dark={dark} light={!dark} glass={glass} solid={!glass}>
      <Column relaxed>
        <Row snug wrap>
          <Button outline testID="trace-toggle-running" onPress={() => setRunning(!running)}>{running ? "Finish run" : "Start run"}</Button>
          <Button outline testID="trace-change-title" disabled={!running} onPress={() => setLongTitle(!longTitle)}>Change running title</Button>
          <Button outline testID="trace-toggle-width" onPress={() => setNarrow(!narrow)}>{narrow ? "Widen trace" : "Narrow trace"}</Button>
          <Button outline testID="trace-toggle-scheme" onPress={() => setDark(!dark)}>{dark ? "Use light scheme" : "Use dark scheme"}</Button>
          <Button outline testID="trace-toggle-material" onPress={() => setGlass(!glass)}>{glass ? "Use solid" : "Use glass"}</Button>
        </Row>
        <MotionReadout />
        <Typography testID="trace-choices">Reader toggles: {choices}</Typography>
        <CommitReadout read={() => commits.current} />
        <Container xxs={narrow} start>
          <Card>
            <Profiler id="trace-fixture" onRender={() => { commits.current++; }}>
              <Trace label="Build steps" testID="trace-fixture">
                <TraceLine icon="search" title="Searched the codebase" detail="12 results" />
                <TraceLine icon="terminal" title={buildTitle} detail="2.1s" live running={running}
                  onOpenChange={() => setChoices((count) => count + 1)} testID="trace-live-line">
                  <Trace label="Build output" testID="trace-nested">
                    <TraceLine icon="fileText" title="Edited button.tsx" detail="+48 -12" />
                    <TraceLine icon="fileText" title="Review build output" testID="trace-nested-line">
                      <Input accessibilityLabel="Build note" placeholder="Add a build note" testID="trace-build-note" />
                    </TraceLine>
                  </Trace>
                </TraceLine>
                <TraceLine icon="terminal" title={running ? "Running tests" : "Ran tests"} running={running} testID="trace-running-short" />
                <TraceLine icon="terminal" title={running ? "Running pnpm typecheck in the documentation workspace" : "Checked the documentation workspace"}
                  detail="128 files" running={running} testID="trace-running-long" />
                <TraceLine icon="terminal" title="Failed to run pnpm lint" detail="1 error" error />
                <TraceLine icon="terminal" title="Waiting to package the build" pending />
              </Trace>
            </Profiler>
          </Card>
        </Container>
      </Column>
    </ThemeProvider>
  );
}
