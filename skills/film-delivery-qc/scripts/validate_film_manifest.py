#!/usr/bin/env python3
"""Read-only structural/file audit. Does not inspect appearance, audio or ownership."""
import argparse, hashlib, json, re, sys
from pathlib import Path, PurePosixPath

REVIEWS=('visual','motion','continuity','lip_sync','audio_mix','subtitles','edit_pacing','rights','delivery')
NA_ALLOWED={'lip_sync','subtitles'}
ID=re.compile(r'^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$')
SHA=re.compile(r'^[a-fA-F0-9]{64}$')

def is_int(x): return type(x) is int

def nonempty(x): return isinstance(x,str) and bool(x.strip())

def valid_id(x): return isinstance(x,str) and bool(ID.fullmatch(x))

def safe_path(root, value):
    if not nonempty(value) or '\\' in value or ':' in value:raise ValueError('not a relative POSIX path')
    p=PurePosixPath(value)
    if p.is_absolute() or '..' in p.parts or p.as_posix()!=value:raise ValueError('unsafe/noncanonical path')
    f=(root / value).resolve(strict=True)
    if not f.is_relative_to(root) or not f.is_file():raise ValueError('outside root or not a regular file')
    return f

def digest(f):
    h=hashlib.sha256()
    with f.open('rb') as stream:
        for chunk in iter(lambda:stream.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def validate(doc, root, stage):
    errors=[];warn=[];asset_map={};verified=set();shot_ids=set();paths=set()
    def fail(message):errors.append(message)
    if not isinstance(doc,dict):return {'status':'FAIL','errors':['manifest must be object']}
    if doc.get('schema_version')!=1 or type(doc.get('schema_version')) is not int:fail('schema_version must be 1')
    if not valid_id(doc.get('episode_id')):fail('invalid episode_id')
    expected=doc.get('target_duration_ms');tol=doc.get('tolerance_ms',1000)
    if not is_int(expected) or expected<=0:fail('target_duration_ms must be positive integer');expected=None
    if not is_int(tol) or not 0<=tol<=10000:fail('tolerance_ms must be 0..10000');tol=0
    assets=doc.get('assets',[])
    if not isinstance(assets,list):fail('assets must be array');assets=[]
    for i,a in enumerate(assets):
        if not isinstance(a,dict) or not valid_id(a.get('id')):fail(f'asset {i}: invalid id or object');continue
        aid=a['id']
        if aid in asset_map:fail(f'{aid}: duplicate asset ID');continue
        asset_map[aid]=a
        if a.get('kind') not in ('reference','take','master','audio','subtitle','other'):fail(f'{aid}: invalid kind')
        if a.get('state') not in ('draft','approved','planned','rejected'):fail(f'{aid}: invalid state')
        if a.get('state')=='planned':
            if stage=='release':warn.append(f'{aid}: planned asset remains; cannot be selected for release')
            continue
        try:
            f=safe_path(root,a.get('path'))
            if f in paths:fail(f'{aid}: duplicate actual asset path')
            paths.add(f)
            if f.stat().st_size==0:fail(f'{aid}: empty file');continue
            expected_hash=a.get('sha256')
            if not isinstance(expected_hash,str) or not SHA.fullmatch(expected_hash):fail(f'{aid}: valid SHA-256 required');continue
            if digest(f).lower()!=expected_hash.lower():fail(f'{aid}: SHA-256 mismatch');continue
            verified.add(aid)
        except (OSError,ValueError) as exc:fail(f'{aid}: {exc}')
    shots=doc.get('shots');previous=0
    if not isinstance(shots,list) or not shots:fail('shots must be a nonempty array');shots=[]
    def selected(aid,kind,where,required):
        if not valid_id(aid):
            if required or aid is not None:fail(f'{where}: missing or invalid {kind} ID')
            return
        a=asset_map.get(aid)
        if not a or a.get('kind')!=kind:fail(f'{where}: unknown or wrong kind {kind} {aid}');return
        if stage=='release' and (a.get('state')!='approved' or aid not in verified):fail(f'{where}: {aid} is not a verified approved {kind}')
        elif a.get('state')=='rejected':fail(f'{where}: selected rejected {kind} {aid}')
    for i,s in enumerate(shots):
        if not isinstance(s,dict) or not valid_id(s.get('id')):fail(f'shot {i}: invalid object or id');continue
        sid=s['id']
        if sid in shot_ids:fail(f'{sid}: duplicate shot ID')
        shot_ids.add(sid)
        start,end=s.get('in_ms'),s.get('out_ms')
        if not is_int(start) or not is_int(end) or start<0 or end<=start:fail(f'{sid}: invalid timeline interval')
        else:
            if start!=previous:fail(f'{sid}: gap or overlap, expected in_ms={previous}, got {start}')
            previous=end
        if not nonempty(s.get('purpose')):fail(f'{sid}: missing shot purpose')
        refs=s.get('reference_ids',[])
        if not isinstance(refs,list):fail(f'{sid}: reference_ids must be array')
        else:
            if any(not valid_id(x) for x in refs):fail(f'{sid}: invalid reference ID')
            else:
                if len(set(refs))!=len(refs):fail(f'{sid}: duplicate reference ID')
                for aid in refs:selected(aid,'reference',sid,True)
        selected(s.get('take_id'),'take',sid,stage=='release')
    if expected is not None and abs(previous-expected)>tol:fail(f'timeline duration {previous}ms exceeds target tolerance ({expected} +/- {tol}ms)')
    if stage=='release':
        selected(doc.get('master_id'),'master','release',True)
        reviews=doc.get('reviews')
        if not isinstance(reviews,dict):fail('release requires review evidence');reviews={}
        for domain in REVIEWS:
            a=reviews.get(domain)
            if not isinstance(a,dict):fail(f'{domain}: no recorded review');continue
            state=a.get('status')
            if state not in ('PASS','NA') or (state=='NA' and domain not in NA_ALLOWED):fail(f'{domain}: blocking/unreviewed or invalid NA status')
            if not nonempty(a.get('evidence')):fail(f'{domain}: specific evidence or NA reason missing')
    return {'status':'FAIL' if errors else 'MANIFEST_VALID','stage':stage,'episode_id':doc.get('episode_id'),'shot_count':len(shot_ids),'timeline_duration_ms':previous,'verified_file_count':len(verified),'errors':errors,'warnings':warn,'release_quality':'NOT_DETERMINED_BY_THIS_TOOL'}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest',type=Path);parser.add_argument('--stage',choices=('plan','release'),default='plan');args=parser.parse_args()
    try:
        f=args.manifest.resolve(strict=True)
        data=json.loads(f.read_text(encoding='utf-8'))
        result=validate(data,f.parent,args.stage)
    except (OSError,ValueError,TypeError) as exc:result={'status':'FAIL','errors':[str(exc)],'release_quality':'NOT_DETERMINED_BY_THIS_TOOL'}
    print(json.dumps(result,ensure_ascii=False,indent=2));return 0 if result['status']=='MANIFEST_VALID' else 1
if __name__=='__main__':sys.exit(main())
