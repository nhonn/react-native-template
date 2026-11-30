import type { View } from "@tamagui/tailwind";
import type { ComponentProps, ReactNode } from "react";

import type { SafeAreaEdge } from "./safe-screen";

/** Style accepted by the `@tamagui/tailwind` `View` that hosts layout content. */
type ContentStyle = ComponentProps<typeof View>["style"];

export interface BareLayoutProps {
  children?: ReactNode;
  contentContainerStyle?: ContentStyle;
  safeAreaEdges?: readonly SafeAreaEdge[];
}

export interface BaseLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  safeAreaEdges?: readonly SafeAreaEdge[];
  onBack?: () => void;
  callToAction?: ReactNode;
  contentContainerStyle?: ContentStyle;
}

export interface ModalLayoutProps {
  title?: string;
  children: ReactNode;
}
