import { Platform } from "react-native";

export const announcesDirectly = Platform.select({ ios: true, default: false });
