import { PersonaBody } from "../../../../../smoke/src/testing/persona";
import { Page, PageHeader } from "../../../ui/page";

export default function PersonaFixture() {
  return (
    <Page>
      <PageHeader title="Persona checks" description="Compare five states, their transitions and the still poses." />
      <PersonaBody />
    </Page>
  );
}
