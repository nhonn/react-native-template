import type { View } from "@tamagui/tailwind";
import type { ComponentProps, ReactNode } from "react";

/** Style accepted by the `@tamagui/tailwind` `View` that hosts layout content. */
type ContentStyle = ComponentProps<typeof View>["style"];

export interface BareLayoutProps {
  children?: ReactNode;
  contentContainerStyle?: ContentStyle;
  safeAreaEdges?: ("top" | "bottom" | "left" | "right")[];
}

export interface BaseLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  safeAreaEdges?: ("top" | "bottom" | "left" | "right")[];
  onBack?: () => void;
  callToAction?: ReactNode;
  contentContainerStyle?: ContentStyle;
}

export interface ModalLayoutProps {
  title?: string;
  children: ReactNode;
}
