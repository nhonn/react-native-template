import type { resources } from "./index";

// Types `t()` keys and namespaces from the English JSON, so a typo or a key
// missing from `locales/en` is a compile error.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: (typeof resources)["en"];
  }
}
