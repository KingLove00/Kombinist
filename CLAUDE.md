# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Product

Kombinist is an outfit-planning app built by two computer engineering students. Users digitize the clothes they own, learn about color harmony, and plan outfits from their own wardrobe. The UI language is Turkish; code identifiers are English.

**MVP roadmap**, in order:

1. **Digital wardrobe**: add a clothing photo (camera or gallery), pick a category (üst / alt / dış giyim / ayakkabı / aksesuar) and a color, and list the wardrobe. ✅ done
2. **Color harmony**: color-matching rules and outfit suggestions from the user's own items. ✅ done
3. **Outfits**: create and save outfits (a saved list, no calendar; deliberately out of scope). ← current step

Build only the current step; don't implement later steps unless asked.

**Data**: there is no backend yet. All data (records and photos) stays on the device. The plan is to move to **Supabase** later, so keep persistence behind a swappable data-access layer. Screens and hooks must not import storage libraries (SQLite, file system) directly.

## Project state

Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router (started from the `create-expo-app` template). Targets are **iOS and Android**; web is out of scope for now (expo-sqlite on web needs extra Metro/COOP-COEP setup). All dependencies used so far run in Expo Go.

The package manager is **npm** (`package-lock.json`, no `bun.lock`), so use `npx`, not `bunx`.

## Commands

```bash
npm start                 # expo start (npm run ios / android for a specific platform)
npm run lint              # expo lint (ESLint flat config: eslint.config.js)
npx tsc --noEmit          # typecheck
npx expo-doctor           # dependency/config health
```

No test runner is configured. If tests are needed, set up Jest per https://docs.expo.dev/develop/unit-testing/.

Typed routes live in `.expo/types/router.d.ts` and are regenerated only while `expo start` runs. After adding or renaming a route, start the dev server once, or `tsc` will reject the new `href`s.

## Architecture

### Data layer (the Supabase seam)

```
screens (src/app)  →  hooks/use-wardrobe.ts (TanStack Query)  →  data/index.ts  →  interfaces
                                                                   ├─ WardrobeRepository  (data/wardrobe-repository.ts)
                                                                   ├─ OutfitRepository    (data/outfit-repository.ts)
                                                                   └─ ImageStorage        (data/image-storage.ts)
                                                                 local implementations: data/local/*
```

- `src/data/index.ts` is the **only** place that picks implementations. To move to Supabase, add `Supabase*` classes implementing the same interfaces and swap them there. Screens and components must never import `expo-sqlite` or `expo-file-system`.
- Repository methods are all `async`, even though local SQLite could be sync, so a network backend fits the same contract. The repository owns the photo lifecycle: `create` copies the picked image into storage, and `delete` removes it.
- **SQLite** (`data/local/database.ts`): one lazily opened connection plus an append-only `MIGRATIONS` array tracked with `PRAGMA user_version`. Never edit a shipped migration; append a new one. Columns are snake_case and mirror the planned Postgres tables. Row ↔ domain mapping (snake_case → camelCase, validation) lives in the repository.
- **Photos** are stored in `Paths.document/wardrobe/<id>.jpg`. The DB keeps only the **relative** `image_path`, because the absolute iOS container path changes across updates. Resolve it with `imageStorage.getUri(path)` at render time. The relative path is meant to map to a Supabase Storage object key.
- **Saved outfits** (migration v2): `outfits` (+ `removed_item_count`) and `outfit_items` (`outfit_id`, `item_id`, `position`). There are no SQL foreign keys; cleanup is explicit. When a clothing item is deleted, the user chooses: `useDeleteClothingItem({ id, outfits: 'delete' | 'keep' })` calls `OutfitRepository.deleteByItem` or `detachItem`, then the wardrobe delete. `detachItem` increments `removed_item_count` (shown as "N parça dolaptan silindi") and deletes outfits left empty. Editing an outfit's pieces resets the count. Outfits store item ids only; screens join them with the wardrobe via `lib/outfits.ts` (`resolveOutfitItems`, `outfitDisplayName` → generated "Beyaz-lacivert kombin" when unnamed).
- IDs are UUIDs (`expo-crypto` `randomUUID`), and timestamps are ISO strings.
- Query keys live in `use-wardrobe.ts` (`clothing-items` → `list` / `detail`) and `use-outfits.ts` (`outfits` → `list` / `detail` / `by-item`). Mutations invalidate them. `staleTime: Infinity` is set in the root `QueryClient` because local data only changes through our own mutations.

### Domain constants

- `constants/categories.ts`: the 5 categories (`top`, `bottom`, `outerwear`, `shoes`, `accessory`) with Turkish labels.
- `constants/colors.ts`: the clothing color palette. Items store the stable color `id`, never the hex value. `neutral` and `temperature` exist for the color-harmony rules in MVP step 2. Items have a required `primaryColor` and an optional `secondaryColor` (for patterned or multi-colored pieces).
- Domain types are in `src/types/wardrobe.ts`.

### Color harmony (MVP step 2)

- `src/lib/harmony/` is a pure-TypeScript rule engine with no React or storage imports, so it can be unit-tested in isolation. Both suggestion screens use it.
  - `pair.ts`: `evaluateColorPair` checks rules from most to least specific (monochrome → tone-on-tone (same `family`) → neutral → analogous (hue ≤ 60°) → complementary (hue ≥ 130°) → same temperature → clash). `evaluateItemPair` uses the primary colors; a clashing secondary color can pull the score down.
  - `outfit.ts`: `evaluateOutfit` averages the pairwise scores. A clash caps the outfit score, and 3+ vivid color families make it `busy`. For good outfits, the explanation shows the most educational rule (`RULE_INTEREST`). `findMatches` drives "Bununla ne giyerim?". `suggestOutfits(wardrobe, seed)` drives "Bugün ne giysem?": top + bottom + shoes, an optional outerwear/accessory, great outfits first and shuffled with a seeded PRNG.
  - Levels: score ≥ 80 `great`, ≥ 55 `good`, otherwise `risky`. Risky matches are shown on purpose, with a warning, because seeing why something doesn't match is part of the learning goal.
  - `insights.ts`: `getStyleInsights(items, key)` adds styling tips beyond color: value (light/dark) contrast, bottom + shoes "long line", color echo across pieces, accent in a small piece, 60-30-10, neutral shoe anchor, neutral outer layer, texture, and the three-color rule. Results are sorted by `PRIORITY`, and ties are broken by `key` so different outfits surface different tips.
  - `variant.ts`: `pickVariant` / `itemsKey` give each item group a stable wording, so the same pair always reads the same while different pairs read differently.
- `src/constants/learning-topics.ts` holds all learning content (`LEARNING_TOPICS`, keyed by `LearningTopicId` = color rule | style insight). Each topic has several one-line `variants(ctx)` written with the user's own colors, plus `body` and `tip` for the detail sheet, and `kind` (`color` shows the color wheel). Keep texts short; the product goal is "learn without drowning in text". Never put a Turkish suffix directly after a color name in a template; locative forms of categories are written out in `IN_CATEGORY`. The sources for the styling content are listed at the top of the file.
- The palette attributes (`hue`, `family`, `lightness`, `neutral`, `temperature`) in `constants/colors.ts` are inputs to the rules. Changing them changes suggestions.
- UI: `components/harmony/learning-badge.tsx` (`HarmonyBadge` for color with a green/orange icon, `InsightBadge` for style tips with a lightbulb; tap → the `learn/[topic]` form sheet), `matches/[id]` (one color line plus at most one tip per row), `suggest` (one color line plus at most 2 tips), and `SuggestBanner` on the wardrobe screen. Suggestions are not persisted; saving outfits is step 3.

### Routing & UI

- `src/app/_layout.tsx`: `QueryClientProvider` + `ThemeProvider` + the root `Stack`. Its first screen is `(tabs)` (`NativeTabs`: `(wardrobe)/index` = Dolabım, `(outfits)/outfits` = Kombinlerim; each tab has its own `Stack` for its header). Detail screens live in the root stack and are pushed over the tabs: `add-item` (modal), `item/[id]`, `matches/[id]`, `suggest`, `outfit/[id]`, `outfit-builder` (modal; params `outfitId` to edit, `itemIds` to prefill, e.g. from a suggestion), `learn/[topic]` (form sheet).
- `outfit-builder`: one horizontal picker per category (at most one piece each, at least `MIN_OUTFIT_ITEMS` = 2). Unselected pieces show a live fit dot against the current selection (green = great, orange = risky), and `OutfitLearning` shows the harmony line and tips below.
- Use cross-platform header APIs (`Stack.Screen options={{ headerRight }}`), not iOS-only `Stack.Toolbar`.
- `components/wardrobe/clothing-details-form.tsx` holds the category/color/name fields shared by the add and edit screens. `hooks/use-photo-picker.ts` wraps camera permission and `expo-image-picker`.
- Photo-picker permission strings are set through the `expo-image-picker` config plugin in `app.json` (in Turkish; microphone disabled).
- **Theming**: `src/constants/theme.ts` holds the `Colors` (light/dark, including `tint`, `onTint`, `danger`, `border`) and `Spacing` tokens. Use `ThemedText` / `ThemedView`, `useTheme()`, and the shared `Button` / `Chip` components instead of hardcoding colors.
- **Imports**: use the path aliases `@/*` → `src/*` and `@/assets/*` → `assets/*`.
- **Config** (`app.json`): typed routes and the React Compiler are enabled, so avoid manual `useMemo`/`useCallback`. With React 19, pass `ref` as a prop; don't use `forwardRef`. The deep-link scheme is `kombinist`.
