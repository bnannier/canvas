import { Attachment, AttachmentGroup, Card, Column, Container, Dialog, Typography } from "@nannier/canvas";

const files = ["brief.pdf", "research-notes.md", "diagrams.svg", "test-results.csv", "samples.zip", "appendix.pdf"];
function Files({ label, short }: { label: string; short?: boolean }) {
  return <AttachmentGroup label={label}>{(short ? files.slice(0, 1) : files).map(name =>
    <Attachment key={name} name={name} description="Project attachment" onPress={() => {}} />)}</AttachmentGroup>;
}
export function FadeScrollerBody() {
  return <Container sm start><Column relaxed>
    <Typography h4>Page</Typography><Files label="Page files" />
    <Card padded title="Card"><Files label="Card files" /></Card>
    <Card sunken padded title="Sunken card"><Files label="Sunken files" /></Card>
    <Dialog title="Dialog files" trigger="Show dialog files"><Files label="Dialog files" /></Dialog>
    <Typography h4>Fits the viewport</Typography><Files label="Single file" short />
  </Column></Container>;
}
