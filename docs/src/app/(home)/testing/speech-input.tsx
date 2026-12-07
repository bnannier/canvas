import { SpeechInputBody } from "../../../../../smoke/src/testing/speech-input";
import { Page, PageHeader } from "../../../ui/page";

export default function SpeechInputFixture() {
  return (
    <Page>
      <PageHeader title="SpeechInput checks" description="Compare listening rings, sizes and the composer tool." />
      <SpeechInputBody />
    </Page>
  );
}
