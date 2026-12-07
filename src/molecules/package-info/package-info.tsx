import { Card } from "../card/card.js";
import { createPackageInfo } from "./package-info.shared.js";
import { webSkin } from "./package-info.styles.js";

/** A card for one dependency change, its versions and its dependencies. */
export const PackageInfo = createPackageInfo(webSkin, { Card });
export type { PackageInfoProps, PackageInfoItem } from "./package-info.shared.js";
