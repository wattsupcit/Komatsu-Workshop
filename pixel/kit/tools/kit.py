#!/usr/bin/env python3
"""
kit.py - runner for a style's numeric contract (targets.json).

  kit.py init     --slug S --band band.json --out targets.json [--generation v1]
  kit.py check    targets.json
  kit.py merge    a.json b.json ... --out targets.json
  kit.py run      targets.json (--video clone.mp4 | --audio narration.wav) [--words W.json]
                  [--project DIR] [--out DIR] [--only X] [--skip-audio] [--prev kit-report.json]
  kit.py selftest targets.json --refs reel.mp4 ... [--transcripts DIR]

A contract is a list of targets: a number that a clone must hit (lo..hi), the command that measures
it, the key to read from the command's JSON output, the rubric dimension and the owner of the fix.
`run` executes every distinct command once and prints which targets are IN, LOW, HIGH, ERROR,
MANUAL (no script) or SKIPPED (input not supplied).  Exit 0 only when every gate target is IN.

Standard library only.  
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor

VERSION = "1.0"
DIMENSIONS = ("background_texture", "palette", "typography_captions", "layout_grid", "character_design",
              "props_illustration", "motion_pacing", "camera_post", "hook_cta", "audio_caption_sync")
OWNERS = ("builder", "orchestrator")
PLACEHOLDERS = ("video", "words", "project", "out", "tools", "kit")
NEEDS = ("video", "audio", "words", "project")
SHELL_TOKENS = ("|", "||", "&&", ";", ">", ">>", "<", "2>", "&", "2>&1")
VIDEO_EXT = (".mp4", ".mov", ".m4v", ".webm", ".mkv")
OFF = ("LOW", "HIGH", "ERROR")
ENGINE_STANDARD = "engine standard"
USER_ROUND_PREFIX = "user-round-"   # a band the user set in a verdict round: a decision, not a claim about the references
SELFTEST_MIN_SHARE = 0.8
TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))

# engine loudness standard: every finished clone is mastered to this, whatever the references measure
STANDARD_LUFS = (-14.2, -13.8)
STANDARD_TRUE_PEAK_MAX = -1.0
STANDARD_NOTE = ("fixed engine standard, not derived from the reference reels (Instagram re-encodes at assorted loudness): "
                 "the engine masters every clone to -14 LUFS with a true peak at or below -1 dBTP. A narration master "
                 "is made at -14 LUFS too, so the check also holds for --audio; pass --unmastered for a raw take.")


class KitError(Exception):
    """Usage or IO problem (exit code 2)."""


def eprint(*a):
    print(*a, file=sys.stderr)
    sys.stderr.flush()


def is_num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and x == x and x not in (float("inf"), float("-inf"))


def read_json(path):
    try:
        with open(path, "r", encoding="utf-8") as fh:
            return json.load(fh, object_pairs_hook=OrderedDict)
    except OSError as e:
        raise KitError("cannot read %s: %s" % (path, e))
    except ValueError as e:
        raise KitError("%s is not valid JSON: %s" % (path, e))


def write_text(path, text):
    path = os.path.abspath(path)
    d = os.path.dirname(path)
    try:
        os.makedirs(d, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".tmp-", dir=d)
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text if text.endswith("\n") else text + "\n")
        os.replace(tmp, path)                           # atomic: safe when --out is one of the inputs
    except OSError as e:
        raise KitError("cannot write %s: %s" % (path, e))


def load_contract(path):
    data = read_json(path)
    if isinstance(data, list):
        data = OrderedDict([("targets", data)])
    if not isinstance(data, dict):
        raise KitError("%s: the top level must be an object with a \"targets\" list" % path)
    if "targets" not in data:
        data["targets"] = []
    if not isinstance(data["targets"], list):
        raise KitError("%s: \"targets\" must be a list" % path)
    return data


# ==================================================================================================
# measure commands
# ==================================================================================================
def parse_command(template):
    """Template -> list of (token, optional_group_number or None).  Square brackets mark an optional
    part: `[--words {words}]` is dropped when --words is not supplied.  Raises ValueError."""
    tokens = shlex.split(template)
    out, group, n_groups = [], None, 0
    for tok in tokens:
        opens = tok.startswith("[") and len(tok) > 1 or tok == "["
        closes = tok.endswith("]") and len(tok) > 1 or tok == "]"
        if opens:
            if group is not None:
                raise ValueError("nested [ ] in the measure command")
            n_groups += 1
            group = n_groups
            tok = tok[1:]
        if closes:
            if group is None:
                raise ValueError("] without [ in the measure command")
            tok = tok[:-1]
        if tok:
            out.append((tok, group))
        if closes:
            group = None
    if group is not None:
        raise ValueError("[ without ] in the measure command")
    if not out:
        raise ValueError("empty measure command")
    return out


def placeholders_in(text):
    return re.findall(r"\{([A-Za-z_][A-Za-z0-9_]*)\}", text)


def build_argv(template, ctx):
    """-> (argv, missing): argv is None when a placeholder outside [ ] has no value."""
    parsed = parse_command(template)
    dropped = set()
    for tok, grp in parsed:
        if grp is not None and any(ctx.get(n) is None for n in placeholders_in(tok)):
            dropped.add(grp)
    argv, missing = [], []
    for tok, grp in parsed:
        if grp in dropped:
            continue
        for n in placeholders_in(tok):
            if ctx.get(n) is None:
                missing.append(n)
            else:
                tok = tok.replace("{%s}" % n, ctx[n])
        argv.append(tok)
    if missing:
        return None, sorted(set(missing))
    if argv[0] in ("python3", "python"):
        argv[0] = sys.executable                        # the interpreter that runs kit.py
    return argv, []


def last_json_object(text):
    dec = json.JSONDecoder()
    pos, last = 0, None
    while True:
        i = text.find("{", pos)
        if i < 0:
            break
        try:
            obj, end = dec.raw_decode(text, i)
        except ValueError:
            pos = i + 1
            continue
        if isinstance(obj, dict):
            last = obj
        pos = end
    return last


def lookup(obj, key):
    """Dotted path; list indexes allowed (a.b.0).  -> (found, value)"""
    if isinstance(obj, dict) and key in obj:
        return True, obj[key]
    cur = obj
    for part in key.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        elif isinstance(cur, list) and re.match(r"^-?\d+$", part) and -len(cur) <= int(part) < len(cur):
            cur = cur[int(part)]
        else:
            return False, None
    return True, cur


def run_command(argv, timeout, cwd):
    t0 = time.time()
    rec = OrderedDict([("command", shlex.join(argv)), ("exit_code", None), ("seconds", None), ("error", None),
                       ("stderr_tail", ""), ("json", None)])
    try:
        p = subprocess.run(argv, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout, cwd=cwd)
    except subprocess.TimeoutExpired:
        rec["error"] = "timed out after %g s" % timeout
    except OSError as e:
        rec["error"] = "cannot start: %s" % e
    else:
        err = p.stderr.decode("utf-8", "replace")
        rec["exit_code"] = p.returncode
        rec["stderr_tail"] = err[-1500:]
        if p.returncode != 0:
            last = [l for l in err.strip().splitlines() if l.strip()][-1:]
            rec["error"] = "exit code %d%s" % (p.returncode, (": " + last[0].strip()[:300]) if last else "")
        else:
            rec["json"] = last_json_object(p.stdout.decode("utf-8", "replace"))
            if rec["json"] is None:
                rec["error"] = "printed no JSON object on stdout"
    rec["seconds"] = round(time.time() - t0, 2)
    return rec


# ==================================================================================================
# check
# ==================================================================================================
def check_contract(data, kit_dir, require_slug=True):
    """-> (problems, warnings)"""
    problems, warnings = [], []
    if require_slug and not (isinstance(data.get("slug"), str) and data["slug"].strip()):
        problems.append("the contract has no \"slug\"")
    seen = {}
    ctx = {"tools": TOOLS_DIR, "kit": kit_dir}
    for i, t in enumerate(data["targets"]):
        where = "target #%d" % (i + 1)
        if not isinstance(t, dict):
            problems.append("%s is not an object" % where)
            continue
        tid = t.get("id")
        if not (isinstance(tid, str) and tid.strip()):
            problems.append("%s has no \"id\"" % where)
        else:
            where = tid
            if tid in seen:
                problems.append("%s: duplicate id (targets #%d and #%d)" % (tid, seen[tid], i + 1))
            seen[tid] = i + 1
        if t.get("dimension") not in DIMENSIONS:
            problems.append("%s: dimension %r is not one of %s" % (where, t.get("dimension"), ", ".join(DIMENSIONS)))
        if t.get("owner") not in OWNERS:
            problems.append("%s: owner %r is not builder or orchestrator" % (where, t.get("owner")))
        lo, hi = t.get("lo"), t.get("hi")
        for nm, val in (("lo", lo), ("hi", hi)):
            if val is not None and not is_num(val):
                problems.append("%s: %s must be a number or null, got %r" % (where, nm, val))
        if is_num(lo) and is_num(hi) and lo > hi:
            problems.append("%s: lo %s is greater than hi %s" % (where, lo, hi))
        gate = t.get("gate")
        if gate is None:
            warnings.append("%s: no \"gate\" (treated as false)" % where)
        elif not isinstance(gate, bool):
            problems.append("%s: gate must be true or false, got %r" % (where, gate))
        if "ref_values" in t and t["ref_values"] is not None and not isinstance(t["ref_values"], dict):
            problems.append("%s: ref_values must be an object" % where)
        needs = t.get("needs")
        if needs is not None:
            if not isinstance(needs, list) or any(n not in NEEDS for n in needs):
                problems.append("%s: needs must be a list out of %s, got %r" % (where, ", ".join(NEEDS), needs))
        measure = t.get("measure")
        if measure is None:
            if gate is True:
                problems.append("%s: gate is true but measure is null (a gate needs a script; set gate to false or add a measure command)" % where)
            continue
        if not (isinstance(measure, str) and measure.strip()):
            problems.append("%s: measure must be a command string or null" % where)
            continue
        if not (isinstance(t.get("key"), str) and t["key"].strip()):
            problems.append("%s: a measured target needs a \"key\" to read from the command's JSON" % where)
        if lo is None and hi is None:
            problems.append("%s: a measured target needs lo and/or hi" % where)
        unknown = sorted(set(placeholders_in(measure)) - set(PLACEHOLDERS))
        if unknown:
            problems.append("%s: unknown placeholder(s) %s (known: %s)" % (
                where, ", ".join("{%s}" % u for u in unknown), ", ".join("{%s}" % p for p in PLACEHOLDERS)))
        try:
            parsed = parse_command(measure)
        except ValueError as e:
            problems.append("%s: cannot parse the measure command: %s" % (where, e))
            continue
        toks = [tok for tok, _ in parsed]
        bad = [tok for tok in toks if tok in SHELL_TOKENS]
        if bad:
            problems.append("%s: the measure command uses shell syntax (%s); commands run without a shell, put pipes "
                            "and redirects inside a script" % (where, " ".join(bad)))
        prog = toks[0]
        if prog not in ("python3", "python") and not placeholders_in(prog):
            if not (shutil.which(prog) or os.path.isfile(os.path.join(kit_dir, prog))):
                problems.append("%s: program %r not found" % (where, prog))
        for tok in toks:
            names = set(placeholders_in(tok))
            if names and names <= {"tools", "kit"}:
                path = tok
                for n in names:
                    path = path.replace("{%s}" % n, ctx[n])
                if not os.path.exists(path):
                    problems.append("%s: script or file not found: %s" % (where, path))
            elif not names and re.search(r"\.(py|mjs|js|sh|rb|pl)$", tok):
                path = tok if os.path.isabs(tok) else os.path.join(kit_dir, tok)
                if not os.path.exists(path):
                    problems.append("%s: script not found: %s" % (where, path))
    return problems, warnings


def cmd_check(args):
    data = load_contract(args.targets)
    problems, warnings = check_contract(data, os.path.dirname(os.path.abspath(args.targets)))
    for w in warnings:
        print("warning: %s" % w)
    ts = [t for t in data["targets"] if isinstance(t, dict)]
    if problems:
        print("PROBLEMS (%d) in %s:" % (len(problems), args.targets))
        for p in problems:
            print(" - %s" % p)
        return 1
    print("OK: %d target(s), %d gate(s), %d manual, slug %s, generation %s" % (
        len(ts), sum(1 for t in ts if t.get("gate") is True), sum(1 for t in ts if t.get("measure") is None),
        data.get("slug"), data.get("generation")))
    return 0


# ==================================================================================================
# init
# ==================================================================================================
def needs_for(metric, entry, caption_mode=None):
    fam = entry.get("family")
    if metric == "duration_s":
        return []
    if fam == "sound":
        return ["audio"]
    if fam == "speech":
        return ["audio"] if metric == "pause_share_audio" else ["audio", "words"]
    if metric in ("cut_to_word_median_f", "cut_to_word_iqr_f", "cuts_on_word_share", "caption_lead_median_f",
                  "caption_lead_iqr_f", "caption_events_per_word"):
        return ["video", "words"]
    if metric.startswith("caption_lead_vs_onset") and caption_mode == "word":
        return ["video", "words"]                       # word-by-word captions are paired with the voice through the words
    return ["video"]


def cmd_init(args):
    band = read_json(args.band)
    if not isinstance(band, dict) or not isinstance(band.get("metrics"), dict):
        raise KitError("%s is not a band file (no \"metrics\")" % args.band)
    out_dir = os.path.dirname(os.path.abspath(args.out))
    band_abs = os.path.abspath(args.band)
    evidence = os.path.basename(band_abs) if os.path.dirname(band_abs) == out_dir else band_abs
    measure = "python3 {tools}/reel_profile.py profile {video} [--words {words}]"
    box = band.get("caption_box")
    if box:
        measure += " --caption-box %s" % ",".join("%g" % x for x in box)
    targets = []
    for metric, e in band["metrics"].items():
        if metric in ("lufs_i", "true_peak_dbtp"):
            continue                                    # replaced by the fixed engine standard below
        t = OrderedDict([
            ("id", "profile.%s" % metric), ("dimension", e.get("dimension")), ("owner", e.get("owner")),
            ("what", e.get("what")), ("unit", e.get("unit")), ("lo", e.get("lo")), ("hi", e.get("hi")),
            ("ref_median", e.get("median")), ("ref_values", e.get("values") or OrderedDict()),
            ("gate", bool(e.get("gate"))), ("measure", measure), ("key", metric),
            ("needs", needs_for(metric, e, band.get("caption_mode"))),
            ("source", "band"), ("evidence", evidence)])
        if e.get("gate_note"):
            t["note"] = e["gate_note"]
        targets.append(t)
    refs = band["metrics"]
    for metric, lo, hi, what, unit in (
            ("lufs_i", STANDARD_LUFS[0], STANDARD_LUFS[1], "integrated loudness of the master", "LUFS"),
            ("true_peak_dbtp", -99.0, STANDARD_TRUE_PEAK_MAX, "true peak of the master", "dBTP")):
        targets.append(OrderedDict([
            ("id", "profile.%s" % metric), ("dimension", "audio_caption_sync"), ("owner", "orchestrator"),
            ("what", what), ("unit", unit), ("lo", lo), ("hi", hi),
            ("ref_values", (refs.get(metric) or {}).get("values") or OrderedDict()),
            ("gate", True), ("measure", measure), ("key", metric), ("needs", ["audio"]),
            ("source", ENGINE_STANDARD), ("evidence", "engine render and master pipeline"), ("note", STANDARD_NOTE)]))
    contract = OrderedDict([("slug", args.slug), ("generation", args.generation), ("created_by", "kit.py init %s" % VERSION),
                            ("band", evidence), ("caption_box", box), ("reference_reels", band.get("reels")),
                            ("targets", targets)])
    problems, _ = check_contract(contract, out_dir)
    if problems:
        raise KitError("the band gives an invalid contract: %s" % "; ".join(problems))
    write_text(args.out, json.dumps(contract, indent=1, ensure_ascii=False))
    print("wrote %s: %d targets (%d gates) from %s; loudness and true peak are fixed engine-standard targets" % (
        os.path.abspath(args.out), len(targets), sum(1 for t in targets if t["gate"]), args.band))
    return 0


# ==================================================================================================
# merge
# ==================================================================================================
def cmd_merge(args):
    loaded = [(p, load_contract(p)) for p in args.inputs]       # read everything first: --out may be an input
    slug, generation = args.slug, args.generation
    merged, where, extras = OrderedDict(), {}, OrderedDict()
    conflicts, collapsed, n_in = [], 0, 0
    for path, data in loaded:
        for fld in ("slug", "generation"):
            val = data.get(fld)
            if isinstance(val, str) and val.strip():
                cur = slug if fld == "slug" else generation
                if cur is None:
                    if fld == "slug":
                        slug = val
                    else:
                        generation = val
                elif cur != val and getattr(args, fld) is None:
                    raise KitError("%s differs between the inputs (%r vs %r in %s); pass --%s to choose" % (fld, cur, val, path, fld))
        for k, val in data.items():
            if k not in ("slug", "generation", "targets") and k not in extras:
                extras[k] = val
        for t in data["targets"]:
            n_in += 1
            if not isinstance(t, dict) or not isinstance(t.get("id"), str):
                raise KitError("%s holds a target without an id: %s" % (path, json.dumps(t, ensure_ascii=False)[:200]))
            tid = t["id"]
            if tid not in merged:
                merged[tid], where[tid] = t, path
            elif json.dumps(merged[tid], sort_keys=True) == json.dumps(t, sort_keys=True):
                collapsed += 1
            else:
                conflicts.append((tid, where[tid], merged[tid], path, t))
    if conflicts:
        print("MERGE CONFLICTS (%d): the same id with different content; nothing was written" % len(conflicts))
        for tid, p1, t1, p2, t2 in conflicts:
            diff = sorted(k for k in set(t1) | set(t2) if t1.get(k) != t2.get(k))
            print(" - %s differs in: %s" % (tid, ", ".join(diff)))
            print("     %s: %s" % (p1, json.dumps(t1, ensure_ascii=False)))
            print("     %s: %s" % (p2, json.dumps(t2, ensure_ascii=False)))
        return 1
    out = OrderedDict([("slug", slug), ("generation", generation)])
    out.update(extras)
    out["targets"] = list(merged.values())
    write_text(args.out, json.dumps(out, indent=1, ensure_ascii=False))
    print("wrote %s: %d target(s) from %d file(s) (%d read, %d identical duplicate(s) collapsed)" % (
        os.path.abspath(args.out), len(merged), len(loaded), n_in, collapsed))
    problems, _ = check_contract(out, os.path.dirname(os.path.abspath(args.out)))
    if problems:
        print("warning: the merged contract does not pass `kit.py check` yet:")
        for p in problems:
            print(" - %s" % p)
    return 0


# ==================================================================================================
# run
# ==================================================================================================
def evaluate(data, kit_dir, ctx, supplied, skip_audio=False, unmastered=False, only=None, timeout=300.0, cache=None):
    """Runs the contract once.  -> (rows, commands)"""
    cache = cache if cache is not None else OrderedDict()
    rows = []
    for t in data["targets"]:
        tid = t.get("id")
        if only and not any(t.get("dimension") == o or str(tid).startswith(o) for o in only):
            continue
        row = OrderedDict([("id", tid), ("status", None), ("value", None), ("lo", t.get("lo")), ("hi", t.get("hi")),
                           ("gate", t.get("gate") is True), ("owner", t.get("owner")), ("dimension", t.get("dimension")),
                           ("what", t.get("what")), ("unit", t.get("unit")), ("detail", None), ("command", None)])
        rows.append(row)
        measure = t.get("measure")
        if measure is None:
            row["status"], row["detail"] = "MANUAL", "no script: check by hand (%s)" % (t.get("evidence") or t.get("source") or "see the analysis")
            continue
        needs = list(t.get("needs") or [])
        lacking = [n for n in needs if not supplied.get(n)]
        if skip_audio and (t.get("owner") == "orchestrator" and t.get("dimension") == "audio_caption_sync") and "audio" not in lacking:
            lacking.append("audio")
        if lacking:
            why = {"audio": "--skip-audio", "video": "audio-only input", "words": "no --words", "project": "no --project"}
            row["status"], row["detail"] = "SKIPPED", ", ".join(why[n] for n in lacking)
            continue
        if unmastered and str(t.get("source", "")).lower() == ENGINE_STANDARD:
            row["status"], row["detail"] = "SKIPPED", "--unmastered (raw take, not yet at the engine loudness standard)"
            continue
        try:
            argv, missing = build_argv(measure, ctx)
        except ValueError as e:
            row["status"], row["detail"] = "ERROR", "bad measure command: %s" % e
            continue
        if argv is None:
            row["status"], row["detail"] = "SKIPPED", "not supplied: " + ", ".join("--%s" % n for n in missing)
            continue
        ckey = shlex.join(argv)
        if ckey not in cache:
            cache[ckey] = run_command(argv, timeout, kit_dir)
        rec = cache[ckey]
        row["command"] = ckey
        if rec["error"]:
            row["status"], row["detail"] = "ERROR", rec["error"]
            continue
        key = t.get("key")
        found, val = lookup(rec["json"], key)
        na = rec["json"].get("not_applicable") if isinstance(rec["json"].get("not_applicable"), dict) else {}
        if key in na or (not found and key.split(".")[-1] in na):
            row["status"], row["detail"] = "SKIPPED", "not applicable: %s" % na.get(key, na.get(key.split(".")[-1]))
            continue
        if not found:
            row["status"], row["detail"] = "ERROR", "key %r is not in the command's JSON" % key
            continue
        if isinstance(val, bool):
            val = 1.0 if val else 0.0
        if val is None:
            nm = rec["json"].get("not_measured") if isinstance(rec["json"].get("not_measured"), dict) else {}
            reason = nm.get(key, nm.get(key.split(".")[-1]))
            row["status"], row["detail"] = "ERROR", ("not measured: %s" % reason) if reason else \
                "the command returned null for %r (could not be measured)" % key
            continue
        if not is_num(val):
            row["status"], row["detail"] = "ERROR", "the value of %r is not a number: %r" % (key, val)
            continue
        row["value"] = val
        lo, hi = t.get("lo"), t.get("hi")
        if is_num(lo) and val < lo:
            row["status"] = "LOW"
        elif is_num(hi) and val > hi:
            row["status"] = "HIGH"
        else:
            row["status"] = "IN"
        if isinstance(rec["json"].get("unreliable"), list) and key in rec["json"]["unreliable"]:
            row["detail"] = "few events behind this value (unreliable)"
    return rows, list(cache.values())


def fmt_val(x):
    if x is None:
        return "-"
    if isinstance(x, float) and x != int(x):
        return ("%.3f" % x).rstrip("0").rstrip(".")
    return "%g" % x


def band_text(r):
    return "%s .. %s" % (fmt_val(r["lo"]), fmt_val(r["hi"]))


def sort_rank(r):
    if r["status"] in OFF:
        return 0 if r["gate"] else 1
    return {"IN": 2, "MANUAL": 3, "SKIPPED": 4}.get(r["status"], 5)


def summarise(rows):
    gates = [r for r in rows if r["gate"]]
    return OrderedDict([
        ("targets", len(rows)), ("gates", len(gates)),
        ("gates_in", sum(1 for r in gates if r["status"] == "IN")),
        ("gates_off", [r["id"] for r in gates if r["status"] in ("LOW", "HIGH")]),
        ("gates_error", [r["id"] for r in gates if r["status"] == "ERROR"]),
        ("gates_skipped", [r["id"] for r in gates if r["status"] == "SKIPPED"]),
        ("off_not_gate", [r["id"] for r in rows if not r["gate"] and r["status"] in OFF]),
        ("manual", sum(1 for r in rows if r["status"] == "MANUAL")),
        ("skipped", sum(1 for r in rows if r["status"] == "SKIPPED")),
        ("pass", not any(r["status"] in OFF for r in gates))])


def find_regressions(rows, prev):
    old = {}
    for r in (prev.get("targets") or []):
        if isinstance(r, dict) and "id" in r:
            old[r["id"]] = r
    out, compared = [], 0
    for r in rows:
        o = old.get(r["id"])
        if o is None:
            continue
        compared += 1
        if o.get("status") == "IN" and r["status"] in OFF:
            out.append(OrderedDict([("id", r["id"]), ("gate", r["gate"]), ("before", o.get("value")), ("now", r["value"]),
                                    ("status", r["status"]), ("lo", r["lo"]), ("hi", r["hi"]), ("detail", r["detail"])]))
    fixed = [r["id"] for r in rows if r["id"] in old and old[r["id"]].get("status") in OFF and r["status"] == "IN"]
    return out, fixed, compared


def render_report(title, rows, summary, reg=None, markdown=False):
    lines = []
    if markdown:
        lines += ["# kit report", "", title, ""]
    else:
        lines.append(title)
    for owner in list(OWNERS) + sorted({str(r["owner"]) for r in rows} - set(OWNERS)):
        grp = sorted((r for r in rows if str(r["owner"]) == owner), key=sort_rank)
        if not grp:
            continue
        if markdown:
            lines += ["## %s" % owner, "", "| status | gate | id | value | lo .. hi | unit | dimension | what / detail |", "|---|---|---|---|---|---|---|---|"]
            for r in grp:
                lines.append("| %s | %s | %s | %s | %s | %s | %s | %s |" % (
                    r["status"], "GATE" if r["gate"] else "", r["id"], fmt_val(r["value"]), band_text(r), r["unit"] or "",
                    r["dimension"], (r["what"] or "") + ((" - " + r["detail"]) if r["detail"] else "")))
            lines.append("")
        else:
            lines.append("== owner: %s ==" % owner)
            lines.append("  %-8s %-4s %-38s %10s  %-22s %-12s %-19s %s" % ("status", "gate", "id", "value", "lo .. hi", "unit", "dimension", "what / detail"))
            for r in grp:
                lines.append("  %-8s %-4s %-38s %10s  %-22s %-12s %-19s %s" % (
                    r["status"], "GATE" if r["gate"] else "", r["id"], fmt_val(r["value"]), band_text(r), (r["unit"] or "")[:12],
                    r["dimension"], (r["what"] or "") + ((" - " + r["detail"]) if r["detail"] else "")))
    s = summary
    line = "GATES: %d of %d IN" % (s["gates_in"], s["gates"])
    if s["gates_off"]:
        line += "; OFF: " + ", ".join(s["gates_off"])
    if s["gates_error"]:
        line += "; ERROR: " + ", ".join(s["gates_error"])
    if s["gates_skipped"]:
        line += "; skipped: " + ", ".join(s["gates_skipped"])
    lines.append(line)
    lines.append("OTHER: %d not-gate target(s) off, %d MANUAL, %d SKIPPED" % (len(s["off_not_gate"]), s["manual"], s["skipped"]))
    if reg is not None:
        regs, fixed, compared, prev_path = reg
        if regs:
            lines.append("REGRESSIONS vs %s (IN before, off now): %d" % (prev_path, len(regs)))
            for g in regs:
                lines.append("  %-4s %-38s before %s -> now %s (%s; band %s)%s" % (
                    "GATE" if g["gate"] else "", g["id"], fmt_val(g["before"]), fmt_val(g["now"]), g["status"],
                    "%s .. %s" % (fmt_val(g["lo"]), fmt_val(g["hi"])), (" - " + g["detail"]) if g["detail"] else ""))
        else:
            lines.append("REGRESSIONS vs %s: none (%d target(s) compared)" % (prev_path, compared))
        if fixed:
            lines.append("FIXED since then (off before, IN now): %s" % ", ".join(fixed))
    lines.append("RESULT: %s" % ("PASS (every gate target is IN)" if s["pass"] else "FAIL"))
    return "\n".join(lines)


def cmd_run(args):
    data = load_contract(args.targets)
    kit_dir = os.path.dirname(os.path.abspath(args.targets))
    problems, _ = check_contract(data, kit_dir)
    if problems:
        raise KitError("the contract is not valid (run `kit.py check`): " + "; ".join(problems[:5]) + (" ..." if len(problems) > 5 else ""))
    if bool(args.video) == bool(args.audio):
        raise KitError("give exactly one of --video and --audio")
    if args.audio and args.skip_audio:
        raise KitError("--audio and --skip-audio contradict each other")
    if args.unmastered and not args.audio:
        raise KitError("--unmastered only applies to --audio")
    media = os.path.abspath(args.video or args.audio)
    for label, pth in (("--video" if args.video else "--audio", media), ("--words", args.words), ("--project", args.project), ("--prev", args.prev)):
        if pth and not os.path.exists(pth):
            raise KitError("%s not found: %s" % (label, pth))
    out_dir = os.path.abspath(args.out) if args.out else tempfile.mkdtemp(prefix="kit-run-")
    try:
        os.makedirs(out_dir, exist_ok=True)
    except OSError as e:
        raise KitError("cannot create --out %s: %s" % (out_dir, e))
    ctx = {"video": media, "words": os.path.abspath(args.words) if args.words else None,
           "project": os.path.abspath(args.project) if args.project else None, "out": out_dir, "tools": TOOLS_DIR, "kit": kit_dir}
    supplied = {"video": bool(args.video), "audio": not args.skip_audio, "words": bool(args.words), "project": bool(args.project)}
    only = [o.strip() for o in (args.only or "").split(",") if o.strip()] or None
    rows, commands = evaluate(data, kit_dir, ctx, supplied, args.skip_audio, args.unmastered, only, args.timeout)
    if only and not rows:
        raise KitError("--only %s matches no target (use a dimension or an id prefix)" % args.only)
    summary = summarise(rows)
    reg = None
    if args.prev:
        prev = read_json(args.prev)
        if not isinstance(prev, dict) or not isinstance(prev.get("targets"), list):
            raise KitError("--prev %s is not a kit-report.json" % args.prev)
        regs, fixed, compared = find_regressions(rows, prev)
        reg = (regs, fixed, compared, args.prev)
        if prev.get("slug") != data.get("slug") or prev.get("generation") != data.get("generation"):
            eprint("warning: --prev was made with contract %s %s, this run uses %s %s" % (
                prev.get("slug"), prev.get("generation"), data.get("slug"), data.get("generation")))
    title = "kit run: %s %s | %s: %s%s%s" % (data.get("slug"), data.get("generation") or "", "video" if args.video else "audio", media,
                                              " | --skip-audio" if args.skip_audio else "", (" | only %s" % args.only) if only else "")
    print(render_report(title, rows, summary, reg))
    report = OrderedDict([
        ("tool", "kit.py run"), ("version", VERSION), ("contract", os.path.abspath(args.targets)), ("slug", data.get("slug")),
        ("generation", data.get("generation")),
        ("input", OrderedDict([("video", media if args.video else None), ("audio", media if args.audio else None), ("words", ctx["words"]),
                               ("project", ctx["project"]), ("skip_audio", bool(args.skip_audio)), ("only", only)])),
        ("summary", summary),
        ("regressions", OrderedDict([("prev", os.path.abspath(args.prev)), ("list", reg[0]), ("fixed", reg[1])]) if reg else None),
        ("targets", rows),
        ("commands", [OrderedDict((k, c[k]) for k in ("command", "exit_code", "seconds", "error", "stderr_tail")) for c in commands])])
    write_text(os.path.join(out_dir, "kit-report.json"), json.dumps(report, indent=1, ensure_ascii=False))
    write_text(os.path.join(out_dir, "kit-report.md"), render_report(title, rows, summary, reg, markdown=True))
    print("report: %s" % os.path.join(out_dir, "kit-report.md"))
    return 0 if summary["pass"] else 1


# ==================================================================================================
# selftest
# ==================================================================================================
def find_transcript(dirpath, stem):
    exact = os.path.join(dirpath, stem + ".json")
    if os.path.isfile(exact):
        return exact
    names = sorted(f for f in os.listdir(dirpath) if f.endswith(stem + ".json"))
    return os.path.join(dirpath, min(names, key=lambda f: (len(f), f))) if names else None


def expand_refs(refs):
    files = []
    for raw in refs:
        p = os.path.abspath(raw)
        if os.path.isdir(p):
            files.extend(sorted(os.path.join(p, f) for f in os.listdir(p) if f.lower().endswith(VIDEO_EXT) and not f.startswith(".")))
        elif os.path.isfile(p):
            files.append(p)
        else:
            raise KitError("reference not found: %s" % raw)
    stems = {os.path.splitext(f)[0] for f in files}
    out = []
    for f in files:
        m = re.match(r"^(.*\S)\s*\(\d+\)$", os.path.splitext(f)[0])
        if f in out or (m and m.group(1) in stems):
            continue                                    # "name (1).mp4" next to "name.mp4" is a duplicate
        out.append(f)
    if not out:
        raise KitError("no reference videos given")
    return out


def cmd_selftest(args):
    data = load_contract(args.targets)
    kit_dir = os.path.dirname(os.path.abspath(args.targets))
    problems, _ = check_contract(data, kit_dir)
    if problems:
        raise KitError("the contract is not valid (run `kit.py check`): " + "; ".join(problems[:5]))
    if args.transcripts and not os.path.isdir(args.transcripts):
        raise KitError("--transcripts is not a folder: %s" % args.transcripts)
    refs = expand_refs(args.refs)
    base_out = os.path.abspath(args.out) if args.out else tempfile.mkdtemp(prefix="kit-selftest-")

    def one(ref):
        stem = os.path.splitext(os.path.basename(ref))[0]
        words = find_transcript(args.transcripts, stem) if args.transcripts else None
        out_dir = os.path.join(base_out, stem)
        os.makedirs(out_dir, exist_ok=True)
        ctx = {"video": ref, "words": words, "project": None, "out": out_dir, "tools": TOOLS_DIR, "kit": kit_dir}
        supplied = {"video": True, "audio": True, "words": bool(words), "project": False}
        rows, _ = evaluate(data, kit_dir, ctx, supplied, timeout=args.timeout)
        return stem, words, rows

    t0 = time.time()
    with ThreadPoolExecutor(max_workers=max(1, args.jobs)) as ex:
        results = list(ex.map(one, refs))
    print("selftest: %s %s on %d reference reel(s) (%.0f s)" % (data.get("slug"), data.get("generation") or "", len(refs), time.time() - t0))
    for stem, words, _ in results:
        if args.transcripts and not words:
            print("  no transcript for %s: its word-based targets are skipped" % stem)
    table, bad = [], []
    for i, t in enumerate(data["targets"]):
        rs = [res[2][i] for res in results]
        tid, gate = t.get("id"), t.get("gate") is True
        measured = [r for r in rs if r["status"] in ("IN", "LOW", "HIGH", "ERROR")]
        n_in = sum(1 for r in measured if r["status"] == "IN")
        share = (n_in / float(len(measured))) if measured else None
        off = ["%s=%s" % (res[0], (fmt_val(r["value"]) if r["status"] != "ERROR" else "ERROR")) for res, r in zip(results, rs) if r["status"] in OFF]
        if t.get("measure") is None:
            verdict = "manual"
        elif str(t.get("source", "")).lower() == ENGINE_STANDARD:
            verdict = "exempt (engine standard, not a claim about the references)"
        elif str(t.get("source", "")).lower().startswith(USER_ROUND_PREFIX):
            verdict = "exempt (user rule)"
        elif not measured:
            verdict = "not testable here (%s)" % (rs[0]["detail"] or "skipped")
        elif share < args.min_share:
            verdict = "BAD" if gate else "weak"
            if gate:
                bad.append((tid, n_in, len(measured)))
        else:
            verdict = "ok"
        table.append(OrderedDict([("id", tid), ("gate", gate), ("in", n_in), ("measured", len(measured)), ("share", round(share, 3) if share is not None else None),
                                  ("verdict", verdict), ("off", off), ("lo", t.get("lo")), ("hi", t.get("hi"))]))
    print("  %-4s %-38s %-9s %-6s %-22s %s" % ("gate", "id", "IN/meas.", "share", "lo .. hi", "verdict / references outside"))
    for r in sorted(table, key=lambda r: (0 if r["verdict"] == "BAD" else 1 if r["verdict"] == "weak" else 2)):
        print("  %-4s %-38s %-9s %-6s %-22s %s%s" % (
            "GATE" if r["gate"] else "", r["id"], "%d/%d" % (r["in"], r["measured"]), ("%.2f" % r["share"]) if r["share"] is not None else "-",
            "%s .. %s" % (fmt_val(r["lo"]), fmt_val(r["hi"])), r["verdict"], (": " + ", ".join(r["off"][:6]) + (" ..." if len(r["off"]) > 6 else "")) if r["off"] and r["verdict"] in ("BAD", "weak", "ok") else ""))
    write_text(os.path.join(base_out, "selftest-report.json"), json.dumps(OrderedDict([
        ("tool", "kit.py selftest"), ("contract", os.path.abspath(args.targets)), ("references", refs), ("min_share", args.min_share),
        ("bad_targets", [b[0] for b in bad]), ("targets", table)]), indent=1, ensure_ascii=False))
    print("report: %s" % os.path.join(base_out, "selftest-report.json"))
    if bad:
        print("BAD TARGETS (%d): fewer than %.0f %% of the references satisfy them: %s" % (
            len(bad), 100 * args.min_share, ", ".join("%s (%d/%d)" % b for b in bad)))
        return 1
    print("RESULT: PASS (every gate target holds on at least %.0f %% of the references it can be measured on)" % (100 * args.min_share))
    return 0


# ==================================================================================================
def build_parser():
    ap = argparse.ArgumentParser(prog="kit.py", description="Run a style's numeric contract (targets.json).")
    sub = ap.add_subparsers(dest="cmd")
    sub.required = True
    p = sub.add_parser("init", help="write one target per banded metric of a band.json")
    p.add_argument("--slug", required=True)
    p.add_argument("--band", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--generation", default="v1")
    p.set_defaults(fn=cmd_init)
    p = sub.add_parser("check", help="validate a contract (exit 1 with a list of problems)")
    p.add_argument("targets")
    p.set_defaults(fn=cmd_check)
    p = sub.add_parser("merge", help="concatenate contracts; identical duplicates collapse, conflicts are errors")
    p.add_argument("inputs", nargs="+")
    p.add_argument("--out", required=True)
    p.add_argument("--slug")
    p.add_argument("--generation")
    p.set_defaults(fn=cmd_merge)
    p = sub.add_parser("run", help="measure a clone against the contract (exit 0 = every gate IN)")
    p.add_argument("targets")
    p.add_argument("--video")
    p.add_argument("--audio", help="audio-only input (a narration master); {video} receives this path")
    p.add_argument("--words")
    p.add_argument("--project")
    p.add_argument("--out", help="folder for kit-report.md and kit-report.json (default: a new temp folder)")
    p.add_argument("--only", help="a rubric dimension or an id prefix (comma-separated)")
    p.add_argument("--skip-audio", action="store_true", help="skip sound and speech targets (recreations reuse the reference audio)")
    p.add_argument("--unmastered", action="store_true", help="with --audio: a raw take, skip the engine-standard loudness targets")
    p.add_argument("--prev", help="an earlier kit-report.json: print REGRESSIONS (IN before, off now)")
    p.add_argument("--timeout", type=float, default=300.0, help="seconds per measure command (default 300)")
    p.set_defaults(fn=cmd_run)
    p = sub.add_parser("selftest", help="run the contract on the reference reels; a gate that <80 %% of them satisfy is a bad target")
    p.add_argument("targets")
    p.add_argument("--refs", nargs="+", required=True, help="reference videos or folders")
    p.add_argument("--transcripts", help="folder with <video name>.json word timings")
    p.add_argument("--out", help="folder for per-reel output and selftest-report.json")
    p.add_argument("--jobs", type=int, default=4)
    p.add_argument("--min-share", type=float, default=SELFTEST_MIN_SHARE)
    p.add_argument("--timeout", type=float, default=300.0)
    p.set_defaults(fn=cmd_selftest)
    return ap


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        return args.fn(args)
    except KitError as e:
        eprint("error: %s" % e)
        return 2
    except BrokenPipeError:
        return 0


if __name__ == "__main__":
    sys.exit(main())
