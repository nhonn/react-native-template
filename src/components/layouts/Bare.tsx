import { View } from "@tamagui/tailwind";
import type { FC } from "react";

import { DEFAULT_SAFE_AREA_EDGES, SafeScreen } from "./safe-screen";
import type { BareLayoutProps } from "./types";

export const BareLayout: FC<BareLayoutProps> = ({ children, contentContainerStyle, safeAreaEdges = DEFAULT_SAFE_AREA_EDGES }) => {
  return (
    <SafeScreen edges={safeAreaEdges}>
      <View className="flex-1 bg-background-primary px-4 py-2" style={contentContainerStyle}>
        {children}
      </View>
    </SafeScreen>
  );
};

BareLayout.displayName = "BareLayout";
