#!/usr/bin/env python3
"""Generate or verify the deterministic Spatial Seed PWA precache manifest."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit, unquote


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "apps/web/pwa/precache-manifest.json"
SOURCE_ROOTS = (ROOT / "apps/web", ROOT / "packages", ROOT / "vendor")
DIAGNOSTIC_PACKAGE_ROOTS = {
    ROOT / "packages/benchmarks",
    ROOT / "packages/resource-audit",
    ROOT / "packages/runtime-test-plugin",
    ROOT / "packages/tests",
    ROOT / "packages/experiment-plugin",  # Optional starter content, not runtime infrastructure.
}
ALLOWED_SUFFIXES = {
    ".css", ".html", ".js", ".mjs", ".json", ".png", ".svg", ".webmanifest"
}
EXCLUDED = {OUTPUT, ROOT / "apps/web/diagnostico-malha-local.html"}


def avatar_dependencies(root: Path) -> set[str]:
    # Exactly the existing composed avatar and referenced glTF files; not the asset library.
    recipe_path = root / "apps/gamebras-s147/personagem-j2.json"
    recipe = json.loads(recipe_path.read_text(encoding="utf-8"))
    if recipe.get("schema") != "gamebras-character-composition-v1":
        raise ValueError("Receita de avatar incompatível")
    files = {recipe_path.relative_to(root).as_posix()}
    base = (recipe_path.parent / recipe.get("assetBase", "./")).resolve()
    if base != root.resolve():
        raise ValueError("Base da receita de avatar incompatível")
    def include(path: Path):
        path = path.resolve()
        if not path.is_relative_to(root.resolve()) or not path.is_file():
            raise ValueError(f"Asset do avatar ausente ou fora do repositório: {path}")
        files.add(path.relative_to(root.resolve()).as_posix())
        if path.suffix == ".gltf":
            data = json.loads(path.read_text(encoding="utf-8"))
            for item in data.get("buffers", []) + data.get("images", []):
                uri = item.get("uri")
                if not uri or uri.startswith("data:"):
                    continue
                parsed = urlsplit(uri)
                if parsed.scheme or parsed.netloc or parsed.query or parsed.fragment:
                    raise ValueError(f"URI glTF não portátil: {uri}")
                dep = (path.parent / unquote(parsed.path)).resolve()
                if not dep.is_relative_to(path.parent.resolve()) or dep.suffix == ".gltf":
                    raise ValueError(f"Dependência glTF não local: {uri}")
                include(dep)
    paths = [recipe["avatar"], recipe["animationSource"], recipe["fallbackAnimationSource"],
             *(item["path"] for item in recipe.get("accessories", {}).values())]
    for path in paths:
        include(base / path)
    return files


def collect_files() -> list[str]:
    files = set()
    for source_root in SOURCE_ROOTS:
        for path in source_root.rglob("*"):
            if any(path.is_relative_to(root) for root in DIAGNOSTIC_PACKAGE_ROOTS):
                continue
            if (
                path.is_file()
                and (path.suffix in ALLOWED_SUFFIXES or path in {ROOT / "apps/web/systems/agent-handbook.md", ROOT / "apps/web/player/instrucoes-llm-r1.md", ROOT / "apps/web/player/instrucoes-llm-r2.md"})
                and path not in EXCLUDED
            ):
                files.add(path.relative_to(ROOT).as_posix())
    # Only the two tiny R9a original effects; other audio remains on demand.
    for name in ("r9a-swing.wav", "r9a-impact.wav"):
        sample = ROOT / "apps/web/assets/audio" / name
        if not sample.is_file():
            raise ValueError(f"Amostra R9a ausente: {sample}")
        files.add(sample.relative_to(ROOT).as_posix())
    # Local optional GPL-2 bank: cache only if installed; publication requires license review.
    bank = ROOT / "apps/web/assets/audio/soundfonts/TimGM6mb.sf2"
    if bank.is_file():
        files.add(bank.relative_to(ROOT).as_posix())
    files.update(avatar_dependencies(ROOT))
    # Startup can open the default demo without any user request; cache its project too.
    demo_manifest = ROOT / "apps/web/assets/demo/default-game.manifest.json"
    demo = json.loads(demo_manifest.read_text(encoding="utf-8"))
    project = (demo_manifest.parent / demo["project"]).resolve()
    if not project.is_relative_to((ROOT / "apps/web").resolve()) or not project.is_file():
        raise ValueError("Projeto demo ausente ou fora do aplicativo")
    files.add(project.relative_to(ROOT).as_posix())
    return sorted(files)


def render_manifest() -> str:
    build = json.loads((ROOT / "apps/web/build-info.json").read_text(encoding="utf-8"))["build"]
    payload = {"schemaVersion": 1, "build": build, "files": collect_files()}
    return json.dumps(payload, ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--check",
        action="store_true",
        help="fail if the checked-in manifest is not current",
    )
    args = parser.parse_args()
    expected = render_manifest()

    if args.check:
        current = OUTPUT.read_text(encoding="utf-8") if OUTPUT.exists() else ""
        if current != expected:
            print("PWA precache manifest is stale; run tools/generate_pwa_precache.py")
            return 1
        print(f"PWA precache manifest is current ({len(collect_files())} files).")
        return 0

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(expected, encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(ROOT)} ({len(collect_files())} files).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
