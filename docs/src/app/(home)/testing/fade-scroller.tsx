import { FadeScrollerBody } from "../../../../../smoke/src/testing/fade-scroller";
import { Page, PageHeader } from "../../../ui/page";

export default function FadeScrollerFixture() {
  return (
    <Page>
      <PageHeader title="Attachment scroll checks" description="Inspect file lists over page, card and dialog backgrounds." />
      <FadeScrollerBody />
    </Page>
  );
}
