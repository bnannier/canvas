import { useState } from "react";
import { Button, Column, Container, GeneratedImage, Row } from "@nannier/canvas";

// A single opaque pixel keeps the load/reveal journey independent of network and file permissions.
const pixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC";
export function GeneratedImageBody() {
  const [face, setFace] = useState<"running" | "picture" | "error">("running");
  return <Column cozy>
    <Container xxs start>
      <GeneratedImage running={face === "running"} error={face === "error"} base64={pixel} alt="Solid blue swatch" testID="generated-swatch" />
    </Container>
    <Row wrap snug>
      <Button onPress={() => setFace("running")}>Generate</Button>
      <Button onPress={() => setFace("picture")}>Show image</Button>
      <Button onPress={() => setFace("error")}>Show error</Button>
    </Row>
  </Column>;
}
