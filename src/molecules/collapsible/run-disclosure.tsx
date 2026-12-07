import { platformShape } from "../../style/platform-shape.js";
import { createCollapsible } from "./collapsible.shared.js";
import { webSkin } from "./collapsible.styles.js";

// SandboxRun's measured 44 px header and flush body. The platform entries keep
// their own disclosure, including the native touch feedback and shape.
export const RunDisclosure = createCollapsible({
  ...webSkin,
  cardContainer: tokens => ({ ...webSkin.cardContainer(tokens), borderRadius: platformShape.web.sandboxRun }),
  cardHeaderInset: { paddingHorizontal: 12, paddingVertical: 12 },
  cardContentInset: { paddingHorizontal: 0, paddingBottom: 0 },
});
