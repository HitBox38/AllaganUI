# FFXIV UI Reference Notes (`neon-` Collection)

**Collector:** Research Sub-Agent (`neon-` prefix)  
**Sources Covered:** Official *FINAL FANTASY XIV* UI Guide (`na.finalfantasyxiv.com/uiguide/`), Official Game Manual (`na.finalfantasyxiv.com/game_manual/`), Official Dawntrail Patch 7.0–7.3 Notes (`na.finalfantasyxiv.com/lodestone/topics/`), and Console Games Wiki (`ffxiv.consolegameswiki.com`).  
**Total Verified Vanilla References:** **93 images** (all `>= 400px` wide, 100% vanilla / `modded: false`, visually inspected and transcribed in [manifest.neon.json](./manifest.neon.json)).  
**Era Coverage:** Predominantly **7.x Dawntrail** (86 images), plus **6.x Endwalker** (2), **5.x Shadowbringers** (2), and **older/evergreen** (1).

---

## (a) Image Counts per Category

All 64 target categories are accounted for below (**55 categories** have dedicated primary images; **7 additional categories** appear cleanly in `also_shows`; **2 categories** have zero dedicated captures and are documented in Section b).

### Shadcn-Equivalent Categories (33)

| Category | Primary | `also_shows` | Notes |
| --- | ---: | ---: | --- |
| `accordion` | 0 | 2 | Seen in Duty Finder & Armoire (`❖` section headers / collapsible categories) |
| `alert-dialog` | 1 | 0 | Ready Check (`Yes` / `Hold` / `No`) |
| `avatar` | 1 | 2 | 4-player Portrait frame lineup; also Limit Break party job icons & Portrait editor |
| `badge` | 0 | 22 | Extensive coverage: role pips, `[E]` equipped, `L` leader, `[A]` aggro, `LT` clock, `!` info, PF tags |
| `button` | 1 | 37 | Standard beveled pills, golden primary CTA (`Recruit Members`), disabled, Clear Blue pills |
| `card` | 2 | 20 | Actions & Traits cards, Aethernet list, Market Board category cards, Duty Finder parchment card |
| `checkbox` | 2 | 21 | Amber-gold checked, dark hollow unchecked, Clear Blue checkboxes, hierarchical indented lists |
| `context-menu` | 3 | 3 | Character Select (with disabled + submenu `▷`), Player right-click, Armoury Chest, Shop |
| `dialog` | 2 | 47 | Dark standard window, System Config (`60 fps`), Clear Blue modal, Quest parchment frame |
| `dropdown-menu` | 2 | 1 | Main Menu `Character` (with keybinds & disabled items) and `Travel` popups |
| `hover-card` | 1 | 0 | Shop window with row highlight & Item Comparison popup |
| `input` | 2 | 5 | Focused gold-ring Term Filter Editor (`5/31`), Chat `/gpose` input, Market Board active input |
| `kbd` | 1 | 6 | Keybind dialog (`2`–`7` keycap pills), hotbar outlined digits, Main Menu `[Ctrl+B]` shortcuts |
| `menubar` | 0 | 1 | Controller full-screen horizontal `MAIN MENU` pill bar (`Character | Duty | ... | System`) |
| `number-field` | 1 | 3 | Market Board `Lv. 16 [+][-]` stepper, PF `Avg. Item Lv. 235 [+][-]` |
| `pagination` | 1 | 2 | Glamour Dresser `◀ ▶` + `6/200`, Party Finder `1-10`, Armoire `1-24` |
| `popover` | 2 | 1 | Patch 7.3 Say & Party Chat Bubbles, plus Chat Log channel selector popover |
| `progress` | 1 | 3 | Harvesting `Integrity` white pill bar (`3/4`), Target Bar HP, Enemy Nameplate HP |
| `radio-group` | 0 | 5 | Clear coverage in System Config (`Screen Mode`, `Frame Rate`), HUD Layout (`12x1`–`1x12`), Hotbar matrix, PF Recruitment Criteria |
| `scroll-area` | 1 | 11 | Open scrollable HUD dropdown (`Hotbar 1–10`) + scrollbars across Config, Armoire, Duty Finder, Market Board |
| `select` | 3 | 12 | Open dropdown (`Type 1: Bottom Left` / `Type 2: Centered`), Shop `Show All` + filter toggle, PF filters |
| `separator` | 0 | 1 | Hairline groove dividers across dialogs, tooltips, Aethernet, Context Menus, Party Finder |
| `sheet` | 1 | 1 | Split-pane Portraits drawer + Character Window Gear Set List side panel |
| `sidebar` | 2 | 12 | Character Config 6-icon rail + System Config 8-icon rail + Actions & Traits serif rail |
| `slider` | 2 | 3 | Group Pose enabled (lime-green) & disabled (muted olive) sliders + System Config Character Lighting |
| `spinner` | 1 | 0 | Native circular white-fade `Preparing data...` loading spinner in Backup modal |
| `switch` | 0 | 0 | See Gaps below (FFXIV uses checkboxes or segmented Mouse/Gamepad icon toggles rather than pill switches) |
| `table` | 3 | 5 | Party Finder full 904x666 table, PF Game Manual table, Market Board History & Listings |
| `tabs` | 1 | 21 | Armoire icon tabs, hexagonal beveled Config tabs with gold notch, Duty Finder, PF, Character, Keybind |
| `textarea` | 1 | 0 | Party Finder Recruitment Criteria 2-line `Comment` textarea (`1/2`, `186` chars) |
| `toast` | 1 | 0 | Center-screen translucent unspoiled-node alert ribbon + popup status text |
| `toggle-group` | 1 | 15 | Patch 7.2 `DISPLAY MODE` list/tree toggle, HUD Layout `1–4` slots, `J E D F` language toggles |
| `tooltip` | 1 | 4 | Limit Break action tooltip with orange keyword highlight; plus plain hover labels (`Display Settings`, `Gear Set List`, `History`) |

### FFXIV-Specific Categories (31)

| Category | Primary | `also_shows` | Notes |
| --- | ---: | ---: | --- |
| `banners` | 3 | 1 | Dungeon arrival (`LA NOSCEA / SASTASHA`), Patch 7.2 `QUEST ACCEPTED` & `QUEST COMPLETE` |
| `cast-bar` | 1 | 0 | Enemy interruptible cast bar (`Thunder` with pulsing red frame) + `INTERRUPTED!` |
| `character-window` | 2 | 0 | Full Profile stats + 3D model + equipment slots + Gear Set List side drawer |
| `chat-log` | 1 | 5 | Open channel popover (`Say` checked), tabs (`General` unread dot, `Battle`, `Event`), input, resize grip |
| `crafting` | 1 | 1 | Patch 7.1 Crafting Log Filter Conditions + Patch 7.2 DoH action cards (`CP` costs) |
| `currency` | 1 | 2 | Patch 7.1 redesigned Currency window (icon tabs, weekly reset timer, Poetics/Aesthetics/Heliometry) |
| `duty-finder` | 2 | 2 | Complete two-pane Dawntrail Level 100 Duty Finder (dark left pane + parchment right detail sheet) |
| `duty-list` | 0 | 2 | Cleanly visible at 1856x1040 in both `hud-overview` shots (active, completed strikethrough, quest icons) |
| `enemy-list` | 0 | 0 | See Gaps below (Game Manual Enmity List crop was `370x60`, below 400px minimum and deleted) |
| `exp-bar` | 0 | 4 | Isolated close-up in `parameter-bars/neon-parameter-bars-manual-01.jpg` (`LNC Lv6 EXP 500/1,940` + rested cyan + crescent moon) & 1856x1040 HUD overviews |
| `flytext` | 2 | 2 | Complete official specimen chart + live Monk combat (`Bootshine 417!`, `239!!`, `+ Raptor Form`) |
| `hotbar` | 2 | 3 | 12-slot Hotbar 1 with cycle chevrons, MP costs, padlock + close-up radial cooldown sweep (`77`) |
| `hud-layout` | 2 | 2 | UI Element Settings + HUD Layout Copy dialog + scrollable element dropdown |
| `hud-overview` | 2 | 1 | Matching 1856x1040 clean and officially labeled default HUD screenshots |
| `inventory` | 2 | 0 | Inventory 5x7 grid with glowing selected slot + Armoury Chest with vertical slot sidebar & context menu |
| `item-tooltip` | 1 | 1 | Side-by-side Item Comparison (`+2` green deltas, Materia slot, Ctrl HQ hint) + Orchestrion Roll obtained tooltip |
| `job-gauge` | 2 | 0 | White Mage Healing/Blood Lily Standard vs Simple Mode + UI Element Settings Simple Mode toggle |
| `limit-break` | 1 | 0 | Full 1-bar glowing gold `LIMIT BREAK` gauge above 4-player Light Party List |
| `loading-screen` | 2 | 0 | Official 1080p Dawntrail Tuliyollal & Solution Nine letterboxed artworks (no `"Now Loading"` text overlay) |
| `main-menu` | 2 | 4 | Both Mouse/Keyboard 7-medallion strip + System popup AND 1856x1040 Controller horizontal `MAIN MENU` |
| `market-board` | 3 | 2 | Zero-annotation full `Item Search` (focused input), active category search, `Search Results` + `History` |
| `minimap` | 1 | 2 | Dawntrail `Yok Tural > Urqopacha` Map window; circular compass Minimap clearly visible at 1856x1040 in `hud-overview` |
| `nameplates` | 2 | 5 | Neutral yellow vs engaged red enemy nameplates with `[A]` badge & HP bar; player nameplates in `hud-overview` & `popover` |
| `parameter-bars` | 1 | 3 | Isolated `HP 144` (green) + `MP 10000` (pink) + `EXP` bar on pure black |
| `party-list` | 2 | 5 | Social > Party Members + Config Party List tab; actual in-HUD 4-player Party List in `limit-break` & Dawntrail Lv 100 3-player Party List in `popover/neon-popover-chat-bubbles-wiki-02.jpg` |
| `server-info` | 1 | 3 | Isolated `[LT] 5:51 p.m.` clock badge; full `Balmung 1 [signal] [LT] 9:46 p.m.` in 1856x1040 `hud-overview` |
| `status-effects` | 1 | 0 | 7 active debuffs contrasting plain top (non-dispellable) vs bright white-cyan top bar (Esuna-dispellable) + timers |
| `talk-window` | 1 | 0 | Patch 7.1 Retainer/NPC dialogue choice list (`Select an option.`) — see Gaps for standard spoken NPC dialogue box |
| `target-bar` | 2 | 1 | Full Target Bar + Target-of-Target (`>> Square Enix`) + decimal HP percentage (`41.7%`) |
| `title-screen` | 2 | 3 | Dawntrail 7.1 Character Selection screen & Data Center header (`World`, `New Character`, `[ CRYSTAL ]` / `[ ELEMENTAL ]`) |
| `ui-themes` | 7 | 0 | **5 exact same-window themes** (`Dark`, `Light`, `Classic FF`, `Clear Blue`, `Clear White` on Lv 100 Paladin Actions & Traits) + Dawntrail PLL Duty Finder in `Clear White` & `Clear Green` |

---

## (b) Gaps and Weak References

The following categories have **no primary image** or **partial/weak coverage** and are the best targets for any follow-up pass (e.g., from the companion agent covering Reddit/X or live in-game captures):

1. **`enemy-list` (Enmity List) — 0 images:** The official Game Manual crop (`370x60`) failed the `>= 400px` minimum width check and was deleted. Needs a clean `>= 400px` capture showing multiple engaged enemies with colored enmity gems (green circle, yellow/orange triangle, flashing red square), enemy HP bars, and mini cast bars.
2. **`talk-window` (Spoken NPC Dialogue Box) — Partial (1 choice list, 0 speech boxes):** We have a crisp Patch 7.1 NPC/Retainer choice list (`neon-talk-window-retainer-choice-patch71-01.png`), but **no standard spoken NPC dialogue box** (the parchment-tinted or dark box anchored at bottom-center with the speaker's nameplate tab in the upper-left corner and the bouncing advance arrow in the bottom-right).
3. **`crafting` (Active Synthesis Window) — Partial (1 filter dialog, 0 active synthesis):** We have the Crafting Log filter dialog and DoH action cards (`CP` costs), but **no active Synthesis progress window** showing the `Durability` counter (`40/40`), `Progress` bar, `Quality` bar + `HQ %` readout, and `Condition` (`Normal` / `Good` / `Excellent` / `Poor`) orb.
4. **`cast-bar` (Player Cast Bar / Standard Uninterruptible Enemy Cast) — Partial (1 interruptible enemy cast):** We have a great interruptible enemy cast bar (`Thunder` with red outer pulse), but no player self-cast bar (thin metallic bronze-rimmed gold-fill bar with spell name + `1.42` numeric cast timer on the right) or standard non-interruptible yellow enemy cast bar.
5. **`loading-screen` ("Now Loading" Overlay) — Partial (art canvases only):** Our two 1080p Dawntrail images (`Tuliyollal`, `Solution Nine`) show the exact letterboxed artwork, but lack the overlaid white zone-title caption and bottom-right `"Now Loading"` spinner text.
6. **`banners` (Standard Gold "DUTY COMMENCED" / "DUTY COMPLETE" / "LEVEL UP!") — Partial:** We have the classic gold serif dungeon title banner (`LA NOSCEA / SASTASHA`) and Dawntrail 7.2 Cosmic Exploration `QUEST ACCEPTED`/`QUEST COMPLETE` banners, but not the standard gold-serif `DUTY COMMENCED` / `LEVEL UP!` banners.
7. **`title-screen` (Main Expansion Logo / Start Menu) — Partial:** We have Dawntrail Character Selection (`World`, `New Character`, Data Center), but not the main Dawntrail Title Screen (`START`, `DATA CENTER`, `MOVIES & TITLE`, `CONFIGURATION`, `EXIT`).
8. **`switch` — 0 images (Architectural note):** Vanilla FFXIV almost never uses iOS/shadcn-style sliding pill switches; boolean settings use amber square **checkboxes** everywhere, while mode switches use segmented **toggle-groups** (like the Mouse/Gamepad vertical switch in Character Configuration or `DISPLAY MODE` list/tree buttons).
9. **`toast` ("You obtain..." Loot / Notice Popups) — Partial (1 center ribbon):** We have the center-screen system toast ribbon (`You sense a level 50 unspoiled rocky outcrop...`), but no lower-right circular "Notices" popup button (Ready Check / Loot Roll / Achievement earned notice pill).
10. **`status-effects` (Player Buffs + Stance/Food) — Partial (debuffs only):** We have an excellent debuff close-up showing Esuna vs non-Esuna silhouettes; a companion capture of pointed-top green/blue player **buffs** with `m` / `s` timers would round it out.

---

## (c) Cross-UI Visual Language & Official Design System Facts

### 1. Official Typography
FFXIV uses a small, strict set of commercial typefaces embedded with custom Unicode Private Use Area (`U+E000–U+E0FF`) UI glyphs:

| Role in FFXIV UI | Typeface | Characteristics & Usage |
| --- | --- | --- |
| **Primary UI Sans-Serif** | **AXIS / AxisPro** (Type Project, Latin & CJK) | Crisp geometric-humanist sans-serif used for nearly all UI body text, menu items, chat log, item tooltips, buttons, checkboxes, tables, and nameplates. Ships with custom FFXIV Private Use Area glyphs (Gil symbol, HQ icon, star/iLvl icon, Auto-Translate green/red brackets, controller face buttons, level numerals). |
| **Condensed Window Titles** | **Trump Gothic Pro / Narrow Condensed Sans** | Tight, tall condensed sans-serif used exclusively for window title bars (`Character Configuration`, `Duty Finder`, `Actions & Traits`, `Item Search`, `Keybind`, `Harvesting`, `Aethernet`). Rendered in light silver-white `#E8E8E6` with crisp 1px dark drop shadow. |
| **HUD Parameters & Gauges** | **Miedinger / Meidinger** (Canada Type) | Wide, extended neo-grotesque uppercase sans-serif used for `HP`, `MP`, `GP`, `CP`, `LIMIT BREAK`, `PARTY`, `LIGHT PARTY`, `SOLO`, `DISPLAY MODE`, `DATA CENTER`, `LEVEL`, and HUD numeric readouts (`10000`, `142690`). |
| **Display Serif & Banners** | **Jupiter / Jupiter Pro** | Stylized fantasy display serif with distinctive flared terminals used for major zone/dungeon arrival banners (`LA NOSCEA / SASTASHA`), `LEVEL 100 PALADIN`, Actions & Traits sidebar headings (`ACTIONS`, `TRAITS`, `GENERAL`), and Market Board `SEARCH` / `CATEGORY SEARCH`. |

### 2. Official In-Game UI Themes (4 Core + Dawntrail Clear Variants)
Selectable via `System > System Configuration > Theme Settings` (documented on `na.finalfantasyxiv.com/uiguide/faq/faq-other/setting_theme.html` and Patch 6.3 / 7.x notes):

| Theme | Patch Introduced | Corner Radius & Frame Geometry | Surface Fill | Border / Trim | Primary Text |
| --- | --- | --- | --- | --- | --- |
| **Dark** *(Default)* | 2.0 ARR | Rounded (`~8px`), beveled metallic rim, ornate metallic cross `×` close button | Mottled matte charcoal `#2E2D2B` (`#4F4E4B -> #2B2A28` glossy title bar) | Brushed gold-bronze `#C7B379` highlight / `#7E6B3D` shadow + `#141312` outer stroke | Warm cream-white `#EBE6DA`, gold serif `#C8B482` |
| **Light** | 5.0 Shadowbringers | Rounded (`~8px`), beveled bronze rim, ornate cross `×` | Warm parchment-beige `#E7DEC9` (`#D5C8AC` sidebar, `#C8B99B` title bar) | Antique bronze `#8A724C` | Espresso dark brown `#2C241B` |
| **Classic FF** | 5.3 / renamed 6.3 | Rounded (`~6px`), double-lined crisp silver-white frame | Vertical royal cobalt-to-navy gradient `#2C43A8 -> #0A0D3D` | Bright silver-white `#E0E4EE` outer + `#6A7899` inner | Pure white `#FFFFFF` + pale ice-blue accents |
| **Clear Blue** | 6.3 Endwalker | Sharp rectangular (`0–2px`), flat modern glass (FFVII Remake inspired), minimal flat `×` | Translucent cerulean glass `rgba(13, 41, 77, 0.85)` | Luminous 1px sky-cyan `#58B9FF` | Pure white `#FFFFFF`, cyan-blue highlights |
| **Clear White / Green / Grey / Pink** | 7.x Dawntrail | Same sharp-cornered modern translucent glass geometry as Clear Blue | Frosted alabaster (`#E8EBEF`), forest emerald (`#0D2B22`), neutral slate, or rose glass | Matching 1px accent hairline (`#A9B3BE`, `#4BE0A8`, etc.) | Charcoal (`#22252A`) on Clear White; white on dark Clear variants |

*Note on Special Parchment Surfaces:* Even when **Dark Theme** is active, certain narrative/reward sheets retain an ornate **Parchment / Wood-Filigree** surface (`#EAE1CE` background with sculpted bronze floral corners): the right-hand **Duty Finder detail card**, **Quest Complete / Quest Accepted** dialogs, **Glamour Dresser**, and **Main Scenario Guide** ribbon.

### 3. Standard Semantic & Resource Palette (Observed from Screenshots)
- **Player HP Bar:** Bright lime-emerald gradient `#7ED957` (top) to `#4CAF28` (bottom) inside dark bronze track.
- **Player MP Bar:** Vivid rose-magenta gradient `#EC76B8` (top) to `#C43B87` (bottom); hotbar MP cost text `#FF8AE2` with black outline.
- **Party List HP/MP Bars:** Luminous pure-white core `#FFFFFF` with vivid sky-blue outer bloom `#4799FF` (not green/pink!).
- **EXP Bar:** Earned progress in warm amber-orange `#E89E28`; Rested EXP bonus extension in glowing turquoise-cyan `#38D9D9` paired with a glowing white crescent moon.
- **Limit Break Gauge:** Glowing golden-yellow energy fill `#FFE45E -> #F0A922` inside a thick metallic bronze bezel `#9B8A5E`.
- **Enemy Target / Nameplate HP:** Pale pink-white core `#FFE0E0` with crimson glow `#D93838`. Neutral/passive mob nameplates use pale cream-yellow `#FFF5B8` with `#7A5D18` glow; engaged/hostile mobs turn crimson-glowing with a red-bordered `[A]` combat letter badge.
- **Interruptible Cast Bar:** Thick pulsing fiery crimson-orange outer border `#FF3D1A` around a bright white-yellow progress bar (distinguished visually from standard yellow non-interruptible casts).
- **Role Colors (Job-Icon Tiles & Party Finder Pips):**
  - **Tank:** Royal/Cobalt Blue `#2F56A6` (PF pip `#3B6CE6`)
  - **Healer:** Emerald Green `#3B7C3B` (PF pip `#3EA84E`)
  - **DPS:** Crimson Red `#8E2C2C` (PF pip `#B83838`)
  - **Any / Unassigned:** Neutral Slate Grey `#666664`
- **Item Rarity Text Colors:** Common White `#EBE6DA`, Aetherial Pink `#E89EC8`, Dungeon/Crafted Uncommon Green `#67D975`, Rare/Tomestone/Artifact Blue `#5995FF`, Relic Purple `#B97AE8`.
- **Interactive Focus, Selection & Accent Colors (Dark Theme):**
  - **Active Checkbox / Radio / Tab Notch:** Glowing amber-gold `#F5B428` / `#F8B62D`.
  - **Active Input Focus Ring / Card Focus Glow:** Soft pale gold outer halo `#F3D88B`.
  - **Selected List Row / Hovered Menu Item:** Translucent warm amber-brown horizontal gradient `#6E5C43` fading toward transparent on the right.
  - **Slider Track Fill:** Vibrant lime-yellow-green `#95C42E` (enabled) / muted olive `#546634` (disabled).
  - **Primary Warning / Helper Text:** Soft yellow-lime `#D6E04D` or warm gold `#E6B84C`; keyword emphasis in action tooltips uses `#FFA93A`.
  - **Positive Stat Delta (Item Comparison):** Bright green `#5CE06B`.
  - **Auto-Translate Brackets:** Emerald green left bracket `[` paired with crimson red right bracket `]`.

### 4. Recurring Component Geometry & Interaction States
- **Pill Buttons:** Full-capsule border radius (`9999px`), ~24–28px height, vertical metallic specular gradient (`#666664 -> #383836`, with soft top rim highlight and subtle bottom bounce light) and 1px dark outer stroke. **Disabled** buttons drop to low-contrast flat `#323230` with `#7A7A76` text (`Apply`, `Clear Selection`, `Convert`). **Primary Gold CTA** buttons (e.g., `Recruit Members`) use a rich brushed-gold gradient (`#E2C77E -> #967736`) with dark text.
- **Hexagonal Beveled Tabs (`Character Configuration`, `Character`, `Duty Finder`, `Shop`, `Keybind`):** Angled chamfered left/right ends (`clip-path` / SVG polygon) tiled edge-to-edge. Inactive tabs are lighter metallic steel (`#5A5A58 -> #3B3B39`); the **active tab** deepens into dark charcoal (`#2C2C2A`) with a signature **glowing diagonal yellow-gold wedge notch** in its bottom-left corner.
- **Square Icon Tabs (`Currency`, `Armoire`, `Party Finder`, `Duty Finder` sub-categories):** Rounded square buttons (`~36–40px`); active state gets a bright metallic gold frame (`#E5C267`) and subtle inner glow.
- **Checkboxes & Radio Buttons:** Never use native checkmarks — an **enabled checkbox** is a dark recessed 14x14 square containing a glowing amber-gold filled inner square (`#F5B428`); an **enabled radio** is a recessed circle containing a glowing amber-gold center orb (`#F8B62D`). Unchecked/unselected controls are hollow dark recessed wells (`#1E1E1D` with `#585754` border).
- **Sliders:** Thin horizontal dark recessed track (`4–6px` tall), lime-green filled left segment (`#95C42E`), brushed metallic silver circular thumb (`14–16px` with radial specular highlight), right-aligned tabular numeric value, and (in Group Pose) circular metallic `◁` / `▷` fine-step nudge buttons.
- **Select Dropdowns:** Full-pill dark metallic trigger with a crisp left-aligned white triangle (`▶` when closed, `▼` when open). Opening drops a flat `#3A3937` rounded rectangle with 1px light bevel, soft shadow, warm amber-brown selected row highlight, and an embedded slim pill scrollbar when overflowed.
- **Context Menus & Main Menu Popups:** Matte `#383734` vertical list (`~4px` radius, 1px top/side `#5D5C58` highlight, `#141312` border, drop shadow). Disabled entries render in muted `#777672`; submenus show a right-aligned hollow triangle `▷`. Main Menu popups add a darker top title strip (`Character`, `Travel`, `System`) separated by a 1px horizontal groove.
- **Status Effect Icons (Official UI Guide Rules):**
  - **Buffs (Enhancing Effects):** Flat bottom edge, pointed upward chevron top.
  - **Debuffs (Enfeebling Effects):** Flat top edge, pointed downward chevron bottom.
  - **Esuna-Dispellable Debuffs:** Identical downward-pointed shape PLUS a glowing horizontal **white-cyan bar** across the top edge.
  - **Timers:** Displayed directly beneath each icon in crisp white outlined digits (green timer text denotes effects inflicted by the player themselves).
- **Official HUD Element Names (from Lodestone `hud-name.html` & Game Manual):**
  - `Main Scenario Guide` (top-left parchment banner + class quest subtitle)
  - `Party List` (`PARTY` / `LIGHT PARTY` / `SOLO`, numbered `1–8` with gold self-badge & cyan `L` leader badge)
  - `Basic Information` / `Server Info` (home world, unread mail count, connection bars, `[LT]`/`[ST]`/`[ET]` clock)
  - `Minimap` (circular compass bezel with `N/E/S/W`, lock, zoom `+/-`, settings gear, `X/Y` coordinates)
  - `Duty List` (right-aligned quest/objective tracker; completed objectives strike/dim with cyan checkmark)
  - `Log Window` (`General`, `Battle`, `Event` tabs + `+`/gear/`×` buttons + channel popover + diagonal resize grip)
  - `Hotbar` / `Cross Hotbar` (12x1 default, reshaped to `6x2`, `4x3`, `3x4`, `2x6`, `1x12`; radial clock-sweep recast mask + numeric timer)
  - `Parameter Bar` (`HP`, `MP`, `GP`/`CP`, weapon stance `ALL`) + `Experience Bar` (with rested bonus & crescent moon)
  - `Gear and Inventory Grid` (compact 5x5 dot-matrix fullness monitor)
  - `Main Menu` (7 circular crimson-and-gold medallions: Character, Duty, Logs, Travel, Party, Social, System `XIV`)
  - `Gil` (currency readout with gold coin icon)
  - `Target Bar` / `Focus Target Bar` / `Enmity List` / `Progress Bar` (Cast Bar) / `Limit Break Gauge` / `Job Gauge` (Standard & Simple Mode)

---

## (d) Implementation Notes for AllaganUI (CSS/SVG + React/shadcn)

1. **Dual-Layer Window Border Recipe (Dark Theme):** Replicating FFXIV's signature window chrome in CSS works cleanly with a 3-layer border stack: `border: 1px solid #141312; box-shadow: inset 0 0 0 1px #B8A369, inset 0 1px 0 1px #E2D19C, 0 8px 24px rgba(0,0,0,0.65);` over a subtly noisy radial/vertical charcoal background (`#32312F` -> `#272624`) and `border-radius: 8px`.
2. **Theme Tokens as a Single `data-ffxiv-theme` Switch:** Because `Dark`, `Light`, `Classic FF`, and `Clear Blue`/`Clear White`/`Clear Green` share identical layout geometry and differ mainly in `--radius` (`8px` fantasy bevel vs `2px` Clear glass), surface backdrop-blur/opacity, border rim tokens, and close-button glyph (ornate cross SVG vs minimalist `×`), AllaganUI can expose all themes cleanly via CSS custom properties on a single root wrapper.
3. **Hexagonal Tabs with Gold Notch:** Build FFXIV's signature beveled tabs using an SVG border/clip-path or pseudo-element chamfer, with an absolutely positioned `45deg` glowing amber wedge (`#F5B428` with `filter: drop-shadow(0 0 3px #F5B428)`) in the active tab's bottom-left corner.
4. **Text Legibility Over Game Scenes (HUD Widgets):** Nearly every floating HUD widget (Hotbar keybinds, Party List names/HP, Target Bar, Server Info, Flytext, Status timers) relies on **colored outer glow / halo drop shadows** rather than solid opaque backgrounds (`text-shadow: 0 0 4px <glowColor>, 0 1px 2px rgba(0,0,0,0.9)`). Preserving exact glow hues (electric blue `#4799FF` on Party List bars, crimson `#D93838` on enemy Target/Nameplate, warm gold `#8A6E35` on Clock/Toasts) is what makes FFXIV HUD widgets immediately recognizable.
5. **Custom Status Icon Masking:** Use two reusable SVG `clip-path` polygons (pointed-top pentagon for buffs; pointed-bottom pentagon for debuffs) plus a conditional glowing top bar (`#E8FAFF` with `#42C6FF` glow) prop `dispellable={true}` for Esuna-cleansable debuffs.
6. **Note on Guide Highlights:** A subset of screenshots from the official Square Enix UI Guide (`na.finalfantasyxiv.com/uiguide/`) include Square Enix's thin magenta tutorial callout rectangles highlighting a specific control; these are purely editorial overlays and NOT part of the in-game UI. Zero-annotation screenshots from Patch 7.0–7.3 Notes and Console Games Wiki are flagged in `manifest.neon.json` descriptions for pixel-clean border verification.
