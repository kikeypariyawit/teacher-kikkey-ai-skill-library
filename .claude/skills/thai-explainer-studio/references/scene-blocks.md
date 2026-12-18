# Scene blocks

Scene shape in `episode.json`:
```json
{"id": "s07", "type": "bars", "dur": {"th": 9.2, "en": 8.1}, "chapter": {"th": "...", "en": "..."},
 "sources": ["boi2025"], "vo": {"th": "...", "en": "..."}, "mascot": {"pose": "talk", "side": "right"},
 "bespoke": false, "props": { ... }}
```
`L` = `"text"` or `{"th","en"}`. `mascot` adds the host in a corner. Don't use it on full-width blocks (points, compare, map), where it covers content.
Blocks keep the bottom ~180 px clear for captions.

| type | use for | props |
|---|---|---|
| `hook` | first 5–10 s: the contradiction | `kicker?, question, left?:{label,value}, right?:{label,value}, at?` (seconds when chips land) |
| `title` | chapter break (dark card) | `num?, title, sub?` |
| `number` | one striking figure counting up | `value, from?, prefix?, suffix?, decimals?, label, note?, color?` |
| `receipt` | cost per unit line by line, then a profit stamp | `title, items:[{label,amount}], price?, decimals?, totalLabel?, priceLabel?, profitLabel?, secret?` |
| `flow` | "where does ฿X go": one bar splits into parts | `title, total, parts:[{label,amount,color?}], decimals?` |
| `bars` | ranking/comparison of values | `title, unit?, bars:[{label,value,highlight?}], sort?, decimals?, note?` (≤ 7 bars) |
| `line` | trend over time | `title, unit?, points:[{x,y}], min?, decimals?, note?` |
| `compare` | A vs B in two columns | `left:{title,rows[],icon?,color?}, right:{…}, vs?` |
| `map` | where: mainland SE Asia, zoom + pins | `title?, focus?:'TH'|'LA'|'KH'|'MM'|'MY'|'VN', zoom?, center?:{lon,lat}, pins:[{lon,lat,label,value?}]` |
| `timeline` | history, 2–6 events | `title?, events:[{year,label}]` |
| `fact` | a quote or statistic with its source on screen | `quote, by?, source?` |
| `points` | 2–4 reasons/mechanisms as cards | `title, items:[{icon?,title,text?}], focus?` (index to spotlight while explaining one) |
| `host` | the host talks: aside, joke, recap | `line, pose?` |
| `vote` | end screen: viewers pick the next episode in comments (right side kept clear for YouTube end-screen elements) | `title, options:[L,L], cta` |
| `custom` | **bespoke** episode-specific scene | `component:"Name", …` (register in `src/custom/index.ts`) |

Icons: `coin store clock people truck chart tag question cup house phone bolt` (`src/components/Icon.tsx`, add more there).
Host poses: `idle talk wave think shock point happy`. The host "บิล" is an original receipt-paper character (`src/components/Mascot.tsx`). Redraw it there to rebrand. Its mouth follows the real voice loudness when a voice file exists.

## Re-using a block several times in a row
To explain mechanism 1, 2, 3, use `points` three times with `focus: 0/1/2`, but put a different scene between them (the checker warns on 3 identical types in a row).

## Writing a bespoke scene (≥ 30% of runtime)
- Create `src/custom/<Ep><Thing>.tsx`, draw the story's own object in SVG (the shop, the product, the machine, the process), animate with `useIn`, `useProgress`, `stagger` from `src/lib/anim.ts`, text with `<Txt>`, colours from `useTheme()`, text through `useT()`.
- Register it in `src/custom/index.ts`, then use `{"type":"custom","bespoke":true,"props":{"component":"<Name>",…}}`.
- One bespoke component can serve several scenes with different props, but it must belong to this story.
- Good bespoke ideas: a cutaway of the shop, a day-in-the-life clock of a vendor, the product exploding into its cost parts, a queue simulation, a mini city where branches pop up.

## Layout rules
- Canvas 1920×1080. Safe text ≥ 34 px. Thai headlines use Prompt 700/900; body uses IBM Plex Sans Thai.
- Thai line height ≥ 1.28 (tall vowels and tone marks). `<Txt>` already sets this and breaks only between words.
- Max ~12 words of on-screen text per scene. The voice carries the detail; the screen shows numbers and objects.
