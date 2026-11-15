/* Little English Test Lab — picture library.
 * Every picture is a flat SVG drawn in a 100×100 box, so it can be used alone
 * (option cards) or placed into a scene. Colour-able pictures take a colour
 * name as their first argument. No external images are used.
 */
(function () {
  const L = (globalThis.LETL = globalThis.LETL || {});
  const INK = '#2B2D42';
  const COLOURS = {
    red: '#E63946', blue: '#3A86FF', yellow: '#FFD23F', green: '#3BB273',
    pink: '#FF7EB6', orange: '#FF9F1C', purple: '#9B5DE5', brown: '#A0673F',
    black: '#3A3B44', white: '#FFFFFF', grey: '#B8BCC6', plain: '#FFFFFF'
  };
  const col = (c, d) => COLOURS[c] || c || COLOURS[d] || d || '#FFFFFF';
  const SW = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, f) => `<path d="${d}" fill="${f || 'none'}" ${SW}/>`;
  const c = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f || 'none'}" ${SW}/>`;
  const e = (cx, cy, rx, ry, f) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f || 'none'}" ${SW}/>`;
  const r = (x, y, w, h, rx, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f || 'none'}" ${SW}/>`;
  const dot = (cx, cy, rr) => `<circle cx="${cx}" cy="${cy}" r="${rr || 2.8}" fill="${INK}"/>`;
  const ln = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="${w || 3}" stroke-linecap="round"/>`;
  const thick = (d, f, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const PINK = '#FFB3CF', CREAM = '#F6E3C6', GLASS = '#CFE8FF', WOOD = '#C98B55', DARK = '#4A4E5A';

  const I = {};

  /* ---------- animals ---------- */
  I.cat = (cl) => { const f = col(cl, 'orange'); return [
    p('M66 84 Q92 82 86 56 Q84 49 79 53 Q85 74 64 76 Z', f),
    e(50, 72, 22, 17, f), c(50, 42, 18, f),
    p('M35 35 L35 17 L47 28 Z', f), p('M65 35 L65 17 L53 28 Z', f),
    dot(43, 40), dot(57, 40), p('M47.5 46 L52.5 46 L50 49 Z', INK),
    p('M50 49 Q47 53 44 51'), p('M50 49 Q53 53 56 51'),
    ln(31, 45, 41, 46, 2), ln(31, 50, 41, 49, 2), ln(69, 45, 59, 46, 2), ln(69, 50, 59, 49, 2),
    e(41, 88, 7, 4.5, f), e(59, 88, 7, 4.5, f)].join(''); };

  I.dog = (cl) => { const f = col(cl, 'brown'); return [
    p('M70 70 Q88 62 84 50'), e(52, 74, 22, 15, f),
    r(36, 80, 9, 12, 4, f), r(56, 80, 9, 12, 4, f),
    c(50, 42, 17, f),
    p('M36 30 Q22 30 25 52 Q31 57 37 46 Z', DARK), p('M64 30 Q78 30 75 52 Q69 57 63 46 Z', DARK),
    e(50, 50, 9, 7, CREAM), e(50, 46.5, 4, 3, INK), dot(43, 38), dot(57, 38),
    p('M50 50 L50 54 M46 55 Q50 58 54 55')].join(''); };

  I.fish = (cl) => { const f = col(cl, 'orange'); return [
    p('M16 50 Q38 24 66 42 L86 28 L86 72 L66 58 Q38 76 16 50 Z', f),
    p('M44 38 Q50 28 58 36'), p('M52 36 Q57 50 52 64'),
    c(30, 46, 4.5, '#fff'), dot(31, 46, 2.2), p('M22 56 Q26 58 30 56')].join(''); };

  I.bird = (cl) => { const f = col(cl, 'blue'); return [
    p('M26 54 L10 44 L13 60 Z', f), e(48, 58, 24, 19, f), c(66, 40, 13, f),
    p('M78 37 L91 41 L78 46 Z', '#FF9F1C'), dot(69, 37),
    p('M34 54 Q46 46 56 58 Q46 68 34 60 Z', '#fff'),
    ln(44, 77, 42, 88), ln(54, 77, 56, 88), ln(38, 88, 46, 88), ln(52, 88, 60, 88)].join(''); };

  I.duck = (cl) => { const f = col(cl, 'yellow'); return [
    p('M16 60 L10 50 L26 55 Z', f),
    p('M14 62 Q16 86 50 86 Q84 86 84 64 Q84 52 72 54 Q66 56 60 56 L58 50 Q46 54 30 56 Q16 56 14 62 Z', f),
    c(68, 38, 14, f), p('M78 40 Q93 40 92 46 Q86 51 78 48 Z', '#FF9F1C'), dot(71, 35),
    p('M34 66 Q48 58 60 70 Q48 78 34 72 Z', f)].join(''); };

  I.frog = (cl) => { const f = col(cl, 'green'); return [
    p('M24 74 Q10 84 22 90 L38 86', f), p('M76 74 Q90 84 78 90 L62 86', f),
    e(50, 62, 32, 22, f), c(34, 38, 10, f), c(66, 38, 10, f),
    c(34, 38, 5, '#fff'), dot(34, 38, 2.4), c(66, 38, 5, '#fff'), dot(66, 38, 2.4),
    p('M34 62 Q50 74 66 62'), `<circle cx="28" cy="58" r="3.5" fill="${PINK}"/>`, `<circle cx="72" cy="58" r="3.5" fill="${PINK}"/>`].join(''); };

  I.rabbit = (cl) => { const f = col(cl, 'white'); return [
    e(40, 22, 6.5, 18, f), e(60, 22, 6.5, 18, f),
    `<ellipse cx="40" cy="22" rx="3" ry="12" fill="${PINK}"/>`, `<ellipse cx="60" cy="22" rx="3" ry="12" fill="${PINK}"/>`,
    c(72, 80, 6, f), e(50, 78, 20, 15, f), c(50, 48, 16, f),
    dot(44, 45), dot(56, 45), p('M48 51 L52 51 L50 53.5 Z', PINK),
    r(47.5, 55, 5, 5, 1, '#fff'), ln(33, 50, 42, 51, 2), ln(67, 50, 58, 51, 2)].join(''); };

  I.mouse = (cl) => { const f = col(cl, 'grey'); return [
    p('M20 74 Q8 74 10 86 Q14 94 26 90'),
    p('M20 74 Q24 48 52 46 Q76 46 84 68 Q86 76 76 78 L28 78 Q20 78 20 74 Z', f),
    c(56, 42, 11, f), `<circle cx="56" cy="42" r="5.5" fill="${PINK}"/>`,
    dot(70, 58), c(86, 69, 3, PINK), ln(80, 64, 92, 60, 2), ln(80, 68, 93, 69, 2)].join(''); };

  I.pig = (cl) => { const f = col(cl, 'pink'); return [
    p('M30 34 L26 16 L42 27 Z', f), p('M70 34 L74 16 L58 27 Z', f),
    c(50, 52, 27, f), e(50, 61, 12, 9, PINK), dot(45.5, 61, 2.4), dot(54.5, 61, 2.4),
    dot(40, 46), dot(60, 46)].join(''); };

  I.cow = () => [
    p('M32 28 Q24 20 28 12'), p('M68 28 Q76 20 72 12'),
    e(22, 40, 10, 5, '#fff'), e(78, 40, 10, 5, '#fff'),
    r(29, 24, 42, 50, 20, '#fff'),
    `<path d="M33 30 Q42 26 44 36 Q40 44 33 40 Z" fill="${INK}"/>`, `<path d="M60 26 Q68 28 67 38 Q60 38 58 32 Z" fill="${INK}"/>`,
    e(50, 68, 17, 11, '#FFC2D1'), dot(44, 68, 2.4), dot(56, 68, 2.4), dot(41, 46), dot(59, 46)].join('');

  I.bee = () => [
    e(42, 30, 11, 14, '#DDF1FF'), e(60, 30, 11, 14, '#DDF1FF'),
    p('M18 60 L8 60', INK), e(46, 60, 28, 19, '#FFD23F'),
    `<path d="M36 43 Q32 60 36 77" stroke="${INK}" stroke-width="7" fill="none"/>`,
    `<path d="M52 41 Q48 60 52 79" stroke="${INK}" stroke-width="7" fill="none"/>`,
    c(78, 56, 11, DARK), c(81, 53, 3, '#fff'), p('M76 46 Q74 36 68 34'), p('M82 46 Q86 36 92 36')].join('');

  I.snake = (cl) => { const f = col(cl, 'green'); return [
    thick('M12 80 Q30 92 46 78 Q60 64 46 54 Q32 44 46 32 Q58 22 70 30', f, 12),
    e(76, 30, 11, 8.5, f), dot(79, 27, 2.2),
    `<path d="M86 31 L95 31 M91 31 L95 27 M91 31 L95 35" stroke="#E63946" stroke-width="2.5" fill="none" stroke-linecap="round"/>`].join(''); };

  I.fox = (cl) => { const f = col(cl, 'orange'); return [
    p('M50 80 L20 42 L24 14 L40 32 L60 32 L76 14 L80 42 Z', f),
    p('M50 80 L30 52 Q42 54 50 64 Q58 54 70 52 Z', '#fff'),
    p('M28 24 L30 34 L36 30 Z', INK), p('M72 24 L70 34 L64 30 Z', INK),
    dot(40, 47), dot(60, 47), c(50, 77, 4, INK)].join(''); };

  I.goat = () => [
    thick('M40 32 Q34 14 22 16', '#C9A27E', 5), thick('M60 32 Q66 14 78 16', '#C9A27E', 5),
    e(26, 40, 11, 5, '#EFEFEF'), e(74, 40, 11, 5, '#EFEFEF'),
    p('M36 32 Q50 26 64 32 L62 66 Q50 78 38 66 Z', '#F4F4F4'),
    p('M44 74 L50 92 L56 74', '#DDDDDD'), dot(43, 44), dot(57, 44), dot(46, 64, 2), dot(54, 64, 2)].join('');

  I.bat = (cl) => { const f = col(cl, 'purple'); return [
    p('M50 46 Q34 30 6 38 Q13 47 11 57 Q20 52 25 60 Q32 52 38 61 Q43 53 50 56 Z', f),
    p('M50 46 Q66 30 94 38 Q87 47 89 57 Q80 52 75 60 Q68 52 62 61 Q57 53 50 56 Z', f),
    p('M43 40 L42 28 L48 36 Z', f), p('M57 40 L58 28 L52 36 Z', f),
    e(50, 50, 9, 13, f), c(46, 46, 2.2, '#fff'), c(54, 46, 2.2, '#fff')].join(''); };

  I.bear = (cl) => { const f = col(cl, 'brown'); return [
    c(33, 25, 8, f), c(67, 25, 8, f), e(50, 74, 22, 18, f), e(50, 77, 12, 10, CREAM),
    e(30, 70, 7, 11, f), e(70, 70, 7, 11, f), c(50, 40, 18, f),
    e(50, 47, 9, 7, CREAM), e(50, 44.5, 3.5, 2.8, INK), dot(43, 36), dot(57, 36),
    e(40, 90, 8, 5, f), e(60, 90, 8, 5, f)].join(''); };

  I.teddy = (cl) => { const f = col(cl, '#C68B59'); return [
    c(33, 22, 8, f), c(67, 22, 8, f), `<circle cx="33" cy="22" r="3.5" fill="${PINK}"/>`, `<circle cx="67" cy="22" r="3.5" fill="${PINK}"/>`,
    e(50, 72, 21, 18, f), e(50, 75, 11, 10, CREAM),
    e(28, 68, 7, 10, f), e(72, 68, 7, 10, f), c(50, 38, 17, f),
    e(50, 45, 8, 6, CREAM), e(50, 42.5, 3.2, 2.5, INK), dot(43, 34), dot(57, 34),
    p('M40 55 L50 59 L40 63 Z', '#E63946'), p('M60 55 L50 59 L60 63 Z', '#E63946'),
    c(40, 89, 8, f), c(60, 89, 8, f)].join(''); };

  I.hen = () => [
    p('M26 56 L10 40 L16 60 Z', '#fff'),
    p('M24 60 Q24 38 50 42 Q58 26 70 32 Q78 40 72 50 Q84 58 76 74 Q64 88 44 84 Q24 80 24 60 Z', '#fff'),
    p('M60 30 Q61 20 66 26 Q70 18 73 30', '#E63946'), p('M76 40 L88 44 L76 48 Z', '#FF9F1C'),
    p('M74 50 Q78 58 72 58', '#E63946'), dot(68, 38), p('M38 62 Q50 56 60 66'),
    ln(44, 84, 42, 94), ln(56, 84, 58, 94)].join('');

  I.sheep = () => [
    r(34, 74, 6, 16, 2, DARK), r(58, 74, 6, 16, 2, DARK),
    c(34, 56, 13, '#fff'), c(50, 48, 14, '#fff'), c(64, 56, 13, '#fff'), c(42, 68, 12, '#fff'), c(58, 68, 12, '#fff'), c(28, 66, 9, '#fff'),
    e(78, 52, 10, 12, DARK), e(70, 44, 6, 3.5, DARK), c(80, 49, 2.2, '#fff')].join('');

  I.bug = () => [
    p('M34 38 Q30 26 24 24'), p('M44 36 Q46 24 52 22'),
    c(36, 44, 10, DARK), e(56, 58, 28, 24, '#E63946'), ln(50, 34, 62, 82),
    dot(46, 50, 5), dot(64, 50, 5), dot(48, 68, 5), dot(68, 66, 5)].join('');

  I.ant = () => [
    ln(46, 58, 36, 76), ln(50, 58, 50, 78), ln(54, 58, 64, 76), ln(46, 58, 34, 46), ln(54, 58, 66, 46),
    `<circle cx="26" cy="54" r="10" fill="${DARK}" ${SW}/>`, `<circle cx="48" cy="56" r="8" fill="${DARK}" ${SW}/>`,
    `<ellipse cx="72" cy="58" rx="14" ry="11" fill="${DARK}" ${SW}/>`,
    p('M22 46 Q18 34 12 32'), p('M28 45 Q30 34 36 30'), c(23, 52, 2.2, '#fff')].join('');

  /* ---------- toys ---------- */
  I.ball = (cl) => { const f = col(cl, 'red'); return [
    c(50, 52, 33, f), p('M19 44 Q50 60 81 44'), p('M22 66 Q50 80 78 66'),
    `<ellipse cx="38" cy="34" rx="7" ry="4" fill="#fff" opacity=".7"/>`].join(''); };

  I.kite = (cl) => { const f = col(cl, 'red'); return [
    p('M50 70 Q42 80 50 86 Q58 92 52 98'), p('M44 80 L50 84 L44 88 Z', '#FFD23F'), p('M58 90 L52 92 L58 96 Z', '#3A86FF'),
    p('M50 6 L76 38 L50 70 L24 38 Z', f), ln(50, 6, 50, 70, 2.5), ln(24, 38, 76, 38, 2.5)].join(''); };

  I.car = (cl) => { const f = col(cl, 'red'); return [
    p('M8 64 L12 48 Q14 44 20 44 L30 44 L38 30 Q40 27 44 27 L66 27 Q70 27 72 31 L80 44 L86 45 Q92 47 92 55 L92 64 Q92 68 88 68 L12 68 Q8 68 8 64 Z', f),
    p('M43 32 L37 44 L54 44 L54 32 Z', GLASS), p('M58 32 L58 44 L74 44 L68 32 Z', GLASS),
    c(28, 68, 9, DARK), c(28, 68, 3.5, '#ddd'), c(72, 68, 9, DARK), c(72, 68, 3.5, '#ddd'),
    `<circle cx="88" cy="52" r="3" fill="#FFE066"/>`].join(''); };

  I.doll = (cl) => { const f = col(cl, 'pink'); return [
    c(50, 30, 18, '#6B3E26'), c(32, 20, 5, '#E63946'), c(68, 20, 5, '#E63946'),
    c(50, 33, 13, '#FFE0C2'), dot(45, 32, 2.2), dot(55, 32, 2.2), p('M46 38 Q50 41 54 38'),
    ln(36, 56, 26, 68), ln(64, 56, 74, 68), ln(44, 84, 44, 94), ln(56, 84, 56, 94),
    p('M50 46 L30 84 L70 84 Z', f)].join(''); };

  I.robot = (cl) => { const f = col(cl, 'grey'); return [
    ln(50, 16, 50, 8), c(50, 7, 3.5, '#E63946'), r(32, 16, 36, 28, 7, f),
    c(42, 29, 4.5, '#fff'), dot(42, 29, 2), c(58, 29, 4.5, '#fff'), dot(58, 29, 2), r(42, 36, 16, 4, 2, '#fff'),
    r(16, 52, 10, 20, 4, f), r(74, 52, 10, 20, 4, f), r(36, 76, 10, 16, 3, f), r(54, 76, 10, 16, 3, f),
    r(28, 48, 44, 30, 7, f), c(42, 60, 3.5, '#FFD23F'), c(58, 60, 3.5, '#3BB273')].join(''); };

  I.balloon = (cl) => { const f = col(cl, 'red'); return [
    p('M50 74 Q44 84 52 92 Q56 96 50 100'), e(50, 38, 24, 30, f), p('M45 67 L55 67 L50 74 Z', f),
    `<ellipse cx="40" cy="26" rx="5" ry="8" fill="#fff" opacity=".6"/>`].join(''); };

  I.train = (cl) => { const f = col(cl, 'red'); return [
    r(20, 28, 10, 18, 2, DARK), r(12, 44, 44, 26, 6, f), r(54, 26, 32, 44, 4, f), r(60, 33, 20, 14, 3, GLASS),
    p('M50 26 L90 26', INK), c(26, 74, 8, DARK), c(44, 74, 8, DARK), c(70, 74, 10, DARK), c(70, 74, 3.5, '#ddd')].join(''); };

  /* ---------- things ---------- */
  I.hat = (cl) => { const f = col(cl, 'blue'); return [
    e(50, 64, 38, 9, f), p('M30 62 L33 30 Q50 22 67 30 L70 62 Z', f), p('M31 52 L69 52 L69.6 60 L30.4 60 Z', '#fff')].join(''); };

  I.cap = (cl) => { const f = col(cl, 'red'); return [
    p('M64 60 Q96 58 96 67 Q80 73 60 66 Z', f), p('M18 62 Q18 30 50 30 Q80 30 80 62 Z', f),
    p('M50 30 Q42 44 42 62'), c(50, 30, 3, f)].join(''); };

  I.bag = (cl) => { const f = col(cl, 'blue'); return [
    p('M38 36 Q38 18 50 18 Q62 18 62 36'), r(22, 34, 56, 52, 10, f),
    p('M22 46 Q22 34 32 34 L68 34 Q78 34 78 46 L78 56 Q50 64 22 56 Z', f), r(45, 54, 10, 9, 2, '#FFD23F')].join(''); };

  I.book = (cl) => { const f = col(cl, 'green'); return [
    p('M30 18 L78 18 L78 86 L30 86', '#fff'), r(22, 14, 52, 70, 4, f), r(22, 14, 11, 70, 3, f),
    `<path d="M42 32 L64 32 M42 42 L58 42" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`].join(''); };

  I.pen = (cl) => { const f = col(cl, 'blue'); return [
    p('M22 78 L62 38 L72 48 L32 88 Z', f), p('M22 78 L14 94 L32 88 Z', '#EEE'), dot(17, 91, 2),
    p('M62 38 L72 28 Q76 24 80 28 L82 30 Q86 34 82 38 L72 48 Z', DARK), ln(70, 30, 52, 48, 3)].join(''); };

  I.pencil = () => [
    p('M26 74 L66 34 L76 44 L36 84 Z', '#FFD23F'), p('M26 74 L18 92 L36 84 Z', '#F3D2A7'), `<path d="M18 92 L21 85 L25 89 Z" fill="${INK}"/>`,
    p('M66 34 L74 26 Q78 22 82 26 L84 28 Q88 32 84 36 L76 44 Z', '#FF9EC4')].join('');

  I.crayon = (cl) => { const f = col(cl, 'red'); return [
    p('M36 88 L36 34 L50 12 L64 34 L64 88 Z', f), p('M36 46 L64 46 L64 74 L36 74 Z', '#fff'),
    `<path d="M42 56 L58 56 M42 64 L54 64" stroke="${f}" stroke-width="4" stroke-linecap="round"/>`].join(''); };

  I.box = () => [
    p('M18 42 L8 28 L42 28 L50 42', '#E8B77D'), p('M82 42 L92 28 L58 28 L50 42', '#E8B77D'),
    r(18, 42, 64, 44, 2, '#D9A066'), r(44, 42, 12, 16, 0, '#F1D2A3')].join('');

  I.cup = (cl) => { const f = col(cl, 'blue'); return [
    p('M70 40 Q88 40 88 55 Q88 70 68 70'), p('M24 30 L72 30 L68 82 Q68 87 63 87 L33 87 Q28 87 28 82 Z', f),
    `<path d="M40 20 Q36 14 40 8 M52 20 Q48 14 52 8" stroke="#B8BCC6" stroke-width="3" fill="none" stroke-linecap="round"/>`].join(''); };

  I.key = () => [
    c(28, 50, 16, '#FFD23F'), c(28, 50, 6, '#fff'), r(42, 45, 46, 10, 3, '#FFD23F'),
    p('M70 55 L70 66 L77 66 L77 55'), p('M81 55 L81 63 L87 63 L87 55')].join('');

  I.clock = () => [
    c(28, 20, 9, '#E63946'), c(72, 20, 9, '#E63946'), ln(30, 84, 24, 94), ln(70, 84, 76, 94),
    `<circle cx="50" cy="54" r="34" fill="#fff" stroke="#E63946" stroke-width="7"/>`, c(50, 54, 37.5, 'none'),
    dot(50, 26, 2.6), dot(78, 54, 2.6), dot(50, 82, 2.6), dot(22, 54, 2.6),
    ln(50, 54, 50, 34, 4), ln(50, 54, 64, 60, 4), dot(50, 54, 3.5)].join('');

  I.lock = () => [
    thick('M34 50 L34 34 Q34 16 50 16 Q66 16 66 34 L66 50', '#B8BCC6', 7),
    r(24, 46, 52, 40, 7, '#FFD23F'), c(50, 62, 5, INK), r(47.5, 63, 5, 12, 2, INK)].join('');

  I.socks = (cl) => { const f = col(cl, 'red'); const s = (dx, ff) =>
    p(`M${24 + dx} 14 L${44 + dx} 14 L${44 + dx} 56 Q${44 + dx} 64 ${52 + dx} 68 L${60 + dx} 72 Q${68 + dx} 78 ${62 + dx} 86 Q${56 + dx} 92 ${46 + dx} 86 L${30 + dx} 76 Q${24 + dx} 72 ${24 + dx} 64 Z`, ff) +
    `<path d="M${24 + dx} 24 L${44 + dx} 24" stroke="#fff" stroke-width="5"/>`;
    return s(14, f) + s(0, f); };

  I.coat = (cl) => { const f = col(cl, 'green'); return [
    p('M30 22 L44 16 L50 28 L56 16 L70 22 L84 42 L74 48 L70 40 L70 88 L30 88 L30 40 L26 48 L16 42 Z', f),
    ln(50, 28, 50, 88), dot(56, 44, 2.8), dot(56, 58, 2.8), dot(56, 72, 2.8), p('M44 16 L50 28 L40 34 Z', '#fff'), p('M56 16 L50 28 L60 34 Z', '#fff')].join(''); };

  I.shoe = (cl) => { const f = col(cl, 'red'); return [
    p('M12 72 L14 50 Q16 44 24 46 L40 50 Q48 40 58 46 L82 60 Q90 64 88 72 Z', f),
    r(10, 70, 80, 10, 4, '#fff'), ln(44, 52, 50, 46, 2.5), ln(50, 56, 56, 50, 2.5), ln(56, 60, 62, 54, 2.5)].join(''); };

  I.star = (cl) => { const f = col(cl, 'yellow'); return p('M50 8 L61 36 L91 37 L67 56 L76 86 L50 69 L24 86 L33 56 L9 37 L39 36 Z', f); };
  I.moon = () => p('M60 12 A36 36 0 1 0 86 72 A30 30 0 1 1 60 12 Z', '#FFE066');
  I.sun = () => { let s = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x1 = 50 + Math.cos(a) * 28, y1 = 50 + Math.sin(a) * 28, x2 = 50 + Math.cos(a) * 42, y2 = 50 + Math.sin(a) * 42; s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>`; }
    return s + c(50, 50, 21, '#FFD23F') + dot(43, 47, 2.4) + dot(57, 47, 2.4) + p('M42 56 Q50 62 58 56'); };
  I.tree = () => [r(43, 56, 14, 34, 3, '#A0673F'), c(50, 36, 22, '#3BB273'), c(31, 50, 14, '#3BB273'), c(69, 50, 14, '#3BB273'), `<path d="M38 40 Q44 34 50 36" stroke="#2A8C55" stroke-width="3" fill="none"/>`].join('');
  I.flower = (cl) => { const f = col(cl, 'pink'); return [
    `<path d="M50 50 L50 92" stroke="#3BB273" stroke-width="5"/>`, p('M50 76 Q36 66 30 74 Q38 84 50 80 Z', '#3BB273'),
    c(50, 22, 10, f), c(66, 34, 10, f), c(60, 52, 10, f), c(40, 52, 10, f), c(34, 34, 10, f), c(50, 38, 9, '#FFD23F')].join(''); };
  I.house = () => [
    r(24, 46, 52, 42, 2, '#FFD6A5'), p('M16 48 L50 16 L84 48 Z', '#E63946'),
    r(44, 62, 13, 26, 2, '#A0673F'), r(30, 54, 10, 10, 1, GLASS), r(60, 54, 10, 10, 1, GLASS)].join('');
  I.boat = (cl) => { const f = col(cl, 'red'); return [
    ln(50, 18, 50, 62), p('M53 20 L53 58 L80 58 Z', '#fff'), p('M47 28 L47 58 L26 58 Z', '#FFD23F'),
    p('M12 62 L88 62 L77 80 L23 80 Z', f), `<path d="M8 88 Q18 82 28 88 T48 88 T68 88 T90 88" stroke="#3A86FF" stroke-width="3" fill="none"/>`].join(''); };
  I.ship = () => [
    r(34, 22, 10, 22, 2, '#E63946'), r(54, 22, 10, 22, 2, '#E63946'), r(22, 42, 56, 18, 3, '#fff'),
    c(34, 51, 3.5, GLASS), c(50, 51, 3.5, GLASS), c(66, 51, 3.5, GLASS),
    p('M6 60 L94 60 L82 82 L18 82 Z', '#2E5AAC'), `<path d="M4 90 Q14 84 24 90 T44 90 T64 90 T84 90 T98 90" stroke="#3A86FF" stroke-width="3" fill="none"/>`].join('');
  I.van = (cl) => { const f = col(cl, '#7FD1F7'); return [
    p('M8 66 L8 30 Q8 26 12 26 L64 26 Q70 26 74 32 L88 50 Q92 54 92 60 L92 66 Z', f),
    r(14, 32, 16, 14, 2, GLASS), r(34, 32, 16, 14, 2, GLASS), p('M56 32 L66 32 L78 48 L56 48 Z', GLASS),
    c(26, 68, 9, DARK), c(26, 68, 3.5, '#ddd'), c(74, 68, 9, DARK), c(74, 68, 3.5, '#ddd')].join(''); };
  I.bus = () => [
    r(6, 24, 88, 44, 7, '#FFD23F'), r(12, 31, 14, 13, 2, GLASS), r(30, 31, 14, 13, 2, GLASS), r(48, 31, 14, 13, 2, GLASS), r(70, 31, 16, 30, 2, GLASS),
    ln(8, 52, 66, 52, 3), c(24, 68, 9, DARK), c(24, 68, 3.5, '#ddd'), c(76, 68, 9, DARK), c(76, 68, 3.5, '#ddd')].join('');
  I.jar = () => [
    r(32, 16, 36, 11, 3, '#E63946'),
    p('M30 27 Q24 30 24 40 L24 80 Q24 88 32 88 L68 88 Q76 88 76 80 L76 40 Q76 30 70 27 Z', '#E5F4FF'),
    `<path d="M27 52 L73 52 L73 80 Q73 85 67 85 L33 85 Q27 85 27 80 Z" fill="#F06A75"/>`, r(34, 58, 32, 14, 2, '#fff')].join('');
  I.pan = () => [r(62, 50, 34, 9, 4.5, DARK), c(40, 55, 28, '#5C6170'), c(40, 55, 21, '#868C9A')].join('');
  I.fan = () => [
    ln(50, 66, 50, 84, 5), e(50, 87, 20, 6, '#D7DAE0'), c(50, 40, 28, '#fff'),
    `<g fill="#3A86FF" stroke="${INK}" stroke-width="2.5"><ellipse cx="50" cy="26" rx="7" ry="12"/><ellipse cx="63" cy="48" rx="7" ry="12" transform="rotate(120 63 48)"/><ellipse cx="37" cy="48" rx="7" ry="12" transform="rotate(240 37 48)"/></g>`,
    c(50, 40, 5, '#B8BCC6'), `<path d="M30 20 L70 60 M70 20 L30 60" stroke="#B8BCC6" stroke-width="1.5" opacity=".6"/>`].join('');
  I.spoon = () => [r(45, 40, 10, 50, 5, '#C9CED8'), e(50, 26, 14, 18, '#C9CED8'), `<ellipse cx="46" cy="22" rx="4" ry="7" fill="#fff" opacity=".7"/>`].join('');
  I.rock = () => [p('M12 80 Q10 56 28 46 Q40 30 62 36 Q86 42 88 64 Q90 82 74 82 L20 82 Q12 82 12 80 Z', '#A9ADB6'), p('M40 50 L48 60 L44 70'), p('M66 52 L70 62')].join('');
  I.log = () => [r(12, 38, 66, 34, 6, '#A0673F'), p('M20 48 L48 48 M28 60 L64 60'), e(80, 55, 12, 17, '#E2B07A'), e(80, 55, 7, 10, 'none'), e(80, 55, 2.5, 4, 'none')].join('');
  I.wall = () => { let s = ''; const rows = [[10, 30, 40, 70, 90], [10, 20, 50, 80, 90], [10, 30, 60, 90], [10, 20, 40, 70, 90]];
    for (let i = 0; i < 4; i++) { const y = 20 + i * 16; const xs = rows[i]; for (let j = 0; j < xs.length - 1; j++) s += r(xs[j], y, xs[j + 1] - xs[j], 16, 1, i % 2 ? '#D9644F' : '#E57A5F'); }
    return s; };
  I.bell = () => [c(50, 26, 6, 'none'), p('M28 72 Q28 36 50 32 Q72 36 72 72 L80 78 L20 78 Z', '#FFD23F'), c(50, 82, 6, '#FF9F1C')].join('');
  I.shop = () => [
    r(16, 42, 68, 46, 2, '#fff'), r(24, 56, 22, 20, 2, GLASS), r(56, 56, 18, 32, 2, '#A0673F'),
    p('M12 30 L88 30 L88 44 L12 44 Z', '#fff'),
    `<path d="M20 30 L20 44 M36 30 L36 44 M52 30 L52 44 M68 30 L68 44 M84 30 L84 44" stroke="#E63946" stroke-width="7"/>`,
    p('M12 30 L88 30 L88 44 L12 44 Z', 'none'), p('M12 44 Q20 52 28 44 Q36 52 44 44 Q52 52 60 44 Q68 52 76 44 Q84 52 88 44')].join('');
  I.dice = () => [p('M24 34 L40 20 L80 20 L64 34 Z', '#F1F3F7'), p('M64 34 L80 20 L80 62 L64 78 Z', '#DDE1E8'), r(24, 34, 40, 44, 5, '#fff'),
    dot(34, 44, 3.5), dot(44, 56, 3.5), dot(54, 68, 3.5), dot(66, 42, 2.4), dot(76, 54, 2.4)].join('');
  I.rice = () => [
    p('M22 52 Q28 30 50 30 Q72 30 78 52 Z', '#fff'), dot(40, 42, 1.8), dot(52, 38, 1.8), dot(60, 46, 1.8), dot(46, 48, 1.8),
    p('M16 52 L84 52 Q82 84 50 86 Q18 84 16 52 Z', '#3A86FF'), `<path d="M28 64 Q50 72 72 64" stroke="#fff" stroke-width="3" fill="none"/>`].join('');
  I.can = () => [r(30, 22, 40, 64, 5, '#C9CED8'), e(50, 22, 20, 6, '#E1E4EA'), r(30, 40, 40, 28, 0, '#3BB273'), c(50, 54, 6, '#fff')].join('');
  I.map = () => [
    p('M12 24 L36 16 L62 24 L88 16 L88 76 L62 84 L36 76 L12 84 Z', '#FFF3C4'), ln(36, 16, 36, 76, 2), ln(62, 24, 62, 84, 2),
    `<path d="M20 70 Q30 50 44 56 T70 40" stroke="#E63946" stroke-width="3" fill="none" stroke-dasharray="4 4"/>`,
    `<path d="M70 34 L78 42 M78 34 L70 42" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`, e(26, 38, 8, 5, '#7CC6FE')].join('');
  I.mouth = () => [p('M12 50 Q30 32 50 40 Q70 32 88 50 Q70 78 50 78 Q30 78 12 50 Z', '#E63946'), p('M24 50 Q50 58 76 50 L74 56 Q50 64 26 56 Z', '#fff')].join('');
  I.cake = () => [
    e(50, 84, 40, 7, '#fff'), r(20, 50, 60, 32, 5, '#FF9EC4'),
    p('M20 56 Q20 50 26 50 L74 50 Q80 50 80 56 L80 60 Q74 66 68 60 Q62 66 56 60 Q50 66 44 60 Q38 66 32 60 Q26 66 20 60 Z', '#fff'),
    r(45, 30, 10, 20, 2, '#3A86FF'), p('M50 16 Q57 24 50 29 Q43 24 50 16 Z', '#FFD23F')].join('');
  I.lake = () => [
    e(50, 64, 42, 20, '#7CC6FE'), `<path d="M30 62 Q36 58 42 62 M54 70 Q60 66 66 70" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<path d="M14 58 L12 36 M18 56 L20 32 M84 56 L86 38 M88 58 L90 40" stroke="#3BB273" stroke-width="4" stroke-linecap="round"/>`,
    e(13, 34, 2.5, 6, '#A0673F'), e(21, 30, 2.5, 6, '#A0673F')].join('');
  I.rain = () => [
    p('M22 56 Q10 56 12 44 Q14 34 26 36 Q30 22 46 24 Q58 16 68 28 Q84 26 86 42 Q90 56 76 56 Z', '#E6EBF2'),
    `<g fill="#3A86FF" stroke="${INK}" stroke-width="2.5"><path d="M30 64 Q34 72 30 76 Q26 72 30 64 Z"/><path d="M50 66 Q54 74 50 78 Q46 74 50 66 Z"/><path d="M70 64 Q74 72 70 76 Q66 72 70 64 Z"/><path d="M40 80 Q44 88 40 92 Q36 88 40 80 Z"/><path d="M60 80 Q64 88 60 92 Q56 88 60 80 Z"/></g>`].join('');
  I.plane = () => [
    p('M46 48 L30 20 L40 20 L62 48 Z', '#B8BCC6'), p('M46 56 L30 84 L40 84 L62 56 Z', '#B8BCC6'),
    p('M8 52 Q8 44 18 44 L80 44 Q94 46 94 52 Q94 58 80 60 L18 60 Q8 60 8 52 Z', '#fff'),
    p('M10 46 L4 30 L14 30 L22 44', '#E63946'), c(64, 50, 3, GLASS), c(54, 50, 3, GLASS), c(44, 50, 3, GLASS), c(80, 50, 3, GLASS)].join('');
  I.bun = () => [p('M12 66 Q12 32 50 30 Q88 32 88 66 Z', '#E8A65D'), r(12, 64, 76, 12, 5, '#D58D44'),
    `<g fill="#FFF6DB"><ellipse cx="38" cy="44" rx="3" ry="1.6"/><ellipse cx="52" cy="40" rx="3" ry="1.6"/><ellipse cx="64" cy="48" rx="3" ry="1.6"/><ellipse cx="46" cy="52" rx="3" ry="1.6"/></g>`].join('');
  I.tea = () => [
    e(48, 80, 38, 8, '#fff'), p('M70 50 Q86 50 84 60 Q82 70 66 68'), p('M16 44 L80 44 Q78 76 48 78 Q18 76 16 44 Z', '#fff'),
    e(48, 45, 31, 4, '#C27A3A'), `<path d="M30 30 L26 44" stroke="${INK}" stroke-width="2"/>`, r(20, 18, 12, 12, 2, '#FFD23F')].join('');
  I.num = (n) => [r(14, 12, 72, 76, 14, '#fff'), `<text x="50" y="${String(n).length > 1 ? 67 : 68}" text-anchor="middle" font-family="Andika, 'Comic Sans MS', Arial, sans-serif" font-weight="700" font-size="${String(n).length > 1 ? 46 : 56}" fill="${INK}">${n}</text>`].join('');

  /* ---------- food ---------- */
  I.apple = (cl) => { const f = col(cl, 'red'); return [
    p('M50 30 Q38 20 26 30 Q12 44 22 66 Q30 86 44 84 Q50 82 56 84 Q70 86 78 66 Q88 44 74 30 Q62 20 50 30 Z', f),
    p('M50 30 Q49 20 53 13'), p('M54 22 Q64 12 72 19 Q63 29 54 22 Z', '#3BB273')].join(''); };
  I.banana = () => [p('M22 26 Q22 72 68 80 Q86 82 86 72 Q58 70 44 52 Q34 40 34 24 Z', '#FFD23F'), r(24, 18, 9, 9, 2, '#A0673F'), p('M30 40 Q36 62 62 72')].join('');
  I.egg = () => e(50, 54, 25, 32, '#FFF5E6') + `<ellipse cx="41" cy="40" rx="5" ry="8" fill="#fff"/>`;
  I.orange = () => [c(50, 56, 30, '#FF9F1C'), p('M50 26 L50 18'), p('M52 22 Q62 12 70 18 Q62 28 52 22 Z', '#3BB273'), dot(40, 50, 1.6), dot(58, 46, 1.6), dot(62, 64, 1.6), dot(44, 68, 1.6)].join('');
  I.pear = () => [p('M50 20 Q41 20 40 36 Q39 46 30 56 Q20 72 34 84 Q50 94 66 84 Q80 72 70 56 Q61 46 60 36 Q59 20 50 20 Z', '#A6D84B'), p('M50 20 Q50 12 54 8'), p('M54 16 Q62 8 68 14 Q60 22 54 16 Z', '#3BB273')].join('');
  I.grapes = () => { let s = p('M52 22 Q52 12 58 8') + p('M54 18 Q66 8 74 16 Q64 26 54 18 Z', '#3BB273');
    [[40, 32], [56, 32], [32, 46], [48, 46], [64, 46], [40, 60], [56, 60], [48, 74]].forEach(([x, y]) => { s += c(x, y, 9, '#9B5DE5'); }); return s; };
  I.icecream = () => [p('M32 52 L68 52 L50 94 Z', '#E8B77D'), ln(38, 62, 60, 70, 2), ln(42, 74, 56, 80, 2), ln(62, 62, 40, 70, 2),
    c(38, 46, 12, '#FF9EC4'), c(62, 46, 12, '#FF9EC4'), c(50, 34, 15, '#FF9EC4'), c(50, 18, 5, '#E63946')].join('');
  I.carrot = () => [
    p('M28 34 Q20 18 30 12 M30 32 Q34 14 46 14 M32 34 Q42 22 52 28', '#3BB273'),
    p('M26 38 Q34 28 44 34 L82 84 Q84 90 78 88 L24 50 Q18 42 26 38 Z', '#FF8C1A'), p('M40 50 L46 48 M52 62 L58 60 M62 72 L68 70')].join('');
  I.milk = () => [p('M30 32 L50 18 L70 32 Z', '#fff'), r(30, 32, 40, 56, 2, '#fff'), r(30, 48, 40, 22, 0, '#3A86FF'), `<path d="M42 59 Q46 54 50 59 T58 59" stroke="#fff" stroke-width="3" fill="none"/>`].join('');

  /* ---------- furniture as pictures ---------- */
  I.chair = (cl) => { const f = col(cl, WOOD); return [r(26, 14, 12, 74, 3, f), r(26, 52, 52, 10, 3, f), r(68, 60, 9, 28, 3, f), r(32, 60, 9, 28, 3, f), r(30, 24, 8, 10, 0, f)].join(''); };
  I.table = () => [r(10, 36, 80, 10, 3, WOOD), r(18, 46, 9, 42, 3, WOOD), r(73, 46, 9, 42, 3, WOOD)].join('');
  I.bed = () => [r(8, 30, 12, 58, 3, WOOD), r(8, 56, 84, 18, 3, WOOD), r(20, 46, 72, 12, 5, '#fff'), r(22, 40, 22, 12, 5, '#fff'), r(48, 44, 44, 14, 4, '#8EC5FF'), r(12, 74, 8, 14, 2, WOOD), r(82, 74, 8, 14, 2, WOOD)].join('');
  I.sofa = () => [r(16, 30, 68, 30, 10, '#9B5DE5'), r(8, 46, 18, 32, 8, '#9B5DE5'), r(74, 46, 18, 32, 8, '#9B5DE5'), r(22, 54, 56, 22, 6, '#B48CF0'), r(16, 78, 6, 8, 2, DARK), r(78, 78, 6, 8, 2, DARK)].join('');
  I.bowl = () => p('M14 46 L86 46 Q84 82 50 84 Q16 82 14 46 Z', '#FFD6A5');

  /* ---------- picture wrapper ---------- */
  L.COLOURS = COLOURS;
  L.icons = I;
  L.hasIcon = (name) => typeof I[name] === 'function';
  /** inner SVG content for an icon key, e.g. "cat", or "ball:blue", or "num:7" */
  L.iconInner = function (spec, colourOverride) {
    const [name, arg] = String(spec).split(':');
    const fn = I[name];
    if (!fn) throw new Error('Unknown icon ' + spec);
    if (name === 'num') return fn(arg);
    return fn(colourOverride || arg);
  };
  L.icon = function (spec, opts) {
    opts = opts || {};
    const inner = L.iconInner(spec, opts.colour);
    const title = opts.title ? `<title>${opts.title}</title>` : '';
    return `<svg viewBox="0 0 100 100" class="pic${opts.cls ? ' ' + opts.cls : ''}" role="img" aria-hidden="${opts.title ? 'false' : 'true'}" focusable="false">${title}${inner}</svg>`;
  };

  /* ---------- scenes ----------
   * scene spec: { furn: [{id, kind, side}], things: [{id, art, colour, rel, of, x}], zones: [{id, rel, of}],
   *               colourables: [thingId...], fills: {thingId: colour}, place: {obj, zone} }
   * rel: on | under | in | nextto | floor
   */
  const FLOOR = 222, H = 250, TOP = 56, NEXT_W = 76;
  const KINDS = {
    table: { w: 156, anchors: (x, w) => ({ on: [x + w / 2, 126, 62], under: [x + w / 2, FLOOR, 60] }),
      draw: (x, w) => [r(x, 126, w, 12, 3, WOOD), r(x + 10, 138, 11, FLOOR - 138, 3, WOOD), r(x + w - 21, 138, 11, FLOOR - 138, 3, WOOD)].join('') },
    chair: { w: 96, anchors: (x) => ({ on: [x + 52, 152, 56], under: [x + 47, FLOOR, 50] }),
      draw: (x) => [r(x + 4, 74, 13, FLOOR - 74, 3, WOOD), r(x + 4, 152, 84, 11, 3, WOOD), r(x + 76, 163, 11, FLOOR - 163, 3, WOOD), r(x + 6, 94, 9, 12, 0, WOOD)].join('') },
    bed: { w: 190, anchors: (x) => ({ on: [x + 126, 128, 58], under: [x + 100, FLOOR, 50] }),
      draw: (x, w) => [r(x, 80, 16, FLOOR - 80, 3, WOOD), r(x, 142, w, 26, 4, WOOD), r(x + 16, 128, w - 16, 16, 6, '#fff'), r(x + 22, 118, 36, 14, 6, '#fff'),
        r(x + 64, 124, w - 64, 18, 5, '#8EC5FF'), r(x + w - 14, 168, 12, FLOOR - 168, 3, WOOD)].join('') },
    box: { w: 104, anchors: (x, w) => ({ in: [x + w / 2, 198, 60] }),
      drawBack: (x, w) => p(`M${x + 6} 180 L${x + 18} 168 L${x + w - 6} 168 L${x + w - 18} 180 Z`, '#B9824B'),
      draw: (x, w) => [r(x, 180, w, FLOOR - 180, 3, '#D9A066'), p(`M${x} 180 L${x - 12} 166 L${x + 14} 166 L${x + 24} 180 Z`, '#E8B77D'), p(`M${x + w} 180 L${x + w + 12} 166 L${x + w - 14} 166 L${x + w - 24} 180 Z`, '#E8B77D'), r(x + w / 2 - 8, 180, 16, 14, 0, '#F1D2A3')].join('') },
    sofa: { w: 176, anchors: (x, w) => ({ on: [x + w / 2, 160, 58] }),
      draw: (x, w) => [r(x + 12, 104, w - 24, 50, 14, '#9B5DE5'), r(x, 136, 28, 76, 10, '#9B5DE5'), r(x + w - 28, 136, 28, 76, 10, '#9B5DE5'),
        r(x + 24, 158, w - 48, 40, 8, '#B48CF0'), r(x + 10, 212, 10, 10, 2, DARK), r(x + w - 20, 212, 10, 10, 2, DARK)].join('') },
    bag: { w: 100, anchors: (x, w) => ({ in: [x + w / 2, 190, 58] }),
      drawBack: (x, w) => p(`M${x + 24} 174 Q${x + 24} 120 ${x + w / 2} 120 Q${x + w - 24} 120 ${x + w - 24} 174`),
      draw: (x, w) => [r(x, 168, w, FLOOR - 168, 14, '#3A86FF'), r(x + w / 2 - 8, 190, 16, 12, 3, '#FFD23F')].join('') }
  };

  function layoutScene(spec) {
    const usesNext = {};
    (spec.things || []).forEach(t => { if (t.rel === 'nextto') usesNext[t.of] = true; });
    (spec.zones || []).forEach(z => { if (z.rel === 'nextto') usesNext[z.of] = true; });
    let x = 18; const pos = {};
    (spec.furn || []).forEach((f, i) => {
      const k = KINDS[f.kind]; const side = f.side || (i === 0 ? 'left' : 'right');
      const w = k.w;
      if (usesNext[f.id] && side === 'left') { pos[f.id] = { x: x + NEXT_W, w, next: [x + NEXT_W / 2, FLOOR, 54] }; x += NEXT_W + w; }
      else { pos[f.id] = { x, w }; x += w; if (usesNext[f.id]) { pos[f.id].next = [x + NEXT_W / 2 + 4, FLOOR, 54]; x += NEXT_W + 8; } }
      x += 30;
    });
    if (spec.floorSlots) x = Math.max(x, spec.floorSlots * 70 + 30);
    return { pos, width: Math.max(x - 12, 200) };
  }

  function anchorOf(spec, lay, rel, of) {
    const f = (spec.furn || []).find(ff => ff.id === of);
    if (!f) return null;
    const P = lay.pos[of];
    if (rel === 'nextto') return P.next;
    const a = KINDS[f.kind].anchors(P.x, P.w);
    return a[rel] || null;
  }

  function placeIcon(art, colour, a, extra) {
    const [cx, by, s] = a;
    const x = cx - s / 2, y = by - s * 0.93;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s / 100).toFixed(3)})"${extra || ''}>${L.iconInner(art, colour)}</g>`;
  }

  /** opts: { mode: 'static' | 'place' | 'colour', fills, placed:{obj, zone}, trayIcons:{obj: art}, label } */
  L.scene = function (spec, opts) {
    opts = opts || {};
    const lay = layoutScene(spec);
    const W = lay.width;
    let back = '', mid = '', front = '', zones = '', overlay = '';
    const bg = spec.outdoor
      ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#DFF1FF"/><rect x="0" y="${FLOOR - 6}" width="${W}" height="${H - FLOOR + 6}" fill="#9BDB8C"/>`
      : `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFF8EE"/><rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#F1DCC0"/><path d="M0 ${FLOOR} L${W} ${FLOOR}" stroke="#D9BE98" stroke-width="3"/>`;
    (spec.furn || []).forEach(f => {
      const k = KINDS[f.kind], P = lay.pos[f.id];
      if (k.drawBack) back += k.drawBack(P.x, P.w);
      if (f.kind === 'box' || f.kind === 'bag') front += k.draw(P.x, P.w); else back += k.draw(P.x, P.w);
    });
    const thingSvg = (t, colour, extraAttr) => {
      let a;
      if (t.rel === 'floor') a = [t.x, t.y || FLOOR, t.s || 48];
      else a = anchorOf(spec, lay, t.rel, t.of);
      if (!a) throw new Error('Bad relation ' + t.rel + ' ' + t.of + ' in scene');
      if (t.s) a = [a[0], a[1], t.s];
      if (t.dx) a = [a[0] + t.dx, a[1], a[2]];
      return { svg: placeIcon(t.art, colour, a, extraAttr), inside: t.rel === 'in' };
    };
    (spec.things || []).forEach(t => {
      const colourable = opts.mode === 'colour' && (spec.colourables || []).includes(t.id);
      const colour = colourable ? ((opts.fills || {})[t.id] || 'plain') : t.colour;
      const attr = colourable ? ` class="tap-thing" data-thing="${t.id}"` : '';
      const res = thingSvg(t, colour, attr);
      if (colourable) {
        let a = t.rel === 'floor' ? [t.x, t.y || FLOOR, t.s || 48] : anchorOf(spec, lay, t.rel, t.of);
        if (t.s) a = [a[0], a[1], t.s];
        if (t.dx) a = [a[0] + t.dx, a[1], a[2]];
        overlay += `<rect class="tap-hit" data-thing="${t.id}" x="${(a[0] - a[2] / 2 - 6).toFixed(1)}" y="${(a[1] - a[2] - 6).toFixed(1)}" width="${(a[2] + 12).toFixed(1)}" height="${(a[2] + 12).toFixed(1)}" rx="12" fill="transparent"/>`;
      }
      if (res.inside) mid += res.svg; else if (t.rel === 'under') back += res.svg; else front += res.svg;
    });
    if (opts.mode === 'place') {
      (spec.zones || []).forEach(z => {
        const a = anchorOf(spec, lay, z.rel, z.of); const [cx, by, s] = a;
        const zs = Math.max(s, 46) + 10;
        const placedHere = opts.placed && opts.placed.zone === z.id;
        if (placedHere) {
          const svg = placeIcon(opts.trayIcons[opts.placed.obj], null, a);
          if (z.rel === 'in') mid += svg; else if (z.rel === 'under') back += svg; else front += svg;
        }
        zones += `<rect class="zone${placedHere ? ' zone-filled' : ''}" data-zone="${z.id}" x="${(cx - zs / 2).toFixed(1)}" y="${(by - zs + 2).toFixed(1)}" width="${zs.toFixed(1)}" height="${zs.toFixed(1)}" rx="14"/>`;
      });
    }
    const aria = opts.label ? `role="img" aria-label="${opts.label}"` : 'aria-hidden="true"';
    return `<svg class="scene" viewBox="0 ${TOP} ${W} ${H - TOP}" ${aria} focusable="false">${bg}${back}${mid}${front}${zones}${overlay}</svg>`;
  };

  /** Simple counting / picture-story scenes outdoors: items on the grass in slots. */
  L.fieldScene = function (items, opts) {
    opts = opts || {};
    const n = items.length; const W = Math.max(380, n * 64 + 40);
    let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#DFF1FF"/><rect x="0" y="150" width="${W}" height="100" fill="#9BDB8C"/>`;
    s += `<g transform="translate(${W - 70} 8) scale(.55)">${I.sun()}</g>`;
    const perRow = Math.ceil(n / 2);
    items.forEach((it, i) => {
      const row = i < perRow ? 0 : 1; const idx = row === 0 ? i : i - perRow; const cnt = row === 0 ? perRow : n - perRow;
      const gap = (W - 40) / cnt; const cx = 20 + gap * (idx + 0.5);
      const by = row === 0 ? 150 : 236; const sz = 56;
      s += placeIcon(it.art, it.colour, [cx, by, sz]);
    });
    const aria = opts.label ? `role="img" aria-label="${opts.label}"` : 'aria-hidden="true"';
    return `<svg class="scene" viewBox="0 0 ${W} ${H}" ${aria} focusable="false">${s}</svg>`;
  };

  /** relation helpers used by content validation */
  L.sceneFacts = function (spec) {
    return (spec.things || []).map(t => ({ id: t.id, art: String(t.art).split(':')[0], colour: t.colour || null, rel: t.rel, of: t.of || null }));
  };
})();
