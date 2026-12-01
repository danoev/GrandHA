"""Build the manual installation ZIP or a verified release with corresponding source."""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
from pathlib import Path
from runpy import run_path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "lighting_studio"
RUNTIME = ROOT / "custom_components" / DOMAIN
REQUIRED = {
    "__init__.py",
    "manifest.json",
    "config_flow.py",
    "switch.py",
    "api.py",
    "runtime.py",
    "fixtures.py",
    "compiler.py",
    "engine.py",
    "dispatcher.py",
    "models.py",
    "repository.py",
    "diagnostics.py",
    "const.py",
    "services.yaml",
    "translations/en.json",
    "frontend/grandha-panel.js",
    "brand/icon.png",
}


def build(destination: Path) -> Path:
    metadata = json.loads((RUNTIME / "manifest.json").read_text())
    version = metadata["version"]
    frontend = json.loads((ROOT / "frontend/package.json").read_text())
    runtime = run_path(str(RUNTIME / "const.py"))
    if (
        runtime["VERSION"] != version
        or metadata["domain"] != DOMAIN
        or frontend["version"] != version
        or not metadata["config_flow"]
    ):
        raise ValueError("Manifest, domain and frontend versions must agree.")
    marketplace = json.loads((ROOT / "hacs.json").read_text())
    if marketplace["name"] != metadata["name"] or not marketplace["homeassistant"]:
        raise ValueError("Invalid Marketplace metadata.")
    if version not in (RUNTIME / "frontend/grandha-panel.js").read_text().splitlines()[0]:
        raise ValueError("Rebuild the bundled frontend for this version.")
    paths = {
        p.relative_to(RUNTIME).as_posix(): p
        for p in RUNTIME.rglob("*")
        if p.is_file() and p.suffix in {".py", ".js", ".json", ".yaml", ".png"} and not p.is_symlink()
    }
    if missing := REQUIRED - paths.keys():
        raise ValueError(f"Missing runtime files: {sorted(missing)}")
    paths["LICENSE"] = RUNTIME / "LICENSE"
    paths["NOTICE"] = RUNTIME / "NOTICE"
    if paths["LICENSE"].read_bytes() != (ROOT / "LICENSE").read_bytes():
        raise ValueError("The integration and source must ship the same licence text.")
    if "SPDX-License-Identifier: GPL-3.0-only" not in paths["NOTICE"].read_text():
        raise ValueError("Missing GrandHA licence notice.")
    if hashlib.sha256(paths["LICENSE"].read_bytes()).hexdigest() != (
        "3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986"
    ):
        raise ValueError("The project requires the approved, unmodified GPL version 3 text.")
    destination.mkdir(parents=True, exist_ok=True)
    archive = destination / f"GrandHA-{version}.zip"
    with ZipFile(archive, "w") as bundle:
        for rel, path in sorted(paths.items()):
            if path.suffix == ".json":
                json.loads(path.read_bytes())
            if path.suffix == ".py":
                compile(path.read_bytes(), rel, "exec")
            info = ZipInfo(f"custom_components/{DOMAIN}/{rel}", date_time=(2026, 11, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            bundle.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(archive) as verify:
        if broken := verify.testzip():
            raise ValueError(f"Archive verification failed at {broken}")
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    archive.with_suffix(".zip.sha256").write_text(f"{digest}  {archive.name}\n")
    return archive


def build_release(destination: Path) -> list[Path]:
    """Package HEAD, verify corresponding source, then expose the finished artifacts."""
    subprocess.run(["git", "diff", "--exit-code", "--quiet", "HEAD", "--"], cwd=ROOT, check=True)
    destination.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=destination) as directory:
        staging = Path(directory)
        install = build(staging)
        prefix = install.stem + "/"
        source = staging / f"{install.stem}-source.zip"
        subprocess.run(
            ["git", "archive", "--format=zip", f"--prefix={prefix}", "-o", str(source.resolve()), "HEAD"],
            cwd=ROOT,
            check=True,
        )
        with ZipFile(source) as sources, ZipFile(install) as installed:
            runtime_root = f"{prefix}custom_components/{DOMAIN}/"
            source_runtime = {
                entry.filename.removeprefix(prefix)
                for entry in sources.infolist()
                if entry.filename.startswith(runtime_root) and not entry.is_dir()
            }
            if source_runtime != set(installed.namelist()):
                raise ValueError("Installation and corresponding source contain different runtime files.")
            for entry in installed.namelist():
                if installed.read(entry) != sources.read(prefix + entry):
                    raise ValueError(f"Installation and corresponding source differ at {entry}")
            if broken := sources.testzip():
                raise ValueError(f"Source archive verification failed at {broken}")
        sums = staging / f"{install.stem}-SHA256SUMS"
        sums.write_text(
            "".join(
                f"{hashlib.sha256(artifact.read_bytes()).hexdigest()}  {artifact.name}\n"
                for artifact in (install, source)
            )
        )
        return [artifact.replace(destination / artifact.name) for artifact in (install, source, sums)]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    parser.add_argument("--release", action="store_true", help="Package a clean Git HEAD with source and checksums")
    args = parser.parse_args()
    for artifact in build_release(args.output) if args.release else [build(args.output)]:
        print(artifact)
