#!/usr/bin/env python3
"""Check the AI drama pack without imposing unrelated project skill templates."""
import ast
import re
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
NAMES=('ai-drama-episode-producer', 'ai-drama-story-engine', 'ai-production-designer', 'ai-video-model-router', 'character-architect', 'cinematic-director', 'cinematic-setpiece-director', 'continuity-supervisor', 'dialogue-subtext-writer', 'episode-qa', 'fantasy-series-showrunner', 'film-delivery-qc', 'performance-director', 'reference-first-visual-production', 'veo-shot-planner', 'vertical-drama-retention-director')
errors=[]
def check(path, name):
    if not path.is_file(): errors.append(f'{path}: missing'); return ''
    content=path.read_text(encoding='utf-8')
    m=re.match(r'^---\n(.*?)\n---\n',content,re.S)
    if not m or not re.search(r'^name:\s*'+re.escape(name)+r'\s*$',m[1],re.M) or not re.search(r'^description:\s*\S',m[1],re.M):
        errors.append(f'{path}: invalid name/description frontmatter')
    for match in re.finditer(r'\]\(([^)\s]+)\)',content):
        ref=match[1].split('#',1)[0]
        if not ref or re.match(r'^[a-zA-Z]+:',ref):continue
        target=(path.parent/ref).resolve()
        if not target.is_relative_to(ROOT) or not target.exists():errors.append(f'{path}: unresolved or escaping reference {ref}')
    return content
for name in NAMES:
    canonical=ROOT/'skills'/name/'SKILL.md'
    entry=ROOT/'.agents'/'skills'/name/'SKILL.md'
    check(canonical,name);check(entry,name)
    claude=ROOT/'.claude'/'skills'/name
    if not claude.is_symlink() or claude.resolve()!=entry.parent.resolve(): errors.append(f'{name}: missing or wrong Claude alias')
checker=ROOT/'skills/film-delivery-qc/scripts/validate_film_manifest.py'
try: ast.parse(checker.read_text(encoding='utf-8'))
except (OSError,SyntaxError) as e:errors.append(str(e))
if errors:
    print('FAIL\n'+'\n'.join(errors));sys.exit(1)
print(f'OK: {len(NAMES)} canonical AI drama skills, Codex entrypoints, Claude aliases and linked references')
