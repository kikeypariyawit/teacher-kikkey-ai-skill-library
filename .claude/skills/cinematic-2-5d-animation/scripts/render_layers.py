#!/usr/bin/env python3
"""Stream a pre-aligned raster-layer parallax scene to a silent H.264 MP4."""
import argparse
import json
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image


def finite(value, label, minimum, maximum):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} must be a number")
    value = float(value)
    if not math.isfinite(value) or not minimum <= value <= maximum:
        raise ValueError(f"{label} must be within {minimum}..{maximum}")
    return value


def render(manifest, output):
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg not found on PATH")
    if output.suffix.lower() != ".mp4":
        raise ValueError("Output must end in .mp4")
    if output.exists():
        raise FileExistsError(f"Refusing to overwrite {output}")
    spec = json.loads(manifest.read_text(encoding="utf-8"))
    w, h = spec["width"], spec["height"]
    if any(type(v) is not int or not 2 <= v <= 8192 or v % 2 for v in (w, h)):
        raise ValueError("width and height must be positive even integers up to 8192")
    fps = finite(spec["fps"], "fps", 1, 120)
    duration = finite(spec["duration"], "duration", 0.05, 3600)
    count = max(1, round(duration * fps))
    camera = spec.get("camera", {})
    dx = finite(camera.get("pan_x", 0), "pan_x", -1, 1)
    dy = finite(camera.get("pan_y", 0), "pan_y", -1, 1)
    z0 = finite(camera.get("zoom_start", 1), "zoom_start", 1, 4)
    z1 = finite(camera.get("zoom_end", 1), "zoom_end", 1, 4)
    layers = []
    for layer in spec["layers"]:
        path = (manifest.parent / layer["path"]).resolve()
        depth = finite(layer.get("depth", 0.5), "depth", 0, 1)
        opacity = finite(layer.get("opacity", 1), "opacity", 0, 1)
        with Image.open(path) as source:
            if abs(source.width / source.height - w / h) > 0.005:
                raise ValueError(f"Layer aspect ratio does not match canvas: {path}")
            img = source.convert("RGBA")
        # Resize to a sufficiently large working surface once, preserving quality during zoom.
        scale = max(z0, z1)
        target = (round(w * scale), round(h * scale))
        img = img.resize(target, Image.Resampling.LANCZOS)
        if opacity != 1:
            img.putalpha(img.getchannel("A").point(lambda p: round(p * opacity)))
        layers.append((img, depth))
    if not layers:
        raise ValueError("At least one layer is required")
    output.parent.mkdir(parents=True, exist_ok=True)
    # Encode to a temporary sibling; only publish a completed MP4.
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        partial = Path(temp) / "video.mp4"
        command = [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-y",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps),
            "-i", "-", "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "19",
            "-threads", "2", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(partial)
        ]
        proc = subprocess.Popen(command, stdin=subprocess.PIPE)
        try:
            for i in range(count):
                t = i / max(1, count - 1)
                eased = t * t * (3 - 2 * t)
                zoom = z0 + (z1 - z0) * eased
                frame = Image.new("RGBA", (w, h), (0, 0, 0, 255))
                for img, depth in layers:
                    sw, sh = w * zoom, h * zoom
                    center_x = w / 2 + dx * w * (eased - 0.5) * depth
                    center_y = h / 2 + dy * h * (eased - 0.5) * depth
                    sx, sy = img.width / sw, img.height / sh
                    # Affine mapping from output canvas to source layer avoids rounding jitter.
                    matrix = (sx, 0, img.width / 2 - sx * center_x,
                              0, sy, img.height / 2 - sy * center_y)
                    transformed = img.transform((w, h), Image.Transform.AFFINE, matrix,
                                                resample=Image.Resampling.BICUBIC,
                                                fillcolor=(0, 0, 0, 0))
                    frame.alpha_composite(transformed)
                proc.stdin.write(frame.convert("RGB").tobytes())
            proc.stdin.close()
            if proc.wait() != 0:
                raise RuntimeError("ffmpeg failed")
            if not partial.is_file() or not partial.stat().st_size:
                raise RuntimeError("Encoder produced no output")
            if output.exists():
                raise FileExistsError(f"Refusing to overwrite {output}")
            partial.rename(output)
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.wait()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    render(args.manifest.resolve(), args.output.resolve())
    print(f"Rendered {args.output}")


if __name__ == "__main__":
    main()
