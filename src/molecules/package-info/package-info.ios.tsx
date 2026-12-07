import { Card } from "../card/card.ios.js";
import { createPackageInfo } from "./package-info.shared.js";
import { iosSkin } from "./package-info.styles.js";

// Inject the literal platform Card so the web documentation can also render its native material.
export const PackageInfo = createPackageInfo(iosSkin, { Card });
export type { PackageInfoProps, PackageInfoItem } from "./package-info.shared.js";
