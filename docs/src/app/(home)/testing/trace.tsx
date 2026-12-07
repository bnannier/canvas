import { TraceBody } from "../../../../../smoke/src/testing/trace";
import { Page, PageHeader } from "../../../ui/page";

export default function TraceFixture() {
  return (
    <Page>
      <PageHeader title="Trace checks" description="Compare running titles, follow a live disclosure and sample React commits." />
      <TraceBody />
    </Page>
  );
}
