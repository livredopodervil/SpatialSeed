#!/usr/bin/env python3
"""Read-only RC inventory. No staging, publication, license approval or remote calls."""
import argparse
import json
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit


def audit(root, inventory):
    root = root.resolve()
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=root).decode('utf-8', 'surrogateescape')
    def names(*args):
        return set(filter(None, git(*args).split('\0')))
    if Path(git('rev-parse', '--show-toplevel').strip()).resolve() != root:
        raise ValueError('Checkout não corresponde à raiz Git')
    if Path(inventory['root']).resolve() != root or inventory['head'] != git('rev-parse', 'HEAD').strip():
        raise ValueError('Inventário de recursos pertence a outra base')
    tracked = names('ls-files', '-z')
    untracked = names('ls-files', '--others', '--exclude-standard', '-z')
    unstaged = names('diff', '--name-only', '-z')
    staged = names('diff', '--cached', '--name-only', '-z')
    def file(rel):
        p = root / rel
        if not p.resolve().is_relative_to(root) or p.is_symlink() or not p.is_file():
            return None
        return p
    def read(rel):
        p = file(rel)
        if p is None:
            raise ValueError('Arquivo obrigatório ausente ou inseguro: ' + rel)
        return json.loads(p.read_text(encoding='utf-8'))
    manifest = 'apps/web/pwa/precache-manifest.json'
    catalog = 'apps/web/player/catalog.json'
    required = set(read(manifest)['files']) | {manifest, catalog, 'apps/web/player/index.html'}
    for item in read(catalog)['entries']:
        required.add((Path(catalog).parent / item['path']).as_posix())
    references = set()
    for item in inventory['assets']:
        required.add(item['path'])
        for ref in item.get('candidate', {}).get('reference_strings', []):
            if ref.startswith(('apps/', 'packages/', 'vendor/')):
                references.add(ref)
    # Composition references may include optional layers; inspect without claiming
    # that each is loaded at runtime. Expand glTF images and buffers one level.
    unresolved = []
    for rel in sorted(references):
        if not rel.lower().endswith('.gltf') or file(rel) is None:
            continue
        try:
            model = read(rel)
            for key in ('images', 'buffers'):
                for entry in model.get(key, []):
                    uri = entry.get('uri')
                    if not uri or uri.startswith('data:'):
                        continue
                    u = urlsplit(uri)
                    if u.scheme or u.netloc or u.path.startswith('/') or u.query or u.fragment:
                        unresolved.append({'model': rel, 'uri': uri})
                        continue
                    p = (root / Path(rel).parent / unquote(u.path)).resolve()
                    if p.is_relative_to(root):
                        references.add(p.relative_to(root).as_posix())
                    else:
                        unresolved.append({'model': rel, 'uri': uri})
        except (OSError, ValueError, TypeError, KeyError) as e:
            unresolved.append({'model': rel, 'error': str(e)})
    def describe(paths):
        result = {'count': len(paths), 'missing': [], 'not_in_index': [], 'ignored_or_unlisted': [], 'unstaged': [], 'staged': []}
        for rel in sorted(paths):
            if file(rel) is None:
                result['missing'].append(rel)
            if rel not in tracked:
                result['not_in_index'].append(rel)
                if rel not in untracked and file(rel) is not None:
                    result['ignored_or_unlisted'].append(rel)
            if rel in unstaged:
                result['unstaged'].append(rel)
            if rel in staged:
                result['staged'].append(rel)
        return result
    return {'schema': 'spatialseed.release-preflight/1', 'root': str(root), 'head': inventory['head'],
            'branch': git('branch', '--show-current').strip(), 'build': read('apps/web/build-info.json')['build'],
            'catalog_entries': len(read(catalog)['entries']), 'required': describe(required),
            'composition_references_review': describe(references), 'unresolved_gltf_uris': unresolved,
            'all_untracked': sorted(untracked), 'all_unstaged': sorted(unstaged), 'all_staged': sorted(staged),
            'publication_authorized': False,
            'note': 'Inventário técnico local, não lista automática de git add. Referências opcionais precisam ser interpretadas; não verifica licenças, testes visuais ou publicação remota.'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    p.add_argument('--inventory', type=Path, required=True)
    a = p.parse_args()
    print(json.dumps(audit(a.root, json.loads(a.inventory.read_text(encoding='utf-8'))), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
