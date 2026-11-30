import type { Dayjs } from "dayjs";

import type { resources } from "@/i18n";

export type ValidDateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY/MM/DD";

// Date input types that our utilities can accept
export type DateInput = Date | number | string | Dayjs;

// Locale codes supported by the application
export type SupportedLocale = "en";

// Keys of the `date` namespace, prefixed the way date utilities pass them to `t()`
export type DateTranslationKey = `date:${keyof (typeof resources)["en"]["date"]}`;

// Translation function type for date utilities
export type TranslationFunction = (key: DateTranslationKey) => string;

// Date formatter function type
export type DateFormatterFunction = (date: DateInput, lang?: string) => string;
