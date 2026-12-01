"""Load the shared pure-Python modules without importing the HA lifecycle module."""

from pathlib import Path

__path__ = [str(Path(__file__).resolve().parents[2] / "custom_components" / "lighting_studio")]
