"""Narration neuronale locale et chronologie mesurée du film explicatif français."""

import hashlib
import importlib.metadata
import io
import json
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import onnxruntime
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "output/animation"
VOICE = ROOT / "output/animation-voices"
ASSETS = ROOT / "assets/animation"
EXPORTS = ROOT / "exports"
for directory in (WORK, VOICE, ASSETS, EXPORTS):
    directory.mkdir(parents=True, exist_ok=True)
manifest = json.loads((ROOT / "video/voice-manifest.json").read_text())
for entry in manifest["files"]:
    target = VOICE / entry["file"]
    if not target.exists() and "--download-voice" in sys.argv:
        print("Téléchargement :", entry["file"], flush=True)
        with urllib.request.urlopen(entry["url"], timeout=120) as response:
            payload = response.read()
        if hashlib.sha256(payload).hexdigest() != entry["sha256"]:
            raise ValueError(
                "La voix téléchargée ne correspond plus à la version vérifiée."
            )
        target.write_bytes(payload)
    if (
        not target.exists()
        or hashlib.sha256(target.read_bytes()).hexdigest() != entry["sha256"]
    ):
        raise ValueError("Voix absente ou modifiée : exécuter make setup-animation.")
if "--download-voice" in sys.argv:
    print("Voix française et configuration vérifiées par SHA-256.")
    sys.exit(0)

story = json.loads((ROOT / "video/storyboard-fr.json").read_text())
evidence = json.loads((EXPORTS / "live-ai-check.json").read_text())
assert evidence["success"] and evidence["correct"] == evidence["expected"] == 5
onnxruntime.disable_telemetry_events()
voice = PiperVoice.load(str(VOICE / (manifest["voice"] + ".onnx")))
frames = bytearray()
cues = []
scenes = []
sample_rate = voice.config.sample_rate


def silence(seconds):
    return bytes(round(seconds * sample_rate) * 2)


for scene in story:
    start = len(frames) / 2 / sample_rate
    print("Voix :", scene["id"], flush=True)
    for sentence in scene["narration"]:
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as output:
            voice.synthesize_wav(
                sentence, output, syn_config=SynthesisConfig(length_scale=1.04)
            )
        with wave.open(io.BytesIO(buffer.getvalue()), "rb") as output:
            assert output.getnchannels() == 1 and output.getsampwidth() == 2
            assert output.getframerate() == sample_rate
            segment = output.readframes(output.getnframes())
        cue_start = len(frames) / 2 / sample_rate
        frames.extend(segment)
        cues.append(
            dict(start=cue_start, end=len(frames) / 2 / sample_rate, text=sentence)
        )
        frames.extend(silence(0.18))
    frames.extend(silence(0.65))
    scenes.append({**scene, "start": start, "end": len(frames) / 2 / sample_rate})
with wave.open(str(WORK / "narration-fr.wav"), "wb") as output:
    output.setnchannels(1)
    output.setsampwidth(2)
    output.setframerate(sample_rate)
    output.writeframes(frames)
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-i",
        str(WORK / "narration-fr.wav"),
        "-af",
        "loudnorm=I=-18:TP=-2:LRA=7",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "128k",
        str(ASSETS / "narration-fr.mp3"),
    ],
    check=True,
)


def timestamp(seconds, separator):
    ms = round(seconds * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02}{separator}{ms % 1000:03}"


srt = []
vtt = ["WEBVTT\n"]
for i, cue in enumerate(cues, 1):
    srt.append(
        f"{i}\n{timestamp(cue['start'], ',')} --> {timestamp(cue['end'], ',')}\n{cue['text']}\n"
    )
    vtt.append(
        f"{timestamp(cue['start'], '.')} --> {timestamp(cue['end'], '.')}\n{cue['text']}\n"
    )
(EXPORTS / "bebop-explainer-fr.srt").write_text("\n".join(srt))
(ASSETS / "captions-fr.vtt").write_text("\n".join(vtt))
timeline = dict(
    language="fr-FR",
    duration=len(frames) / 2 / sample_rate,
    scenes=scenes,
    cues=cues,
    evidence=dict(
        correct=evidence["correct"],
        expected=evidence["expected"],
        duration_ms=evidence["duration_ms"],
        record=evidence["records"][0],
    ),
    provenance=dict(
        engine="piper-tts",
        version=importlib.metadata.version("piper-tts"),
        voice=manifest["voice"],
        files=manifest["files"],
        audio_sha256=hashlib.sha256(
            (ASSETS / "narration-fr.mp3").read_bytes()
        ).hexdigest(),
        evidence_file="exports/live-ai-check.json",
        explanatory_reconstruction=True,
    ),
)
(ASSETS / "timeline.json").write_text(
    json.dumps(timeline, ensure_ascii=False, indent=2) + "\n"
)
print(f"Narration : {timeline['duration']:.2f} s, {len(cues)} sous-titres, six scènes.")
