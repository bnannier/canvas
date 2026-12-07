import { MessageScrollerBody } from "../../../../../smoke/src/testing/message-scroller";
import { Page, PageHeader } from "../../../ui/page";

export default function MessageScrollerFixture() {
  return (
    <Page>
      <PageHeader title="MessageScroller checks" description="Start a turn, follow its reply and load earlier rows while reading." />
      <MessageScrollerBody />
    </Page>
  );
}
