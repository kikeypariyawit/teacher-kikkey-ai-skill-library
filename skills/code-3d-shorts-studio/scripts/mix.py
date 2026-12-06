#!/usr/bin/env python3
"""Mix VO + music (ducked under VO) + any number of SFX onto <ep>/out/silent.mp4, two-pass to -14 LUFS.

usage: python3 tools/mix.py <ep-dir> --vo-delay 0.3 --dur 39.4 --out NAME.mp4 [--music-gain 0.42] \
          [--sfx file.mp3@time@gain ...]
Files are relative to <ep>/audio. Music is optional (skipped if audio/music.mp3 is missing).
"""
import argparse, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(HERE, "node_modules", "ffmpeg-static", "ffmpeg")

ap = argparse.ArgumentParser()
ap.add_argument("ep"); ap.add_argument("--vo-delay", type=float, default=0.3); ap.add_argument("--dur", type=float, required=True)
ap.add_argument("--out", required=True); ap.add_argument("--music-gain", type=float, default=0.42)
ap.add_argument("--sfx", action="append", default=[])
a = ap.parse_args()
A = os.path.join(a.ep, "audio")
inputs = ["-i", os.path.join(a.ep, "out", "silent.mp4"), "-i", os.path.join(A, "vo.mp3")]
fmt = "aformat=sample_rates=48000:channel_layouts=stereo"
ms = lambda s: int(round(float(s) * 1000))
chains = [f"[1:a]{fmt},adelay={ms(a.vo_delay)}|{ms(a.vo_delay)},apad,atrim=0:{a.dur},asplit=2[vo][key]"]
mixes = ["[vo]"]
idx = 2
music = os.path.join(A, "music.mp3")
if os.path.exists(music):
    inputs += ["-i", music]
    chains.append(f"[{idx}:a]{fmt},volume={a.music_gain},apad,atrim=0:{a.dur},afade=t=in:d=0.4,afade=t=out:st={a.dur-1.2}:d=1.2[mu]")
    chains.append("[mu][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=450[duck]")
    mixes.append("[duck]"); idx += 1
else:
    chains.append("[key]anullsink")
for j, spec in enumerate(a.sfx):
    f, t, g = spec.split("@")
    inputs += ["-i", os.path.join(A, f)]
    chains.append(f"[{idx}:a]{fmt},adelay={ms(t)}|{ms(t)},volume={g},apad,atrim=0:{a.dur}[fx{j}]")
    mixes.append(f"[fx{j}]"); idx += 1
pre = ";".join(chains) + ";" + "".join(mixes) + f"amix=inputs={len(mixes)}:normalize=0"

def run(filt, extra):
    return subprocess.run([FF, "-y", "-hide_banner", *inputs, "-filter_complex", filt, *extra], capture_output=True, text=True)

# pass 1: measure
r = run(pre + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[a]", ["-map", "[a]", "-f", "null", "-"])
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
out = os.path.join(a.ep, "out", a.out)
r = run(pre + "," + ln + "[a]", ["-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(a.dur), out])
if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
r = subprocess.run([FF, "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
I = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr); P = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)
print(f"wrote {out}  integrated {I[-1] if I else '?'} LUFS  true-peak {P[-1] if P else '?'} dBFS")
