#!/usr/bin/env python3
"""Relay helper for Komatsu-Workshop (v6). Requires env GH_TOKEN (never print it).
  python3 relay.py setup [dir]                  clone or update the repo (default ./Komatsu-Workshop)
  python3 relay.py save <slug> ["message"]      SAVE: commit everything in jobs/<slug>, push, then VERIFY it is on GitHub
  python3 relay.py push <slug> ["message"]      older, unverified version of save
  python3 relay.py dispatch <slug> [shards=12] [first] [last] [--force]
  python3 relay.py stills <slug> <frames>
  python3 relay.py status [n=3]                 latest runs and their jobs
  python3 relay.py fetch <slug> [outdir=.]      download the newest release files for the job
  python3 relay.py cleanup <slug>               DONE: delete jobs/<slug>, its releases and tags (run inside the clone)"""
import os, sys, json, base64, subprocess, urllib.request, urllib.error

REPO = "wattsupcit/Komatsu-Workshop"
API = f"https://api.github.com/repos/{REPO}"
TOK = os.environ.get("GH_TOKEN") or sys.exit("set GH_TOKEN first")
HDR = {"Authorization": f"Bearer {TOK}", "Accept": "application/vnd.github+json"}
AUTH = "AUTHORIZATION: basic " + base64.b64encode(f"x-access-token:{TOK}".encode()).decode()


def api(path, method="GET", body=None, raw=False, accept=None):
    h = dict(HDR)
    if accept:
        h["Accept"] = accept
    req = urllib.request.Request(
        path if path.startswith("http") else API + path,
        method=method,
        headers=h,
        data=json.dumps(body).encode() if body is not None else None,
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            d = r.read()
            return d if raw else (json.loads(d) if d else {})
    except urllib.error.HTTPError as e:
        sys.exit(f"GitHub {e.code} on {method} {path}: {e.read().decode()[:200]}")


def git(*a, check=True):
    return subprocess.run(
        ["git", "-c", f"http.extraheader={AUTH}", *a],
        check=check,
        capture_output=True,
        text=True,
    )


def runs(n):
    out = []
    for r in api(f"/actions/runs?per_page={n}")["workflow_runs"]:
        js = api(f"/actions/runs/{r['id']}/jobs")["jobs"]
        out.append((r, js))
    return out


def purge_runs(slug):
    """Delete this job's workflow runs (their logs and run files go with them). Called by cleanup."""
    base = f"https://api.github.com/repos/{REPO}"

    def call(u, m="GET"):
        rq = urllib.request.Request(
            base + u,
            method=m,
            headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"]},
        )
        b = urllib.request.urlopen(rq).read()
        return json.loads(b) if b else None

    def every(u, key):
        n = 1
        while True:
            x = call(f"{u}?per_page=100&page={n}")[key]
            yield from x
            n += 1
            if len(x) < 100:
                return

    ids = {
        r["id"]
        for r in every("/actions/runs", "workflow_runs")
        if r["display_title"] in (f"render {slug}", f"stills {slug}") and r["status"] == "completed"
    }
    ids |= {
        a["workflow_run"]["id"]
        for a in every("/actions/artifacts", "artifacts")
        if a["name"] == f"video-{slug}"
    }
    for i in ids:
        call(f"/actions/runs/{i}", "DELETE")
    print(f"deleted {len(ids)} run(s) with their logs and files")


def check_dispatch_gate(slug, force=False):
    """v6 hard approval lock: refuse render dispatch if stage_state.json exists and Stage 3 is not Boss-approved."""
    if force:
        return
    root = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    base = root.stdout.strip() if root.returncode == 0 else os.getcwd()
    st_path = os.path.join(base, "jobs", slug, "stage_state.json")
    if not os.path.exists(st_path):
        return
    try:
        with open(st_path, "r", encoding="utf-8") as f:
            st = json.load(f)
    except Exception as e:
        sys.exit(f"BLOCKED: could not read {st_path}: {e}")
    s3 = st.get("stages", {}).get("3", {})
    if s3.get("status") != "approved":
        sys.exit(
            f"BLOCKED: Stage 3 for '{slug}' is '{s3.get('status', 'unknown')}', not 'approved'.\n"
            f"Wait for Boss approval first, then run: python3 tools/gate.py approve {slug} 3"
        )


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    c, a = sys.argv[1], sys.argv[2:]
    if c == "setup":
        d = a[0] if a else "Komatsu-Workshop"
        if os.path.isdir(d + "/.git"):
            git("-C", d, "pull", "-q", "--ff-only")
        else:
            git("clone", "-q", f"https://github.com/{REPO}.git", d)
        subprocess.run(["git", "-C", d, "config", "user.email", "348741950+wattsupcit@users.noreply.github.com"])
        subprocess.run(["git", "-C", d, "config", "user.name", "wattsupcit"])
        print("ready:", d)
    elif c == "save":
        slug = a[0]
        msg = a[1] if len(a) > 1 else f"save {slug}"
        root = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
        if root.returncode:
            sys.exit("run this inside the Komatsu-Workshop clone")
        os.chdir(root.stdout.strip())
        os.makedirs(f"jobs/{slug}", exist_ok=True)
        subprocess.run(["git", "add", "-A", f"jobs/{slug}"], check=True)
        if subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode:
            subprocess.run(["git", "commit", "-qm", msg], check=True)
        p = git("pull", "--rebase", "--autostash", "-q", "origin", "main", check=False)
        if p.returncode:
            sys.exit("SAVE FAILED (pull/rebase): " + p.stderr[:300])
        p = git("push", "-q", "origin", "HEAD:main", check=False)
        if p.returncode:
            sys.exit("SAVE FAILED (push): " + p.stderr[:300])
        head = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
        import time
        for _ in range(8):
            remote = api("/commits/main")["sha"]
            if remote == head:
                break
            time.sleep(2)
        try:
            files = api(f"/contents/jobs/{slug}?ref={head}")
        except SystemExit:
            files = []
        ok = head == remote
        print(("SAVED and verified on GitHub" if ok else "WARNING: remote differs from local after push") + f" (commit {head[:7]})")
        print(f"jobs/{slug}: " + (", ".join(f"{x['name']} ({x['size']} B)" for x in files) or "(empty)"))
    elif c == "push":
        slug = a[0]
        msg = a[1] if len(a) > 1 else f"job {slug}"
        subprocess.run(["git", "add", f"jobs/{slug}"], check=True)
        r = subprocess.run(["git", "commit", "-qm", msg], capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr.strip())
        p = git("push", "-q", "origin", "HEAD:main", check=False)
        print("pushed" if p.returncode == 0 else p.stderr)
    elif c == "dispatch":
        force = "--force" in a
        args = [x for x in a if x != "--force"]
        slug = args[0]
        check_dispatch_gate(slug, force=force)
        sh = args[1] if len(args) > 1 else "12"
        inp = {"job": slug, "shards": sh, "first": args[2] if len(args) > 2 else "", "last": args[3] if len(args) > 3 else ""}
        api("/actions/workflows/render.yml/dispatches", "POST", {"ref": "main", "inputs": inp})
        print("render started:", inp)
    elif c == "stills":
        api("/actions/workflows/stills.yml/dispatches", "POST", {"ref": "main", "inputs": {"job": a[0], "frames": a[1]}})
        print("stills started:", a[0], a[1])
    elif c == "status":
        for r, js in runs(int(a[0]) if a else 3):
            st = {}
            for j in js:
                k = j["name"].split(" ")[0]
                st.setdefault(k, []).append(j["conclusion"] or j["status"])
            print(r["id"], r["status"], r["conclusion"], r["created_at"], {k: (f"{len(v)}x {sorted(set(v))}") for k, v in st.items()})
    elif c == "fetch":
        slug = a[0]
        out = a[1] if len(a) > 1 else "."
        os.makedirs(out, exist_ok=True)
        rel = [
            r for r in api("/releases?per_page=100")
            if r["tag_name"].startswith(slug + "-")
            and "-stills-" not in r["tag_name"]
            and any(x["name"].endswith(".mp4") for x in r["assets"])
        ]
        rel.sort(key=lambda r: r["created_at"], reverse=True)
        if not rel:
            sys.exit("no release yet for " + slug)
        r = rel[0]
        for x in r["assets"]:
            open(os.path.join(out, x["name"]), "wb").write(api(x["url"], raw=True, accept="application/octet-stream"))
            print("got", x["name"], x["size"])
        print("release", r["tag_name"])
    elif c == "cleanup":
        slug = a[0]
        if os.path.isdir(f"jobs/{slug}"):
            subprocess.run(["git", "rm", "-rq", f"jobs/{slug}"], check=True)
            subprocess.run(["git", "commit", "-qm", f"done: remove job {slug}"])
            git("push", "-q", "origin", "HEAD:main")
        n = 0
        for r in api("/releases?per_page=100"):
            if r["tag_name"].startswith(slug + "-"):
                api(f"/releases/{r['id']}", "DELETE")
                api(f"/git/refs/tags/{r['tag_name']}", "DELETE")
                n += 1
        print(f"removed jobs/{slug} and {n} release(s)")
        purge_runs(slug)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
