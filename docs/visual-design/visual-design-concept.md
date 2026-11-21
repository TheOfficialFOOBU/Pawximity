# Pawximity Visual Design Concept

**Status:** Design proposal only — no source code modified.
**Scope:** Screens 1–8 (Discover, Results, Provider Profile, Veterinary Emergency, Rescue & Welfare, Saved, Pets, You)
**Platform:** React Native + Expo, Android-first, iOS supported
**Design tokens:** All values use existing Pawximity design tokens from `src/shared/theme/tokens.ts`

---

## Visual Identity Summary

Pawximity is positioned as a **premium, warm, trustworthy consumer pet-care product** — not a generic business directory, not a dashboard, not a childish pet app. The visual identity rests on:

- **Editorial composition** — generous whitespace, disciplined typography hierarchy, real photography only where it exists
- **Paw Green as meaning, not decoration** — primary actions, verified status, selection states only
- **Warm background + white surfaces** — carries the layout without gradients or glass
- **One icon family** — Ionicons, outline for inactive, filled for active
- **Human-designed details** — paw mark in wordmark, considered corner radii (8–16dp), no pill-itis, no floating widgets

---

## Design Tokens (Existing, Preserved)

| Token | Value | Use |
|-------|-------|-----|
| Primary Paw Green | `#2F6B57` | Primary actions, verified badge, selection |
| Primary Soft | `#E7F1EC` | Pressed states, subtle fills |
| Warm Background | `#FAF9F6` | Screen background |
| Surface | `#FFFFFF` | Cards, sections, contained content |
| Primary Text | `#1C2420` | Headlines, names |
| Secondary Text | `#68736E` | Supporting text, meta |
| Tertiary | `#929B97` | Disabled labels, placeholder |
| Border | `#E4E8E5` | Subtle dividers |
| Emergency | `#D95C55` | Emergency context only |
| Typography | Inter | All text |
| Spacing | 8pt system | xs:4, sm:8, md:16, lg:24, xl:32 |
| Radii | sm:8, md:12, lg:16, pill:999 | Pills reserved for badges/chips |

---

## Screen 1: Discover / Home

### 1. Layout Hierarchy

```
Screen (warm background #FAF9F6)
├── Brand block (top, quiet)
│   ├── Paw mark (green square, 20×20)
│   └── Wordmark "Pawximity" (Display, 32px, bold, #1C2420)
│   └── Tagline "Everything your pet needs, closer." (Body Small, 14px, #68736E)
├── Area context row (44dp height, surface white, border 1px #E4E8E5, radius 12)
│   ├── Location icon (16dp, #2F6B57)
│   └── "Metro Manila" (H3, 18px, #1C2420)
│   └── Chevron (16dp, #929B97)
├── Search section
│   ├── Section header: "Search" (H2, 22px) + "Find providers, services, or areas" (Caption, 12px)
│   └── Search field (48dp height, surface, border, radius 12, search icon left, clear button right)
├── Categories section
│   ├── Section header: "Find a service" (H2) + "Tap any category to browse" (Caption)
│   └── Horizontal scroll of category pills (40dp height, radius 999, border 1px, selected = green fill)
│       ├── Category icon (16dp)
│       └── Category label (Caption, 12px, medium)
├── Emergency help group (separated by 1px border top)
│   ├── Emergency heading
│   │   ├── Emergency mark (40×40, #FDECEB bg, coral border #D95C55, alert icon)
│   │   ├── Title "Emergency help" (H3, 18px)
│   │   └── Hint "Choose the help you need" (Caption, 12px)
│   ├── Veterinary Emergency action (52dp height, surface, border, radius 12, medkit icon)
│   └── Rescue & Welfare action (52dp height, surface, border, radius 12, heart icon)
└── Empty provider state (surface card, border, radius 12)
    ├── Empty icon (80×80, green soft bg, category icon)
    ├── Title "No providers found" (H3)
    └── Description "No providers match your search in your selected area." (Body Small)
```

### 2. Dimensions / Spacing

- Screen padding: 24dp horizontal, 16dp top
- Section gap: 32dp vertical between major sections
- Category pill: 40dp height, 12dp horizontal padding, 8dp gap between icon and text
- Emergency action: 52dp height, 24dp horizontal padding
- Brand wordmark: 32px font size, −0.5px letter-spacing

### 3. Component Placement

| Element | Position | Treatment |
|---------|----------|-----------|
| Brand block | Top, full width | Left-aligned, quiet |
| Area row | Below brand | Full width, tappable |
| Search | Below area, prominent | Full width field |
| Categories | Below search | Horizontal scroll, 8 items visible |
| Emergency | Below categories | Two full-width actions stacked |
| Empty state | Below emergency | Centered, surface card |

### 4. Visual Treatment

- **Brand moment:** Paw mark (green square with two smaller paw-toe circles) precedes the wordmark — distinctive, not a generic text logo
- **Area row:** Surface card with subtle border, not a pill — feels like a real location selector
- **Category pills:** Horizontal scroll (not grid) — scannable, thumb-friendly, selected state uses green fill + green text
- **Emergency:** Coral (#D95C55) used only in the mark and Veterinary Emergency icon — restrained, urgent but not alarming
- **Empty state:** Neutral green icon, honest copy, no fake "popular" providers

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Pawximity | Display | 32px | Bold | #1C2420 |
| Tagline | Body Small | 14px | Regular | #68736E |
| Area | H3 | 18px | Semibold | #1C2420 |
| Search label | H2 | 22px | Semibold | #1C2420 |
| Search helper | Caption | 12px | Medium | #68736E |
| Categories label | H2 | 22px | Semibold | #1C2420 |
| Category item | Caption | 12px | Medium | #1C2420 |
| Emergency title | H3 | 18px | Semibold | #1C2420 |
| Emergency hint | Caption | 12px | Medium | #68736E |
| Empty title | H3 | 18px | Semibold | #1C2420 |
| Empty description | Body Small | 14px | Regular | #68736E |

### 6. Color Usage

- **Green (#2F6B57):** Area icon, selected category pills, verified badge (when applicable), brand paw mark
- **Coral (#D95C55):** Emergency mark border, Veterinary Emergency icon — ONLY here
- **Border (#E4E8E5):** Area row, emergency actions, empty state card
- **Surface (#FFFFFF):** Search field, category pills, emergency actions, empty card
- **Background (#FAF9F6):** Screen base

### 7. Interaction States

| Element | Default | Pressed | Disabled |
|---------|---------|---------|----------|
| Category pill | Border #E4E8E5, text #1C2420 | bg #E7F1EC, scale 0.98 | — |
| Emergency action | Border #E4E8E5 | Scale 0.99 | — |
| Search field | Border #E4E8E5 | Border #2F6B57 | — |
| Area row | Border #E4E8E5 | Scale 0.99 | — |

### 8. Empty / Loading / Error States

- **Loading:** Skeleton rows preserving category layout, no flicker
- **Empty (0 providers):** "No providers found" + "No providers match your search in your selected area." — honest, no fake inventory
- **Error:** Preserve search query + area, show retry button
- **Offline:** Explain results may be stale, show cached results with age label if available

### 9. Distinctly Pawximity

- Paw mark in wordmark (not a generic icon)
- Horizontal category scroll instead of rigid grid
- Emergency coral used sparingly — one mark, one icon, not everywhere
- Honest empty state when database has 0 providers — no "popular" filler
- Area context prominent at top — Metro Manila focus is visible immediately

---

## Screen 2: Results

### 1. Layout Hierarchy

```
Screen (warm background)
├── Screen header
│   ├── Back icon (44×44, surface, border, radius 999)
│   └── Title "Results" (H1, 26px, bold, #1C2420)
├── Filter chips (horizontal scroll, only data-supported filters)
│   ├── Chip: Open Now (selected, green fill)
│   ├── Chip: Pawximity Verified
│   └── Chip: Price range
├── Context pills (query + area)
│   ├── "Veterinary" pill
│   └── "Quezon City" pill
├── Provider list (FlatList, vertical)
│   └── ProviderRow × N
│       ├── Provider image (72×72, green soft bg, category icon fallback) — only if real photo
│       ├── Provider name (H3, 18px)
│       ├── Service + area (Body Small, 14px, #68736E)
│       ├── Badge row (verified, open state — only when real)
│       └── Meta row (rating, distance, price — only when real data)
│       └── Chevron (20dp, #929B97)
└── Empty state (when 0 results)
    ├── Icon (80×80)
    ├── "No providers found" (H3)
    └── "No providers match your search in your selected area." (Body Small)
```

### 2. Dimensions / Spacing

- Provider row: 72×72 image, 16dp gap between image and text, 16dp padding all sides
- Filter chip: 40dp height, radius 999, 12dp horizontal padding
- List item gap: 12dp between rows
- Context area: 32dp margin top/bottom

### 3. Component Placement

| Element | Position |
|---------|----------|
| Back + Title | Top, full width |
| Filter chips | Below header, horizontal scroll |
| Context pills | Below filters, wraps |
| Provider rows | Full width list, 12dp gap |
| Empty state | Centered when list is empty |

### 4. Visual Treatment

- **ProviderRow as single pattern:** Same component used for list rows and future map previews — no nested cards, no per-field cards
- **Missing data disappears:** If no rating, no star row. If no price, no price chip. If no image, no placeholder image — text column expands
- **Badges as meaning:** Verified badge only when `verification_status === 'verified'`. Open badge only when current data supports it
- **Meta row:** Rating (stars + count), distance, price — separated by dots, only shown when data exists
- **No "Popular" section:** Empty state is honest when no matches

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Screen title | H1 | 26px | Bold | #1C2420 |
| Provider name | H3 | 18px | Semibold | #1C2420 |
| Service/area | Body Small | 14px | Regular | #68736E |
| Badge label | Caption | 10px | Medium | #2F6B57 (verified) |
| Meta text | Caption | 12px | Medium | #68736E |
| Price | Caption | 12px | Medium | #1C2420 |

### 6. Color Usage

- **Green (#2F6B57):** Selected filter chip bg + text, verified badge border + text
- **Success (#3E8065):** Open badge (when applicable)
- **Warning (#B77928):** Star icon color (when rating exists)
- **Border (#E4E8E5):** Provider row border, unselected chip border

### 7. Interaction States

| Element | Default | Pressed |
|---------|---------|---------|
| Provider row | Border #E4E8E5 | Scale 0.995, subtle green shadow |
| Filter chip | Border #E4E8E5 | Green fill, scale 0.98 |

### 8. Empty / Loading / Error States

- **Loading:** Skeleton provider rows preserving list structure
- **Empty:** "No providers found" + supporting message + "Clear filters" button
- **Error:** "Unable to load providers" + error message + retry button (query preserved)
- **Offline:** Cached results labeled stale, never show stale Open Now as current

### 9. Distinctly Pawximity

- Single ProviderRow pattern across list and (future) map — consistent visual language
- Missing data disappears rather than showing "N/A" or fake placeholders
- Context pills keep search/area visible while scrolling results
- Filter chips only when data supports them — no universal filter framework

---

## Screen 3: Provider Profile

### 1. Layout Hierarchy

```
Screen (warm background)
├── Screen header
│   ├── Back icon
│   └── Provider name (H1, 26px)
├── Lead image (200px height, green soft bg, category icon) — only if real photo exists
├── Connected top section (white surface, no internal borders)
│   ├── Provider name (H1)
│   ├── Verified badge (only when verified)
│   ├── Rating + review count + distance + open state (meta row)
│   └── Divider (1px #E4E8E5)
├── About section (when description exists)
│   ├── "About" (H3, 18px)
│   └── Description text (Body, 16px, line-height 1.7)
├── Services section (when services exist)
│   ├── "Services" (H3)
│   └── Service items × N
│       ├── Service name (Body, 16px, semibold)
│       └── Description (Body Small, 14px)
│       └── Price range (Body, 16px, semibold)
├── Reviews section (when reviews exist)
│   ├── "Reviews" (H3)
│   └── Review items × N
│       ├── Rating (Caption, warning color)
│       └── Review text (Body Small)
├── Contact info (when phone/website exist)
│   ├── Info rows: Phone, Website
│   └── Icons (16dp, #68736E)
├── Divider
├── Primary action button (48dp, green fill, full width)
└── Secondary actions (3 buttons, 44dp height, outline, side by side)
```

### 2. Dimensions / Spacing

- Lead image: full width, 200px height, no radius (full-bleed editorial feel)
- Section gap: 24dp between sections
- Section title: 18px, margin-bottom 8dp
- Service item: padding 8dp vertical, border-bottom 1px
- Primary button: 48dp height, full width
- Secondary buttons: 44dp height, 48% width each, side by side

### 3. Component Placement

| Element | Position |
|---------|----------|
| Back + name | Top |
| Lead image | Full width below header |
| Top section | Connected block below image |
| About / Services / Reviews | Vertical sections, plain on background |
| Contact info | Info rows with labels |
| Primary action | Full width button below divider |
| Secondary actions | 3 buttons side by side (48% each) |

### 4. Visual Treatment

- **Editorial top section:** Provider image (if real), name, verified badge, rating, distance, open state — all connected in one block, not isolated cards
- **No sticky CTA bar:** Actions live in the scroll, don't compete with tab bar
- **Services as list:** Name, description, price range — not a grid, not cards
- **Reviews as scrollable list:** Rating (of 5) + text, no reviewer photos (identity not exposed)
- **Contact as info rows:** Label + value, icon left — only when data exists
- **Missing sections vanish:** No photos section if no photos, no reviews if no reviews, no about if no description

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Provider name | H1 | 26px | Bold | #1C2420 |
| Section title | H3 | 18px | Semibold | #1C2420 |
| Service name | Body | 16px | Semibold | #1C2420 |
| Service desc | Body Small | 14px | Regular | #68736E |
| Service price | Body | 16px | Semibold | #1C2420 |
| Review rating | Caption | 12px | Medium | #B77928 |
| Review text | Body Small | 14px | Regular | #1C2420 |
| Info label | Caption | 12px | Medium | #68736E |
| Info value | Body | 16px | Regular | #1C2420 |

### 6. Color Usage

- **Green (#2F6B57):** Primary button fill, verified badge
- **Success (#3E8065):** Open badge
- **Warning (#B77928):** Review star rating
- **Border (#E4E8E5):** Section dividers, service item separators

### 7. Interaction States

| Element | Default | Pressed |
|---------|---------|---------|
| Primary button | Green fill | Darker green (#245546) |
| Secondary button | Outline #E4E8E5 | bg #E7F1EC |
| Info row | — | Scale 0.99 |

### 8. Empty / Loading / Error States

- **Loading:** Spinner "Loading provider..."
- **Error:** "Unable to load provider" + retry
- **Not found:** "Provider not found" + "This provider is no longer available."
- **Section loading:** Individual spinners for services, photos, reviews
- **Section error:** "Unable to load services/photos/reviews" inline

### 9. Distinctly Pawximity

- Lead image is editorial (full width, no radius) when it exists — otherwise omitted entirely
- Connected top section feels like a business profile, not a database record
- Primary action takes visual priority; secondary actions are smaller outline buttons
- No fake ratings, photos, hours, or availability — missing sections simply don't render

---

## Screen 4: Veterinary Emergency

### 1. Layout Hierarchy

```
Screen (warm background)
├── Screen header
│   ├── Back icon
│   └── "Veterinary Emergency" (H1)
├── Emergency banner (surface, coral border left or top accent)
│   ├── Title "Veterinary Emergency" (H3)
│   └── Caveat "Call to confirm before travel. Hours can change." (Caption)
├── Area context (area pill, tappable)
├── Provider list (FlatList)
│   └── Emergency provider row
│       ├── Provider name (H3)
│       ├── Designation "24-Hour Animal Hospital" (Body Small)
│       ├── Open / 24/7 badge (only when reliable data)
│       ├── Distance / area (Caption)
│       └── Action row: Call + Directions (two buttons)
└── Empty state
    ├── Icon (alert-circle)
    ├── "No veterinary emergency providers found"
    └── Supporting message + area change option
```

### 2. Dimensions / Spacing

- Emergency banner: padding 16dp, coral left border 4dp or top accent
- Emergency action buttons: 44dp height, side by side
- Open/24/7 badge: pill, success green (#3E8065)
- List item gap: 12dp

### 3. Component Placement

| Element | Position |
|---------|----------|
| Emergency banner | Below header, full width |
| Area context | Below banner |
| Provider list | Full height below area |
| Empty state | Centered when no entries |

### 4. Visual Treatment

- **Coral accent:** Only in the emergency banner — not throughout the screen
- **Open/24/7 badge:** Success green pill, only when data is reliable
- **Action buttons:** Call and Directions side by side — immediately accessible
- **No chatbot, no booking flow:** Pure directory with contact actions
- **"Call to confirm" caveat:** Caption text under banner — honest about data freshness

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Screen title | H1 | 26px | Bold | #1C2420 |
| Emergency title | H3 | 18px | Semibold | #1C2420 |
| Caveat | Caption | 12px | Medium | #68736E |
| Provider name | H3 | 18px | Semibold | #1C2420 |
| Designation | Body Small | 14px | Regular | #68736E |
| Badge | Caption | 10px | Medium | #3E8065 |

### 6. Color Usage

- **Coral (#D95C55):** Emergency banner accent, Veterinary Emergency icon context
- **Success (#3E8065):** Open / 24/7 badge
- **Green (#2F6B57):** Not used here — coral is the emergency color

### 7. Interaction States

- Call button: tel: link, pressed state
- Directions button: opens external maps, pressed state
- Area row: opens area selector

### 8. Empty / Loading / Error States

- **Loading:** Skeleton list
- **Empty:** "No veterinary emergency providers found" — honest, offers area change
- **Error:** Preserve pathway + area, retry button
- **Offline:** Cached entries labeled with age warning

### 9. Distinctly Pawximity

- Coral used only for emergency context — not a theme color
- Two distinct pathways (Veterinary vs Rescue & Welfare) visually separated by icon and copy
- Low-friction: no account wall, no location permission wall, no booking flow
- "Call to confirm" caveat builds trust without overpromising

---

## Screen 5: Rescue & Welfare

### 1. Layout Hierarchy

```
Screen (warm background)
├── Screen header
│   ├── Back icon
│   └── "Rescue & Welfare" (H1)
├── Emergency banner (surface, coral accent)
│   ├── Title "Rescue & Welfare" (H3)
│   └── Caveat "Not all services accept walk-ins. Call to confirm." (Caption)
├── Area context (area pill)
├── Provider list (FlatList)
│   └── Rescue organization row
│       ├── Organization name (H3)
│       ├── Type of assistance (Body Small)
│       ├── Coverage area (Caption)
│       ├── Availability badge (only when reliable)
│       └── Contact action (Call, Directions if address exists)
└── Empty state
    ├── Icon (heart-outline)
    ├── "No rescue & welfare organizations found"
    └── Supporting message
```

### 2. Dimensions / Spacing

- Same as Veterinary Emergency screen
- Coral accent in banner only
- Action buttons: Call primary, Directions only if physical address exists

### 3. Component Placement

| Element | Position |
|---------|----------|
| Emergency banner | Below header |
| Area context | Below banner |
| Organization list | Full height |
| Empty state | Centered |

### 4. Visual Treatment

- **Distinct from Veterinary Emergency:** Heart icon instead of medkit, different copy, different caveat
- **No assumed walk-ins:** Copy explicitly states "Not all services accept walk-ins"
- **Coverage area shown:** When organization serves an area rather than a single address
- **Directions conditional:** Only shown when real coordinates exist

### 5. Typography Hierarchy

Same as Veterinary Emergency screen.

### 6. Color Usage

- **Coral (#D95C55):** Banner accent — same as Veterinary Emergency for pathway recognition
- **Success (#3E8065):** Availability badge when reliable

### 7. Interaction States

Same as Veterinary Emergency.

### 8. Empty / Loading / Error States

Same patterns as Veterinary Emergency.

### 9. Distinctly Pawximity

- Two emergency pathways visually related (coral) but distinct (icon, copy, caveat)
- No assumption that rescue = walk-in clinic — honest about service type
- Coverage area acknowledges organizations may serve regions, not single addresses

---

## Screen 6: Saved

### 1. Layout Hierarchy

```
Screen (warm background, account-gated)
├── Screen header
│   ├── Back icon
│   └── "Saved" (H1)
├── Signed-out state (when not authenticated)
│   ├── Icon (bookmark-outline)
│   ├── "Nothing saved yet" (H3)
│   └── "Providers you save will appear here once saving is available." (Body Small)
│   └── Action: "Go to Discover" button
├── Signed-in state
│   ├── Empty: "Nothing saved yet" + link to Discover
│   └── List: ProviderRow × N (same pattern as Results)
│       ├── Provider name, service, verified, area, rating, price
│       └── Unsave action (overflow or swipe)
```

### 2. Dimensions / Spacing

- Empty state: Centered, 32dp vertical padding
- Provider rows: Same as Results screen
- No folders, collections, or filters in V1

### 3. Component Placement

| Element | Position |
|---------|----------|
| Header | Top |
| Empty state | Center when empty |
| Provider list | Full height when populated |

### 4. Visual Treatment

- **Same ProviderRow pattern:** Consistent with Results — no new visual language
- **Personal but not dashboard:** Simple list, no metrics, no collections
- **Empty state links to Discover:** One clear action

### 5. Typography Hierarchy

Same as Results screen.

### 6. Color Usage

- Bookmark icon: #2F6B57 when active state, #929B97 when empty

### 7. Interaction States

- Provider row: Same press behavior as Results
- Unsave: Overflow menu or swipe-to-unsave (implementation detail)

### 8. Empty / Loading / Error States

- **Signed out:** Account gate empty state with auth action
- **Signed in empty:** "Nothing saved yet" + "Go to Discover"
- **Loading:** Skeleton list
- **Error:** Preserve state, retry

### 9. Distinctly Pawximity

- Not a dashboard — just a personal list
- Same ProviderRow as Results — consistent visual language
- Empty state is useful, not decorative

---

## Screen 7: Pets

### 1. Layout Hierarchy

```
Screen (warm background, account-gated)
├── Screen header
│   ├── Back icon
│   └── "Pets" (H1)
├── Signed-out state
│   ├── Icon (paw-outline)
│   ├── "No pets yet" (H3)
│   └── "Pet profiles and care information are account-gated..." (Body Small)
│   └── Sign-in action
├── Signed-in state
│   ├── Empty: "No pets yet" + "Add pet" primary action
│   └── Pet list × N
│       ├── Pet photo (72×72, or neutral placeholder)
│       ├── Pet name (H3)
│       ├── Species + breed (Body Small)
│       └── Add pet action (floating or section bottom)
└── Pet profile (when selected)
    ├── Pet photo + name
    ├── Health information (when user-authorized)
    ├── Vaccinations (when data exists)
    ├── Reminders (when enabled)
    └── Care history (chronological)
```

### 2. Dimensions / Spacing

- Pet photo: 72×72, radius 8
- Pet list gap: 12dp
- Add pet action: Full width button or section-aligned

### 3. Component Placement

| Element | Position |
|---------|----------|
| Header | Top |
| Empty state | Center |
| Pet list | Full height |
| Pet profile | Push route, one scroll |

### 4. Visual Treatment

- **Personal, not dashboard:** Pet profiles feel like care records, not social profiles
- **No metrics wall:** No health scores, no activity rings
- **Neutral placeholder:** When no pet photo exists, use neutral treatment (not fake animal photos)
- **Chronological care history:** Date-ordered entries, no invented history

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Screen title | H1 | 26px | Bold | #1C2420 |
| Pet name | H3 | 18px | Semibold | #1C2420 |
| Species/breed | Body Small | 14px | Regular | #68736E |
| Section titles | H3 | 18px | Semibold | #1C2420 |

### 6. Color Usage

- Paw icon: #2F6B57
- Neutral placeholder: #E4E8E5 bg, #929B97 icon

### 7. Interaction States

- Add pet: Primary button
- Pet row: Push to pet profile
- Reminder toggle: Native switch

### 8. Empty / Loading / Error States

- **Signed out:** Account gate with sign-in action
- **Empty:** "No pets yet" + "Add pet"
- **Loading:** Skeleton pet cards
- **Error:** Retry, preserve context

### 9. Distinctly Pawximity

- Care-focused, not social-focused
- Neutral placeholder for missing pet photos — no stock animal images
- Chronological care history, honest about data source

---

## Screen 8: You / Profile

### 1. Layout Hierarchy

```
Screen (warm background)
├── Screen header
│   ├── Back icon
│   └── "You" (H1)
├── Account section (grouped)
│   ├── Account status (signed in/out)
│   ├── Personal information
│   ├── Settings
│   └── Privacy controls
├── Reminder / notification settings (grouped)
│   ├── Notification toggle
│   └── Reminder preferences
├── Sign-out action (destructive, clear)
└── Account deletion (discoverable, requires confirmation)
```

### 2. Dimensions / Spacing

- Section gap: 24dp
- List item height: 44dp minimum
- Sign-out: Separate section, clear visual weight
- Account deletion: Discoverable but not prominent

### 3. Component Placement

| Element | Position |
|---------|----------|
| Header | Top |
| Account settings | Grouped list |
| Notifications | Grouped list |
| Sign-out | Bottom, separate |
| Account deletion | Below sign-out, requires confirmation |

### 4. Visual Treatment

- **Grouped settings list:** Not a dashboard, no widgets
- **Sign-out clear:** Destructive action clearly labeled
- **Account deletion discoverable:** Not hidden, but requires confirmation
- **No provider application entry:** Not authorized for V1

### 5. Typography Hierarchy

| Element | Style | Size | Weight | Color |
|---------|-------|------|--------|-------|
| Screen title | H1 | 26px | Bold | #1C2420 |
| Section title | H3 | 18px | Semibold | #1C2420 |
| List item | Body | 16px | Regular | #1C2420 |
| List subtitle | Caption | 12px | Medium | #68736E |

### 6. Color Usage

- Sign-out: #C94A4A (error) — destructive action
- Primary actions: #2F6B57

### 7. Interaction States

- List items: Pressed opacity 0.86
- Sign-out: Confirmation dialog
- Account deletion: Multi-step confirmation

### 8. Empty / Loading / Error States

- **Loading:** Skeleton settings list
- **Error:** Preserve settings, retry
- **Auth-required:** Explain benefit, preserve context, return after sign-in

### 9. Distinctly Pawximity

- Not a generic settings dump — grouped by purpose
- Sign-out and deletion discoverable but not prominent
- No provider onboarding entry (not approved for V1)

---

## Bottom Navigation (All Screens)

```
Tab bar (surface, 49dp + bottom safe area)
├── Discover (compass-outline / compass, #2F6B57 when active)
├── Pets (paw-outline / paw)
├── Saved (bookmark-outline / bookmark)
└── You (person-outline / person)
```

- **Selected state:** Icon + label in Paw Green (#2F6B57)
- **Unselected:** #68736E
- **Tab bar:** Border top 1px #E4E8E5, no shadow
- **Tab state preserved:** Switching tabs keeps navigation state

---

## Component Specifications

### Button (Primary)
- Height: 48dp
- Background: #2F6B57
- Text: #FFFFFF, 16px, semibold
- Radius: 12dp
- Pressed: #245546

### Button (Secondary / Outline)
- Height: 48dp
- Background: #FFFFFF
- Border: 1px #E4E8E5
- Text: #2F6B57, 16px, semibold
- Radius: 12dp
- Pressed: #E7F1EC

### IconButton
- Size: 44×44dp (iOS), 48×48dp (Android)
- Background: #FFFFFF
- Border: 1px #E4E8E5
- Radius: 999dp
- Icon: 20dp, #1C2420
- Pressed: #E7F1EC

### SearchField
- Height: 48dp
- Background: #FFFFFF
- Border: 1px #E4E8E5
- Radius: 12dp
- Focused border: #2F6B57
- Input: 16px, #1C2420
- Placeholder: 16px, #68736E
- Icon: 16dp, #929B97

### FilterChip / CategoryChip
- Height: 40dp
- Padding: 0 12dp
- Radius: 999dp
- Border: 1px #E4E8E5
- Selected: bg #E7F1EC, text #2F6B57, border #2F6B57
- Unselected: bg #FFFFFF, text #1C2420, border #E4E8E5

### Badge
- Height: 24dp
- Padding: 0 8dp
- Radius: 999dp
- Border: 1px
- Primary (verified): bg #E7F1EC, border #2F6B57, text #2F6B57
- Emergency: bg #FDECEB, border #D95C55, text #D95C55

### EmptyState
- Icon: 80×80dp, bg #E7F1EC, icon 36dp #2F6B57
- Title: H3, 18px, #1C2420
- Description: Body Small, 14px, #68736E
- Action: Button (primary or secondary)

### ProviderRow
- Image: 72×72dp, radius 8dp, bg #E7F1EC (fallback when no real photo)
- Name: H3, 18px, #1C2420
- Service: Body Small, 14px, #68736E
- Badges: Verified (green), Open (success green)
- Meta: Rating, distance, price — Caption, 12px
- Chevron: 20dp, #929B97
- Card: Surface, border 1px #E4E8E5, radius 12dp, padding 16dp

---

## Information Density Principles

**Avoid excessive whitespace:**
- 8pt spacing system, tight vertical rhythm
- Sections use 24dp gaps, not 48dp+
- No hero imagery pushing content below fold
- Profile top section compresses identity + trust + action into one block

**Avoid visual clutter:**
- No nested cards, no decorative borders
- No floating widgets, no gradient backgrounds
- Badges only for verification and filter state — max 2 per row
- Filter chips only when data supports them
- Emergency coral used once per screen context

---

## What Should Be Removed from Current UI

| Current Element | Reason | Replacement |
|-----------------|--------|-------------|
| Category grid on Discover | Rigid, equal-weight cards | Horizontal category scroll |
| Multiple stacked cards with equal visual weight | Dashboard feel | Single ProviderRow pattern |
| "Popular" / "Recommended" sections | No data, fake ranking | Omitted entirely |
| Fake/stock provider imagery as placeholders | Misrepresents providers | Omitted or neutral treatment |
| Excessive pills/badges on every field | Visual noise | Badges only for verification + filters |
| Sticky CTA bar on profile | Competes with tab bar | Inline actions in scroll |
| Universal filter framework | Overengineered | Data-supported filters only |

---

## What Remains from Current Architecture

- Four-tab navigation (Discover, Pets, Saved, You)
- Expo Router file-based routing
- `public_providers` as client read boundary
- Typed API layer (all five functions)
- ProviderRow component pattern
- Design tokens (colors, typography, spacing, radii, borders)
- Ionicons icon family
- 60-second discovery flow
- Browse-without-account model
- Separate Veterinary Emergency and Rescue & Welfare pathways
- External-first booking

---

## Implementation Strategy

**Phase 1 — Component foundation**
- Refine shared theme tokens (radii, icon sizes, elevation)
- Build/revise base components: Button, IconButton, SearchField, Badge, FilterChip, SectionHeader, EmptyState, LoadingState, ErrorState
- Refine ProviderRow with cleaner hierarchy
- Validate: tsc, lint, git diff --check

**Phase 2 — Discover screen**
- Brand block with paw mark
- Area context, search, horizontal categories, emergency group
- Remove category grid

**Phase 3 — Results screen**
- Refined ProviderRow, visible search context, data-supported filter bar
- Empty/error/loading states

**Phase 4 — Provider Profile**
- Connected top section, services, reviews, about, location
- Loading/error/empty for each sub-section

**Phase 5 — Emergency directories**
- Veterinary Emergency and Rescue & Welfare as separate routes
- Coral accent, direct Call/Directions

**Phase 6 — Pets, Saved, You**
- Account-gated empty states with auth prompts
- Personal scroll layouts

**Phase 7 — Bottom navigation + polish**
- Selected state refinement, safe area, dynamic type
- Accessibility audit (44×44 touch targets, contrast, screen reader)

**Validation gates:** tsc --noEmit, expo lint, git diff --check after each phase. Runtime verification on Android before proceeding.

**Scope discipline:** No authentication, no provider onboarding, no reviews submission, no photo uploads, no map SDK, no analytics, no native booking — all deferred per product scope.

---

**No source files have been modified.** This is the visual design concept only, ready for review before implementation begins.
