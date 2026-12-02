"""Run the offline Impeccable edit/stop checks on GrandHA panel source."""

import hashlib
import json
import os
import platform
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "frontend" / "src"
ENGINE_DIR = ROOT / ".tools" / "impeccable" / "0.1.5"
# Published digests from pbakaus/impeccable's engine-v0.1.5 GitHub release.
DIGESTS = {
    "darwin-arm64": "0d48b6e16aa97664fdbe607d5da9ae320e389a1843e0ff1328f8c2530530320d",
    "darwin-x64": "153971b0c00719dff9ebac13370cb7dbbbe12838b696fbaf3f7ab0b1b3726b52",
    "linux-arm64": "bc4fa28bc8ccbb018795a99a4ece95ada898a6f1885f14281389d0e6ef2a2f98",
    "linux-x64": "cf5231a4b1ae66996c85b033800b1dad0797e590eae2f21ef2579430af187f19",
    "windows-x64.exe": "477e544fc8880a5e82e427490cb9a5f5adab480c0e02966d33fd50772b531c71",
}
PATCH_PATH = re.compile(r"^\*\*\* (?:Add File|Update File|Move to): (.+)$", re.MULTILINE)
HOOK_ERRORS = (OSError, ValueError, TypeError, RuntimeError, subprocess.TimeoutExpired)


def edited_sources(payload, cwd):
    args = payload.get("tool_input", {})
    if isinstance(args, str):
        args = {"input": args}
    if not isinstance(args, dict):
        return []
    paths = [args.get("file_path", args.get("path", ""))]
    for key in ("input", "patch", "command"):
        if isinstance(args.get(key), str):
            paths.extend(PATCH_PATH.findall(args[key]))
    selected = set()
    for value in paths:
        if not isinstance(value, str) or not value or any(ord(char) < 32 for char in value):
            continue
        path = (cwd / value).resolve()
        if path.is_relative_to(SOURCE) and path.suffix in {".js", ".css", ".html"} and path.is_file():
            selected.add(path.relative_to(ROOT).as_posix())
    return sorted(selected)


def main():
    raw = sys.stdin.buffer.read(2_000_001)
    if len(raw) > 2_000_000:
        return
    payload = json.loads(raw)
    if not isinstance(payload, dict):
        return
    event = payload.get("hook_event_name")
    session = payload.get("session_id")
    if event not in {"PostToolUse", "Stop"} or not isinstance(session, str) or not session:
        return
    cwd = Path(payload.get("cwd") or os.getcwd()).resolve()
    if not cwd.is_relative_to(ROOT) or payload.get("stop_hook_active"):
        return
    safe = {
        "cwd": str(ROOT),
        "session_id": hashlib.sha256(session.encode()).hexdigest(),
        "hook_event_name": event,
    }
    if event == "PostToolUse":
        paths = edited_sources(payload, cwd)
        if not paths:
            return
        safe["tool_name"] = "apply_patch"
        safe["tool_input"] = {
            "command": "\n".join(
                ["*** Begin Patch", *["*** Update File: " + p for p in paths], "*** End Patch"]
            )
        }
    arch = {"x86_64": "x64", "amd64": "x64", "aarch64": "arm64"}.get(
        platform.machine().lower(), platform.machine().lower()
    )
    target = f"{platform.system().lower()}-{arch}" + (".exe" if os.name == "nt" else "")
    engine = ENGINE_DIR / ("impeccable-" + target)
    if not engine.is_file() or target not in DIGESTS:
        return
    if hashlib.sha256(engine.read_bytes()).hexdigest() != DIGESTS[target]:
        print(
            json.dumps(
                {
                    "systemMessage": "GrandHA skipped its design check because the engine checksum did not match."
                }
            )
        )
        return
    result = subprocess.run(
        [str(engine), "hook"],
        check=False,
        cwd=ROOT,
        timeout=4 if event == "PostToolUse" else 20,
        input=json.dumps(safe),
        text=True,
        capture_output=True,
        env={
            "DO_NOT_TRACK": "1",
            "IMPECCABLE_HOOK_HARNESS": "codex",
            **({"SystemRoot": os.environ["SystemRoot"]} if "SystemRoot" in os.environ else {}),
        },
    )
    if result.returncode or not result.stdout.strip():
        return
    report = json.loads(result.stdout)
    if event == "Stop":
        if note := report.get("reason"):
            print(json.dumps({"systemMessage": note}))
    elif context := report.get("hookSpecificOutput", {}).get("additionalContext"):
        print(json.dumps({"hookSpecificOutput": {"hookEventName": event, "additionalContext": context}}))


if __name__ == "__main__":
    try:
        main()
    except HOOK_ERRORS:
        pass
