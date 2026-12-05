# 5-in-1 Notion Profiler & Bio Studio: POV reel + README kit

## 1. POV Mascot Reel (24 seconds, vertical 1080x1920)

**Bida:** Mochi, ang white fur ball na may peach bow at front-desk badge (ang receptionist pet ng app).
**Opsyonal na cameo:** Sesame (ang gray hype mascot) sa pinakadulo, humihikab, para konektado sa TikTok at IG.
**POV line (caption ng post, walang hashtag):**
`POV: ang bio mo ay iba-iba sa 5 platforms. Isang page na lang, 5 bios na.`

### Hook (0:00 to 0:02)
- **Visual:** magulong desk. 5 browser tabs na nakabukas, mga sticky note na may links, at limang bio na magkakaiba ang haba. Nakatingin si Mochi sa camera, walang reaksyon, parang pagod na receptionist.
- **On-screen text (malaki, gitna):** `POV: 5 platforms, 5 different bios`
- **Audio:** record-scratch, tapos mahinang lo-fi beat.
- **VO (flat, nakakatawa):** "Bakit iba ang bio mo... sa bawat app."

### Shot-by-shot
| Oras | Visual | On-screen caption | Audio / VO |
|---|---|---|---|
| 0:00 to 0:02 | Hook sa itaas | `POV: 5 platforms, 5 different bios` | Record-scratch + VO |
| 0:02 to 0:06 | Mabilis na cut ng 5 profile (Facebook, Instagram, TikTok, LinkedIn, Ko-fi). May typo, putol na link, magkaibang tono. Pumipikit si Mochi at humihinga nang malalim. | `copy, paste, fix, repeat` | Keyboard clicks, mabilis |
| 0:06 to 0:09 | Pinindot ni Mochi ang isang malaking button. Nawawala ang kalat (whoosh), at lumilitaw ang malinis na `index.html` ng Bio Studio. | `Plot twist: 1 page, 5 bios` | "Ding!" + whoosh |
| 0:09 to 0:15 | Screen recording: nagta-type ng bio nang isang beses. Nag-tap si Mochi sa 5 tab ng live preview, isa-isa (Facebook, Instagram, TikTok, LinkedIn, Ko-fi). Bawat tap ay may paw "boop". | `Type once. Preview all 5.` | Ding sa bawat tab |
| 0:15 to 0:19 | Mabilis na montage: counter na `33 features`, `33 custom ideas`, `33 receptionist pets` (nagpapalit ng sombrero si Mochi), tapos ang animated background at ang JSON theme import/export. | `33 features · 33 ideas · 33 pets` | Beat drop, mabilis |
| 0:19 to 0:22 | Lumilitaw ang kumikislap na promo bar sa ibaba. Tinuturo ito ni Mochi gamit ang paw. | `Gusto mo ng support? Ko-fi lang.` | VO: "Subukan mo. Ko-fi na lang kung nagustuhan mo." |
| 0:22 to 0:24 | End card: HandleVault logo, ang pangalang "5-in-1 Notion Profiler & Bio Studio", kumakaway si Mochi. Sa kanto, humihikab si Sesame (opsyonal). | `POV: sa wakas, pareho na ang bio mo kahit saan` | Tahimik na beat, "pop" |

### Direksyon at tips
- Panatilihin ang mga text sa gitna at itaas para hindi matakpan ng mga button ng TikTok at IG.
- Gamitin ang 3-segundong panuntunan: ang unang cut ay dapat may kalat na kita agad, bago ang kahit anong paliwanag.
- I-record ang screen sa 1080 na lapad, at i-zoom sa preview kapag nagpapalit ng tab.
- Ang mga bilang (33, 33, 33) at ang 5 platform ay galing sa app mo. Huwag magdagdag ng ibang feature sa video na wala sa app.
- Huwag gumamit ng opisyal na logo ng Facebook, Instagram, TikTok, o LinkedIn. Pangalan lang o simpleng icon.

## 2. README visual assets

**Mga file:**
- `profiler-5in1-showcase.svg`: ang diagram (kumikislap ang promo bar at gumagalaw nang bahagya ang mga card kapag binuksan sa browser).
- `profiler-5in1-showcase.png` (1280x640): ang static na bersyon. Ito ang ligtas na gamitin sa README.

**Saan ilalagay:** gumawa ng folder na `assets/` sa repo, ilagay ang dalawang file doon, at idikit ang snippet sa ibaba, sa ilalim ng pamagat ng README.

### Eksaktong Markdown snippet (PNG, inirerekomenda)
```md
<p align="center">
  <img src="./assets/profiler-5in1-showcase.png" alt="5-in-1 Notion Profiler & Bio Studio: type your bio once and preview it for Facebook, Instagram, TikTok, LinkedIn and Ko-fi" width="900" />
</p>
```

### Bersyon na SVG (may galaw)
```md
<p align="center">
  <img src="./assets/profiler-5in1-showcase.svg" alt="5-in-1 Notion Profiler & Bio Studio showcase" width="900" />
</p>
```

### Opsyonal: Mermaid diagram na text lang (gumagana nang walang image file)
````md
```mermaid
flowchart LR
  A[Type your bio once] --> B[Live preview]
  B --> C[Facebook]
  B --> D[Instagram]
  B --> E[TikTok]
  B --> F[LinkedIn]
  B --> G[Ko-fi]
  A --> H[JSON theme import / export]
```
````

### Mabilis na tip para sa README
- Case-sensitive ang mga path sa GitHub, kaya `./assets/profiler-5in1-showcase.png` ang eksaktong pangalan.
- Gamitin ang `width`, hindi ang `height`, para hindi madistort ang larawan sa phone.
- Panatilihin ang `alt` text, para may basa kahit hindi lumabas ang larawan.
- Kung hindi gumagalaw ang SVG sa ibang viewer, PNG ang lalabas, kaya ligtas pa rin.

## 3. AI image generation prompts (opsyonal, para sa high-res)

Magdagdag ng text sa editor pagkatapos. Madalas sablay ang letra na ginagawa ng AI.

**A. README banner / mockup (2:1, 1280x640)**
```
Clean flat 2D web-app mockup banner, wide 2:1 landscape. A rounded "bio editor" window on the left with a red title bar and a few text lines, connected by a green line to five small profile cards in a row on the right, each with a generic avatar circle, text lines and a pill button. Cute red and yellow-green color palette on a soft cream background, pill-shaped buttons, rounded corners, friendly modern style. A small white fuzzy ball mascot with a peach bow and a front-desk badge sits on the corner of the editor. A thin red-to-green promo bar runs along the bottom. No real social media logos, no readable text, no watermark, high resolution.
```
**Negative prompt:** `real brand logos, photo realism, clutter, dark background, extra fingers, watermark, garbled text`

**B. Mochi mascot sheet (1:1)**
```
Cute mascot character sheet of Mochi, a round white fuzzy ball with tiny dot eyes, soft peach cheeks, a peach bow on top and a small red front-desk badge. Three poses: waving hello, pointing down at a button, and sitting behind a tiny reception counter. Flat 2D illustration, thick soft outlines, cream background, cute red and yellow-green accents. Friendly, slightly chaotic-cute receptionist energy. No text, no watermark.
```

**C. Reel cover (9:16, 1080x1920)**
```
Vertical cover image, messy desk with five browser windows and sticky notes scattered everywhere, and in the center a deadpan white fuzzy ball mascot with a peach bow staring at the camera. Bright cute red and yellow-green accents, cream background, flat 2D style. Leave the top third empty for a big caption. No real logos, no readable text, no watermark.
```
