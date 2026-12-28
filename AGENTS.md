# Agent instructions

This is an Expo (SDK 58) + Expo Router template. App code lives under `src/` (screen bodies, components, stores, theme) with thin route wrappers and layouts under `app/`. The TypeScript path alias `@/*` maps to `./src/*`. Package manager is **bun** (`bun.lock`). Do not invent a second folder convention or migrate the tree to a generic Expo skeleton.

## Stack (do not swap without being asked)

| UI | `@expo/ui` universal. Import from `@expo/ui`. Every `@expo/ui` tree sits in `Host`. |
| Styling | `@expo/ui` `style` / `textStyle` on native trees. RN views: Tamagui Tailwind authoring (`@tamagui/tailwind` `View`/`Text`/`styled` + `className`), tokens in `tamagui.config.ts`. Never `StyleSheet`, Uniwind, or NativeWind. |
| Icons | `@expo/ui` `Icon`. Never Phosphor. |
| Navigation | Expo Router file-based routing (`app/` layouts and route wrappers) |
| Screen bodies | `src/screens/*`, imported by route wrappers |
| State | Legend State (`@legendapp/state`) + MMKV persist |
| Database | Drizzle ORM on `react-native-nitro-sqlite` (`react-native-nitro-sqlite-drizzle` driver), in `src/data/` |
| Graphics | `react-native-skia` (unscoped Skia 3) with Reanimated; theme colors from `useTheme()` |
| Lists | `@/components/common/legend-list` (`@legendapp/list`) |
| i18n | i18next + `react-i18next`, JSON namespaces under `src/i18n/locales` |
| Errors | Sentry (`@/utils/sentry`) + local `ErrorBoundary` |
| Subscriptions | RevenueCat (`@/utils/revenuecat`) |
| Lint / format | `bun lint` + `bun fmt`, configured in `bunfig.toml` (Bun >= 1.5); a git pre-commit hook runs locale check + typecheck |

Do not add Zustand, Recoil, Redux, a form library without being asked, or a second UI kit. Do not add a UI provider beyond `TamaguiProvider` in `MainProvider`.

### Package manager: bun

[bun](https://bun.sh) owns this project. `bun.lock` is the lockfile; use bun's CLI for every install, script, and binary:

| Task | Command |
| Install | `bun install` (`bun install --frozen-lockfile` in CI) |
| Add / remove a dependency | `bun add <pkg>` / `bun remove <pkg>` |
| Run a `package.json` script | `bun run <script>` |
| Run a local binary | `bunx <bin>` (replaces `npx` / `pnpm exec`) |

- Never change the tree with `npm install`, `pnpm add`, or `expo install` — they write `package-lock.json` / `pnpm-lock.yaml` and drift from `bun.lock`.
- Dependency lifecycle scripts are deny-by-default. The approved set is the `trustedDependencies` array in `package.json`; approve new ones with `bun pm trust <pkg>`, or add them to that array.
- Root `prepare` points `core.hooksPath` at `.githooks/`, so a plain `bun install` wires the git hooks.
- Do not add a `lint` or `fmt` script to `package.json`: they shadow the built-in `bun lint` / `bun fmt`, and `"lint": "bun lint"` calls itself forever on Bun < 1.5.

---

## Folder structure

```
app/
├── _layout.tsx             # root providers, Sentry wrap, stack layout
├── (tabs)/
│   ├── _layout.tsx         # bottom tabs layout
│   ├── index.tsx           # route wrapper -> @/screens/tab-one
│   ├── tab-two.tsx         # route wrapper -> @/screens/tab-two
│   └── settings.tsx        # route wrapper -> @/screens/settings
├── stack-one.tsx           # route wrapper -> @/screens/stack-one
├── modal-one.tsx           # route wrapper -> @/screens/modal-one
└── +not-found.tsx          # route wrapper -> @/screens/not-found
src/
├── screens/                # screen UI rendered by routes
│   ├── tab-one/
│   ├── tab-two/
│   ├── settings/
│   ├── stack-one/
│   ├── modal-one/
│   └── not-found/
├── components/
│   ├── common/             # shared primitives (pressable, error-boundary, legend-list)
│   └── layouts/            # Layout.Base / Bare / Modal
├── data/                   # Drizzle schema, generated migrations/, database instance
├── hooks/                  # app-wide hooks (refresh control, live Drizzle useQuery)
├── i18n/                   # initializeI18n + locales/<lang>/<ns>.json
├── providers/              # MainProvider (TamaguiProvider + ErrorBoundary + theme tracking)
├── stores/                 # app observables (settings$)
├── theme/                  # tokens, hooks, theme store, light/dark schemes
├── types/                  # shared TS types
└── utils/                  # storage, logger, sentry, persist plugin, …
modules/                    # local Expo modules (native code + config plugin)
└── age-signal/             # JS API: src/utils/age-signal.ts
```

Config and native identity stay at the repo root: `app.json`, `app.config.ts`, `bunfig.toml`, `drizzle.config.ts`, `eas.json`, `package.json`, `patches/`. Generated `ios/` and `android/` are prebuild output.

### Placement rules

| Kind of file                         | Put it here                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| Route wrapper, layout                | `app/`                                                                        |
| Screen body (the UI a route renders) | `src/screens/<kebab-name>/`                                                   |
| UI reused by more than one screen    | `src/components/…`                                                            |
| Native control                       | Import from `@expo/ui` in the screen/layout. Do not add `src/components/ui/`. |
| UI used by only one screen           | Colocate under that screen folder                                             |
| App-wide hook                        | `src/hooks/`                                                                  |
| Theme token / theme hook             | `src/theme/` (not `src/hooks`)                                                |
| Cross-screen persisted state         | `src/stores/`                                                                 |
| Relational / queryable local data    | `src/data/schema.ts`, then `bun run db:generate` |
| Theme mode / colors                  | `src/theme/stores/`                                                           |
| String the user sees                 | `src/i18n/locales/<lang>/<ns>.json` + `t()`                                   |
| One-off helper                       | `src/utils/`                                                                  |
| Provider that must wrap the tree     | `src/providers/` — compose into `MainProvider`                                |

Layouts and routes live in `app/`; screen UI lives in `src/screens`. Read params with `useLocalSearchParams` in the screen or route wrapper. Keep layout, lists, and feature UI in `screens/`.

### File naming

- Files and folders: **kebab-case** (`error-boundary.tsx`, `tab-one/`).
- Hooks: `useX.ts` (camelCase after `use`).
- Stores: observable `foo$` in `src/stores/foo.ts`; hook export `useFooStore`.
- Platform splits (none exist in the template yet; use only when needed): `name.ios.tsx` / `name.android.tsx` / `name.web.tsx` plus a default `name.tsx`. Same public props on every variant.

Do not introduce `src/features/`, `src/lib/`, or put screen UI in `app/` or the repo root.

---

## Components and UI

### Expo UI (default)

- Import `Host`, `Button`, `Text`, `TextInput`, `Switch`, `Checkbox`, `Icon`, `BottomSheet`, `Picker`, `Slider`, `Column`, `Row`, `ScrollView` from `@expo/ui`.
- Wrap every `@expo/ui` subtree in `Host` from `@expo/ui` (never from `@expo/ui/swift-ui` or `@expo/ui/jetpack-compose`). `matchContents` for intrinsic-sized controls; `style={{ flex: 1 }}` when the host should fill. Pass `colorScheme={isDark ? "dark" : "light"}` from `useTheme()` so native UI follows the theme store.
- Example button:

```tsx
<Host matchContents colorScheme={isDark ? "dark" : "light"}>
  <Button label="Continue" onPress={() => {}} />
</Host>
```

- `BottomSheet` is a sibling of `Host`, not nested in it (`isPresented` + `onDismiss`):

```tsx
<>
  <Host matchContents>
    <Button label="Open" onPress={() => setOpen(true)} />
  </Host>
  <BottomSheet isPresented={open} onDismiss={() => setOpen(false)}>
    <Column spacing={12}>
      <Text>Sheet</Text>
    </Column>
  </BottomSheet>
</>
```

- Full-screen flows are root stack screens with `presentation: "modal"` in `app/_layout.tsx`. Sheets use universal `BottomSheet`, not Gorhom, not `@expo/ui/community/bottom-sheet`.
- Do not add `@gorhom/bottom-sheet`, `@react-native-community/datetimepicker`, `@react-native-community/slider`, `@react-native-picker/picker`, `@react-native-menu/menu`, `react-native-pager-view`, `@react-native-segmented-control/segmented-control`, `@react-native-masked-view/masked-view`. Universal `@expo/ui` first; `@expo/ui/community/<kebab-name>` only when migrating an existing community API.
- Universal first. Platform-specific `@expo/ui/swift-ui` / `jetpack-compose` only when universal lacks the control; isolate in `src/components/**/*.ios.tsx` / `*.android.tsx` (never under `app/`).
- `Button` uses `label` + `variant`: `"filled"` | `"outlined"` | `"text"`. `Switch`/`Checkbox` use `value` + `onValueChange`. Controlled `TextInput` uses `useNativeState`, not a string `value`.
- `@expo/ui` `List` is not for large datasets — keep `@/components/common/legend-list`.
- Do not wrap `@expo/ui` in a local kit. Do not add HeroUI/NativeBase/another kit. Do not add a UI provider beyond `TamaguiProvider`. `className` is only for `@tamagui/tailwind` components; no `tailwindcss`, Uniwind, or NativeWind.
- RN-only gaps (card/spinner/divider): `@tamagui/tailwind` `View` / RN `ActivityIndicator` (wrap with `styledNative`), or platform-specific `@expo/ui` when needed.
- Theme mode: `useTheme()` / `useThemeStore()`. After mode changes, `Host colorScheme` is the only native theming hook — do not call `Uniwind.setTheme`.

### Local components that stay local

| Import                                                                | Role                                                                                                                 |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `@/components/common/pressable`                                       | Custom press targets (gesture-handler). Prefer this over raw `Pressable`.                                            |
| `@/components/common/error-boundary`                                  | Already mounted in `MainProvider`.                                                                                   |
| `@/components/common/legend-list`                                     | List virtualization wrapper.                                                                                         |
| `@/components/layouts` (`Layout.Base`, `Layout.Bare`, `Layout.Modal`) | Screen chrome: back button, title, modal frame. Layouts import `SafeAreaView` from `react-native-safe-area-context`. |

New reusable UI: kebab-case file, one primary named export. When a component grows, use a folder + `index.tsx` and colocate private parts.

Icons: `@expo/ui` `Icon`. Never Phosphor.

### Styling

- RN trees: **Tamagui with Tailwind authoring**. Import `View` / `Text` from `@tamagui/tailwind` and style with `className` utilities. Third-party RN components (`SafeAreaView`, `GestureHandlerRootView`, `Animated.View`, Skia `Canvas`) are wrapped once at module level with `styledNative(Component, "classes")` from `@/components/common/styled-native` (a typed `styled()` from `@tamagui/tailwind`).
- Never `StyleSheet` (from `react-native` or anywhere), Uniwind, NativeWind, or `tailwindcss`. Never hand-pick hex values in a class — use token / theme classes. Runtime-computed values (safe-area `bottom`, a `contentContainerStyle` that cannot take `className`) are the only inline `style` on RN views; read tokens there with `getTokenValue("4", "space")` from `tamagui`. `@expo/ui` `style` / `textStyle` props on native trees stay inline as `@expo/ui`'s own API.
- Tokens and themes live in `tamagui.config.ts` at the repo root, derived from `src/theme/constants` and `src/theme/themes` (not re-typed): `space`/`size` = `Spacing` (`p-4` = 16), `radius` = `BorderRadius` (`rounded-lg` = 12; no `none` token — `rounded-none` is built in), `color` = flattened `Colors` (`bg-gray-50`, `text-primary-500`), and `light` / `dark` themes = flattened `ColorScheme` in kebab case (`bg-background-primary`, `bg-surface-elevated`, `text-text-secondary`, `border-border-secondary`, `bg-interactive-primary-hover`). Theme classes follow the active mode automatically.
- Conflicting classes resolve by position: write the winning class last.
- Fixed font sizes use arbitrary values (`text-[16px]`); `flex-1`, not `flex`, for `flex: 1`.
- Theme mode: `useTheme()` / `useThemeStore()` from `@/theme`. Do not call `Appearance` ad hoc in screens.
- The mode decision stays in `themePrefs$` (Legend State + MMKV). `MainProvider` reads `useThemeMode()` and feeds `TamaguiProvider defaultTheme` + `<Theme name={mode}>`. `Host colorScheme` remains the native-tree theming hook. Metro uses `withTamagui` (`metro.config.js`); `babel.config.js` needs no Tamagui plugin.

Example:

```tsx
import { View } from "@tamagui/tailwind";

export function MyScreen() {
  return <View className="flex-1 bg-background-primary p-4">{/* ... */}</View>;
}
```

### Layouts and navigation

- Tabs: `app/(tabs)/_layout.tsx` using `Tabs` from `expo-router`. New tabs are a `Tabs.Screen`.
- Push flows: another `Stack.Screen` on the root native stack in `app/_layout.tsx`.
- Modals: root `Stack.Screen` with `presentation: "modal"`.
- Initial route is `(tabs)`.
- Use `Layout.Base` for stack screens that need a title/back; `Layout.Modal` for modal chrome; `Layout.Bare` when the screen owns the whole frame.

---

## State

### Legend State is the app store

Global and persisted state uses `@legendapp/state` observables, not React Context and not Zustand.

Pattern (see `src/stores/settings.ts` and `src/theme/stores/useThemeStore.ts`):

1. Split **runtime** fields (must not persist) from **persistent** fields.
2. Create `foo$` with `observable` + `syncObservable` (`persist`) when anything should survive process death.
3. Persist through `observablePersistMMKV({ id: "obsPersist" })` from `@legendapp/state/persist-plugins/mmkv`.
4. Use `persist.transform.save` (or omit keys) so ephemeral fields like `premium` never hit disk.
5. Put mutations in a named `*Actions` object that writes with `.set()` / observable APIs.
6. Export a hook via `useSelector` that can take an optional selector. Attach `.getState()` for non-React callers.

```tsx
// subscribe to a slice — do not pull the whole store in a hot component
const language = useSettingsStore((s) => s.language);
useSettingsStore.getState().setLanguage("en");

// fine-grained / non-React
settings$.language.set("en");
```

Theme persistence lives in `themePrefs$` (`local: "theme-store"`). `MainProvider` already runs `useSystemThemeTracking()`. `MainProvider` feeds the resolved mode to `TamaguiProvider`/`Theme`, so RN trees follow mode changes through Tamagui themes; native trees track them via `Host colorScheme`.

### What belongs where

| Data                                                | Mechanism                                                                         |
| --------------------------------------------------- | --------------------------------------------------------------------------------- |
| User settings, flags that must persist              | `src/stores/*` + `syncObservable` + MMKV plugin                                |
| Theme mode / follow-system                          | `src/theme/stores/useThemeStore.ts`                                               |
| One-off key/value (i18n language bootstrap, etc.)   | `@/utils/storage` (`StorageKeys`)                                                 |
| Server/async cache, lists from network              | Keep fetch close to the screen or a dedicated store; do not dump into `settings$` |
| Form field state                                    | `useState` / `useNativeState` local to the screen (no form library installed)     |
| Transient UI (open sheet, selected tab in a screen) | `useState` / `useReducer` in that component                                       |
| URL / navigation state                              | Expo Router route paths and params                                                |

Do not persist derived data, functions, or React nodes. Do not create a new MMKV instance per store — reuse the persist plugin / `storage` helper.

### React state hygiene

- Select the smallest slice (`useSettingsStore(s => s.language)`).
- Memoize callbacks that are passed to lists and `Pressable`.
- Do not subscribe to `settings$` or `themePrefs$` in a list item if the parent can pass a prop.

---

### Database (Nitro SQLite + Drizzle)

- Everything lives in `src/data/`: `schema.ts` (Drizzle tables and row types), `migrations/` (generated), `database.ts` (connection, `db`, `databaseReady`). Export from `src/data/index.ts`. There is no provider; import `db` from `@/data`.
- Changing a table: edit `schema.ts`, run `bun run db:generate`, and commit the generated files. Never edit or delete a migration that has shipped. Pending migrations run on first import of `@/data`.
- Read with `useQuery(db.select()..., [tables])` from `@/hooks/useQuery` (waits for `databaseReady`, re-runs when a write to a listed table commits, cleans up; see `src/screens/tab-two/useNotes.ts`). List every table the query reads, including joined ones.
- Write with `db.insert` / `db.update` / `db.delete` after `await databaseReady`. Inside `db.transaction(async (tx) => ...)` query only through `tx`; awaiting `db` there deadlocks.
- `metro.config.js` sets `enableBabelRCLookup: false`, so `babel.config.js` is not applied. `.sql` imports go through `scripts/metro-sql-transformer.cjs`, not `babel-plugin-inline-import`.
- Keep the `SQLITE_OMIT_TRUNCATE_OPTIMIZATION` flags in `app.json`: without them `db.delete(table)` with no `where` does not notify live queries.
- Needs a development build (not Expo Go).
- Do not put queryable/relational data in `settings$` or MMKV.

## i18n, errors

- User-visible copy goes through `useTranslation("<namespace>")` and keys in `src/i18n/locales/en/*.json`. Add a language by adding `locales/<code>/` and registering it in `src/i18n/index.ts`. Change language with `useSettingsStore.getState().setLanguage(code)` — it updates `settings$`, persists the `StorageKeys.LANGUAGE` key that `initializeI18n` reads, and calls `i18n.changeLanguage`.
- Log with `@/utils/logger`. Report unexpected failures with Sentry (`captureException`) after `initSentry()` (already in root init).
- Init order is owned by `app/_layout.tsx`: `initSentry()` and `preventAutoHideAsync()` run at module scope; then `initializeI18n` + `initializeRevenueCat` run in the root effect before the splash screen is hidden. Do not add competing startup effects in random screens.

---

## Git commits

The **pre-commit** hook (`.githooks/pre-commit`) runs `bun run verify:locales` and `bun run typecheck`. A commit that fails the typecheck will be rejected. Run `bun lint` (check only) and `bun run typecheck` before you commit when you touched types or many files.

### Message format

[Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(optional-scope): <imperative summary>
```

- **type:** `feat` | `fix` | `refactor` | `chore` | `docs` | `test` | `perf` | `revert`
- **scope** (optional, kebab-case): area such as `analytics`, `theme`, `i18n`, `settings`, `tabs`
- **summary:** imperative, lowercase after the colon, no trailing period, ~72 characters
- Body (optional): what and why, not a file list. Wrap at 72–80 chars.
- Footer: `BREAKING CHANGE:` or `Refs: #123` when needed

Examples that match this repo’s history:

```
feat(data): add WatermelonDB with SQLite JSI adapter
feat: replace Zustand with Legend State
fix(settings): stop persisting premium onto disk
refactor: migrate to expo-router
chore: replace Biome with Oxlint
```

### What to put in a commit

- One logical change per commit. Do not mix a feature with unrelated dependency churn.
- Do not commit secrets or `.env` as if they were the template’s placeholders without being asked.
- Do not commit `node_modules/`. Treat `ios/` and `android/` as prebuild output unless the task is explicitly about native projects.
- Do not use `git commit --no-verify` to skip format/typecheck unless the user explicitly asks.
- Do not amend or force-push unless the user asks.

---

## Implementation defaults

- TypeScript strict: no `any`, no unchecked empties; use `unknown` in `catch`.
- Named exports for screens and components. Route files and root layout in `app/` use default exports (root layout wrapped with Sentry `wrap`).
- Prefer editing existing stores/utils over adding parallel ones.
- Do not add markdown/docs the user did not ask for.
- Do not restructure the tree to match a generic Expo tutorial.
