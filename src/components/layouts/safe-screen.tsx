import { SafeAreaView } from "react-native-safe-area-context";

import { styledNative } from "@/components/common/styled-native";

export const SafeScreen = styledNative(SafeAreaView, "flex-1 bg-background-primary");

export type SafeAreaEdge = "top" | "bottom" | "left" | "right";

/** Stable default so layouts don't pass a new array to SafeAreaView each render. */
export const DEFAULT_SAFE_AREA_EDGES: readonly SafeAreaEdge[] = ["top"];
