import { ChatMotionBody } from "../../../../../smoke/src/testing/chat-motion";
import { Page, PageHeader } from "../../../ui/page";

export default function ChatMotionFixture() {
  return (
    <Page>
      <PageHeader title="Chat motion" description="Inspect appended turns, streaming replies and typing motion." />
      <ChatMotionBody />
    </Page>
  );
}
