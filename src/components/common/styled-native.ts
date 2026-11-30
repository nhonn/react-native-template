import { styled, type TailwindComponent } from "@tamagui/tailwind";
import type { ComponentType } from "react";

/**
 * `styled()` from `@tamagui/tailwind` for a third-party React Native component.
 * Its typings only accept Tamagui components, but at runtime Tamagui wraps any
 * component and resolves the class string into the `style` it receives.
 */
export function styledNative<Props extends object>(component: ComponentType<Props>, className: string) {
  return styled(component as unknown as TailwindComponent<unknown, Props>, className);
}
