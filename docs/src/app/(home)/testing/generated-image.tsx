import { GeneratedImageBody } from "../../../../../smoke/src/testing/generated-image";
import { Page, PageHeader } from "../../../ui/page";

export default function GeneratedImageFixture() {
  return (
    <Page>
      <PageHeader title="GeneratedImage checks" description="Inspect the placeholder, loaded picture and error in one frame." />
      <GeneratedImageBody />
    </Page>
  );
}
