#!/usr/bin/env python3
"""Convert a private approved WAV ZIP to level-matched mono AAC on macOS."""

import argparse
import math
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import wave
import zipfile


def normalize(source, destination):
    with wave.open(source, "rb") as audio:
        if (audio.getnchannels(), audio.getsampwidth(), audio.getframerate()) != (1, 2, 16000):
            raise ValueError("Expected mono 16-bit, 16 kHz WAV")
        frame_count = audio.getnframes()
        if not 0 < frame_count <= 240000:
            raise ValueError("Expected a clip up to 15 seconds")
        samples = struct.unpack(f"<{frame_count}h", audio.readframes(frame_count))

    peak = max(abs(sample) for sample in samples)
    rms = math.sqrt(sum(sample * sample for sample in samples) / len(samples))
    gain = min(10 ** (12 / 20), 32767 * 10 ** (-20 / 20) / max(rms, 1),
               32767 * 10 ** (-3 / 20) / max(peak, 1))
    with wave.open(str(destination), "wb") as output:
        output.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
        output.writeframes(struct.pack(f"<{frame_count}h", *(round(sample * gain) for sample in samples)))


def export(archive_path, destination, encoder):
    with zipfile.ZipFile(archive_path) as archive:
        entries = archive.infolist()
        names = [entry.filename for entry in entries]
        if (len(entries) > 200 or len(names) != len(set(names)) or any(
            not re.fullmatch(r"(uppies|doonies|neutral)-[a-f0-9-]{36}\.wav", entry.filename)
            or not 44 < entry.file_size <= 480044 for entry in entries
        )):
            raise ValueError("Expected a ZIP from the Ba’ Battle approved recordings export")
        if destination.exists():
            raise FileExistsError(destination)

        with tempfile.TemporaryDirectory(dir=destination.parent) as stage:
            stage = Path(stage)
            converted = stage / "game-audio"
            converted.mkdir(mode=0o700)
            wave_path = stage / "normalized.wav"
            for entry in entries:
                with archive.open(entry) as source:
                    normalize(source, wave_path)
                target = converted / Path(entry.filename).with_suffix(".m4a")
                subprocess.run([encoder, "-f", "m4af", "-d", "aac", "-b", "48000",
                                str(wave_path), str(target)], check=True)
            converted.rename(destination)
    return len(entries)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("approved_zip", type=Path)
    parser.add_argument("output_directory", type=Path)
    args = parser.parse_args()
    encoder = shutil.which("afconvert")
    if not encoder:
        parser.error("macOS afconvert is required.")
    count = export(args.approved_zip, args.output_directory, encoder)
    print(f"Exported {count} AAC clips into {args.output_directory}")
