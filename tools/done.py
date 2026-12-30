#!/usr/bin/env python3
"""DONE: erase one finished job from a workshop. Run inside that repo's clone with GH_TOKEN set.
  python3 done.py <slug>         list what would be removed (deletes nothing)
  python3 done.py <slug> --yes   delete job folder, releases, tags, runs (logs + artifacts), then verify
Git history is left as it is."""
import os, re, sys, json, base64, subprocess, urllib.request

slug = sys.argv[1] if len(sys.argv) > 1 else ''
if not re.fullmatch(r'[a-z0-9][a-z0-9-]{2,}', slug): sys.exit(__doc__)
YES = '--yes' in sys.argv
TOK = os.environ.get('GH_TOKEN') or sys.exit('set GH_TOKEN first')
AUTH = 'AUTHORIZATION: basic ' + base64.b64encode(f'x-access-token:{TOK}'.encode()).decode()

def git(*a):
    r = subprocess.run(['git', '-c', f'http.extraheader={AUTH}', '-c', 'user.name=wattsupcit', '-c', 'user.email=348741950+wattsupcit@users.noreply.github.com', *a], capture_output=True, text=True)
    if r.returncode: sys.exit(f'git {a[0]} failed: {r.stderr.replace(TOK, "***")[:300]}')
    return r.stdout.strip()
os.chdir(git('rev-parse', '--show-toplevel'))
REPO = re.search(r'github\.com[/:]([^/]+/[^/]+?)(?:\.git)?$', git('remote', 'get-url', 'origin')).group(1)

def api(path, method='GET'):
    q = urllib.request.Request(f'https://api.github.com/repos/{REPO}{path}', method=method, headers={'Authorization': f'Bearer {TOK}', 'Accept': 'application/vnd.github+json'})
    with urllib.request.urlopen(q, timeout=120) as r:
        b = r.read(); return json.loads(b) if b else None

def pages(path, key=None):
    out, n = [], 1
    while True:
        x = api(f'{path}?per_page=100&page={n}'); x = x[key] if key else x
        out += x; n += 1
        if len(x) < 100: return out

tag_re = re.compile(rf'(?:pixel-|stills-)?{slug}(?:-stills)?-\d+')

def scan():
    git('pull', '-q', '--rebase')
    folders = [d for d in (f'jobs/{slug}', f'pixel/jobs/{slug}') if git('ls-files', d)]
    rels = [r for r in pages('/releases') if tag_re.fullmatch(r['tag_name'])]
    tags = [t['ref'].split('refs/tags/')[1] for t in api('/git/matching-refs/tags/') if tag_re.fullmatch(t['ref'].split('refs/tags/')[1])]
    titles = {f'render {slug}', f'stills {slug}', f'pixel {slug}'}
    runs = {r['id']: r['status'] for r in pages('/actions/runs', 'workflow_runs') if r['display_title'] in titles}
    for a in pages('/actions/artifacts', 'artifacts'):
        if a['name'] != f'video-{slug}': continue
        if a.get('workflow_run'): runs.setdefault(a['workflow_run']['id'], 'completed')
        elif YES and not a.get('expired'): api(f'/actions/artifacts/{a["id"]}', 'DELETE')
    return folders, rels, tags, runs

folders, rels, tags, runs = scan()
print(f'{REPO}: folders={folders} releases={[r["tag_name"] for r in rels]} tags={tags} runs={len(runs)}')
if any(s != 'completed' for s in runs.values()): sys.exit('STOP: a run for this job is still going. Nothing deleted.')
if not YES: sys.exit(0)
if folders:
    git('rm', '-rq', *folders); git('commit', '-qm', f'done: remove job {slug}'); git('push', '-q', 'origin', 'HEAD:main')
for d in folders: subprocess.run(['rm', '-rf', d])
for r in rels: api(f'/releases/{r["id"]}', 'DELETE')
for t in tags: api(f'/git/refs/tags/{t}', 'DELETE')
for i in runs: api(f'/actions/runs/{i}', 'DELETE')
left = scan()
if any(left): sys.exit(f'LEFT OVER: folders={left[0]} releases={len(left[1])} tags={left[2]} runs={len(left[3])}')
print(f'CLEAN: nothing left for {slug} in {REPO} (git history unchanged)')
