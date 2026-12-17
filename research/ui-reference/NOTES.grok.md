# FFXIV UI reference notes (player screenshots)

55 images, looked at one by one before they were filed. Sources are Reddit (r/ffxiv HUD threads and direct i.redd.it uploads) and Imgur albums linked from those threads. Nothing here is from the Lodestone, the official UI guide, or a wiki. Another pass covered those.

Screenshots are reference only. The registry redraws every control in CSS and SVG.

Several files are crops of a larger shot so a single control is readable. The manifest names the parent. Red boxes and arrows on the crafting log and the Duty Menu are player annotations, not chrome.

## (a) Images per category

Primary folder (one image, one folder):

| Category | Count |
| --- | --- |
| hud-overview | 12 |
| hud-layout | 10 |
| hotbar | 3 |
| job-gauge | 3 |
| ui-themes | 3 |
| alert-dialog | 2 |
| dialog | 2 |
| inventory | 2 |
| market-board | 2 |
| table | 2 |
| button | 1 |
| character-window | 1 |
| chat-log | 1 |
| checkbox | 1 |
| context-menu | 1 |
| crafting | 1 |
| duty-finder | 1 |
| enemy-list | 1 |
| flytext | 1 |
| item-tooltip | 1 |
| main-menu | 1 |
| parameter-bars | 1 |
| party-list | 1 |
| target-bar | 1 |

Seen inside another image, not filed as their own folder: radio-group (Clear Blue theme page), select (HUD Layout "Current UI Element"), tabs (inventory, character, chat, market, Duty Menu), tooltip (the one-word "Astrologian" tip on the job list), hover-card (the weapon tooltip is the item hover card), scroll-area (market price list), card (V&C reward inset and the duty portrait), badge (Party Finder `[Loot]` / `[Practice]` tags, role icons), avatar (duty portrait, job icons), kbd (letters and F-keys drawn in the corner of hotbar slots), limit-break, exp-bar, currency (gil), server-info (server name plus local and Eorzea clocks), nameplates, banners (the "To be continued..." MSQ plaque and the "Allagan teleporter activates" line), duty-list, status-effects (empty buff sockets on the party list only).

## (b) Gaps

No usable shot, or only an empty labelled box:

- **switch**, **slider**, **number-field**, **textarea**, **sheet**, **popover**, **dropdown-menu** as its own menu (the inventory title-bar menu is the closest), **menubar**, **separator**, **accordion**, **spinner**, **pagination** beyond the materia page numbers, **sidebar** beyond the System Configuration icon rail and the character job columns.
- **cast-bar** mid-cast. Progress Bar is an empty labelled rectangle in the layout editor and was never caught filling.
- **status-effects** with a timer on the icon. Party rows show the empty sockets only.
- **talk-window** (NPC dialogue and the choice list). The chat log has a Talk tab, not the dialogue box.
- **loading-screen**, **title-screen**.
- **toast** as the "You obtain..." banner. The closest is the centered duty callout in the Syrcus 4K shot.
- **Light theme** on an ordinary window. Parchment in this set is the special duty card and the V&C book, which use that skin even when the rest of the HUD is dark. **Clear Blue** is one System Configuration crop with a meme beside it. **Classic FF** is the roulette status popup and one ultrawide HUD Layout dialog.
- **English Duty Finder** (the normal list, not V&C and not the ready card). Party Finder rows stand in for the list treatment, and they are soft and cropped.
- A second **party list** at full resolution. The 8-man crop is 420px wide. The 4K Syrcus shot is the sharp alliance list.

Left out on purpose: memes (Bleach role icons, Party Finder comic, Toy Story market joke), a DelvUI-style blue party frame on an ultrawide map shot, a corrupt PNG, and crops under 400px wide. One housing HUD is kept and marked `modded: true` because of a dot-matrix "FULL" graph beside the menu. The rest of that frame is default.

## (c) Visual language

**Type.** Window titles are a small-caps serif, white, slightly tracked out ("HUD Layout", "Duty Menu", "Inventory"). Lists, chat, and button labels are a humanist sans. Numbers on HP, MP, and flytext are a white serif with a hard dark outline. Nobody in these posts names the face. It is a Square Enix UI font, not a family you can drop in. A Trajan-style face for titles and a plain grotesk for body is only an approximation.

**Panels.** Default Dark fill is charcoal, about `#1c1e22` to `#2a2d31`, with a 1px gold edge around `#c6a15a` and small gold knots at the corners. Corners are chamfered, not round. Windows are very slightly translucent in layout mode. The close control is a gold X or a gold gear in the title bar.

**Gold primary vs grey button.** The ordinary button (Leave, Yes, No, Save, Default) is a wide pill, grey vertical gradient roughly `#5c5f64` to `#3a3d42`, gold hairline, white centered label. The one strong primary in the set is "Register for Duty": a bright gold gradient with dark brown text. Selected HUD-layout slots use that same gold fill. Unselected slots stay dark metal.

**Checks and radios.** A checkbox is a small gold square. Checked, it holds a dark tick. Unchecked, it is an empty gold stroke (the Duty checkbox in the labelled layout). The Clear Blue theme page uses a round radio with a gold dot for the selected theme.

**Tabs.** Active text tab: lighter bar and a gold underline ("Items", "Classes/Jobs", "Functions"). The DoW/DoM control is a two-part pill, the active half gold. Materia pages use an orange rounded square behind the current number.

**Resources.** HP is a glossy green capsule, about `#3ecf4a`, label and value inside the bar. MP is glossy pink, about `#e4549a`. The enmity tag "ALL" (French "TOUS") is a small orange chip above the HP bar. The experience line is a thin yellow-green rule under the job name. Limit break is three chevrons, empty blue-grey, filling gold. Old tooltips (2018) still show a blue TP bar of 1000. Dawntrail shots do not.

**Roles.** Tank icons and bars lean blue, healer green, DPS red or bronze. Party Finder duty icons use the same three crystals. These colors are independent of the window theme.

**Hotbar slot.** Rounded square, dark bezel, art inset. Keyboard slots put the key in the top-left in small white type. Recast is a white number on the icon. Blue Mage adds the MP cost at the bottom-right; that cost is vanilla for BLU only. Controller bars are two wings labelled L2 and R2, with "SET n" and an R1 glyph in the middle, and a padlock when the bar is locked.

**Party list and nameplates.** No panel. Job icon, level, white name, thin HP bar, then round buff sockets. Nameplates in the world put the title in guillemets: `Kitsura Prime «Otter»`.

**Themes.** Dark is the steel/gold window above. Classic FF replaces the window fill with an opaque navy-to-cerulean gradient and leaves hotbars, gauges, and the editor grid alone. Clear Blue is that blue at low opacity so the world shows through. Duty Ready and the V&C book are a third skin: cream parchment and thick filigree, used for those flows specifically.

**Locale.** Two Dawntrail gauges are the French client: PV/PM instead of HP/MP, TOUS instead of ALL, Nv instead of Lv, MNO for Machinist. Chrome matches the English shots.

## (d) Recreation notes

- Build the window, the button, the checkbox, and the hotbar slot first. Almost every FFXIV window is those four plus a serif title.
- The HUD Layout dialog is the style guide for the rest of the system windows: slot pills, gold checkboxes, the recessed select, Default All / Default / Save. `grok-hud-layout-dialog-02.png` is the close crop. `grok-hud-layout-labeled-04.png` is the list of every HUD element name the game itself uses. `grok-hud-overview-crystarium-08.png` is that same layout with the names turned off.
- Measure against `grok-hud-overview-viper-kugane-01.png` (3840x2160) when a slot or the minimap needs a real size. The Costa ultrawide shot is the same chrome with half the elements hidden.
- Item tooltip structure is in `grok-item-tooltip-weapon-01.jpg`: rarity tags, name, weapon stats, item level bar, yellow restriction line, bonus columns, materia sockets, condition block, red "Unsellable / Market Prohibited". It is Stormblood (it still has TP). Do not copy TP into a Dawntrail parameter bar.
- Party Finder purpose colors are orange for `[Loot]` and green for `[Practice]`. Item names in the market list are green.
- Do not copy red annotation strokes, the "FULL" pixel graph, or the meme halves of the theme shot and the Party Finder tag shot.
- Empty labelled boxes in the layout editor (Enemy List, Progress Bar, Focus Target Bar, Status Info) are still useful: they give the footprint even when the widget is blank.

## Five references to open first

1. `hud-layout/grok-hud-layout-labeled-04.png` — every HUD element named by the game.
2. `hud-overview/grok-hud-overview-viper-kugane-01.png` — 4K Dawntrail HUD for scale.
3. `item-tooltip/grok-item-tooltip-weapon-01.jpg` — full item tooltip next to the inventory.
4. `dialog/grok-dialog-duty-menu-02.png` — buttons, yellow warnings, checkboxes, portrait card.
5. `parameter-bars/grok-parameter-bars-hp-mp-01.png` — HP green, MP pink, ALL tag, isolated.
