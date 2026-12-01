"""Print the current Core release's optional requirements used by the clean-process test."""

import json
from importlib import resources

components = resources.files("homeassistant.components")
domains = (
    "frontend",
    "hassio",
    "ffmpeg",
    "radio_frequency",
    "infrared",
    "conversation",
    "camera",
    "assist_pipeline",
    "tts",
)
for domain in domains:
    manifest = json.loads((components / domain / "manifest.json").read_text())
    for requirement in manifest.get("requirements", []):
        print(requirement)
