import {continueRender, delayRender, staticFile} from 'remotion';

const FILES: [family: string, file: string, weight: string][] = [
  ['IBM Plex Sans Thai', 'IBMPlexSansThai-Regular.ttf', '400'],
  ['IBM Plex Sans Thai', 'IBMPlexSansThai-Medium.ttf', '500'],
  ['IBM Plex Sans Thai', 'IBMPlexSansThai-SemiBold.ttf', '600'],
  ['IBM Plex Sans Thai', 'IBMPlexSansThai-Bold.ttf', '700'],
  ['Prompt', 'Prompt-Bold.ttf', '700'],
  ['Prompt', 'Prompt-Black.ttf', '900'],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Thai fonts');
  Promise.all(
    FILES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {weight});
      return face.load().then((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Font load failed', err);
      continueRender(handle);
    });
};
