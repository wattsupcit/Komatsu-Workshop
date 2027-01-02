#!/usr/bin/env python3
"""Komatsu Workshop v6 Stage State Tracker, Multi-Account Handoff & Approval Gate.

Single source of truth per job: jobs/<slug>/stage_state.json

Commands:
  python3 tools/gate.py init <slug>
  python3 tools/gate.py status <slug>
  python3 tools/gate.py check <slug> <stage:1|2|3>
  python3 tools/gate.py step <slug> <substep:1A..3D> "<summary>" [--next "<next_action>"] [--account "<label>"]
  python3 tools/gate.py complete <slug> <stage:1|2|3> "<summary>"
  python3 tools/gate.py approve <slug> <stage:1|2|3> ["<boss_notes>"]
  python3 tools/gate.py reject <slug> <stage:1|2|3> "<fix_notes>"
"""
import os
import sys
import json
import subprocess
from datetime import datetime, timezone

STAGE_DEFS = {
    "1": {
        "name": "Foundation",
        "substeps": ["1A", "1B", "1C"],
        "required_for_complete": ["1A", "1B", "1C"],
        "required_files": ["story_brief.md", "floor_plan.md", "world_contract.json", "timing.json", "lips.js"],
        "next_hint": {
            "1A": "Write story_brief.md (One-Table Production Sheet), floor_plan.md, world_contract.json, and cast.json (Stage 1B).",
            "1B": "Run tools/dialogue.py (real audio or --draft) to generate voice.mp3, timing.json, and lips.js (Stage 1C).",
            "1C": "Run gate.py complete <slug> 1, save to GitHub, notify Boss, and STOP for approval.",
        },
    },
    "2": {
        "name": "World Builder",
        "substeps": ["2A", "2B", "2C"],
        "required_for_complete": ["2A", "2B", "2C"],
        "required_files": ["world.js", "world_notes.md", "world_anchors.json"],
        "next_hint": {
            "2A": "Add set dressing, foreground parallax, interactive furniture (k.chair/bed/door/windowOpening/surface), and persistent k.prop3D items (Stage 2B).",
            "2B": "Run tools/export_anchors.mjs <slug> to generate & validate world_anchors.json, and write world_notes.md with 6+ Living World items (Stage 2C).",
            "2C": "Run gate.py complete <slug> 2, save to GitHub, notify Boss, and STOP for approval.",
        },
    },
    "3": {
        "name": "Characters, Puppet Animation, Audio & Render",
        "substeps": ["3A", "3B", "3C", "3D"],
        "required_for_complete": ["3A", "3B", "3C"],
        "required_files": ["story.js", "audio.py"],
        "next_hint": {
            "3A": "Build continuous flyCam + doorway splines, worldAt(f) doors/windows/props, fxAt, and audio.py + mix.py (Stage 3B).",
            "3B": "Run audit.mjs, walls.mjs, and halfsec.sh preview contact sheets with Mute & Pause QA (Stage 3C).",
            "3C": "Run gate.py complete <slug> 3, save to GitHub, show preview sheets to Boss, and STOP for final approval.",
            "3D": "Approved! Dispatch render.yml via relay.py dispatch and stop.",
        },
    },
}


def now_utc():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def repo_root():
    try:
        r = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            return r.stdout.strip()
    except OSError:
        pass
    return os.getcwd()


def git_short_head():
    try:
        r = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            return r.stdout.strip()
    except OSError:
        pass
    return None


def job_dir(slug):
    return os.path.join(repo_root(), "jobs", slug)


def state_path(slug):
    return os.path.join(job_dir(slug), "stage_state.json")


def default_state(slug):
    stages = {}
    for num, meta in STAGE_DEFS.items():
        stages[num] = {
            "name": meta["name"],
            "status": "in_progress" if num == "1" else "locked",
            "substeps": {
                k: {"done": False, "summary": "", "commit": None, "at": None}
                for k in meta["substeps"]
            },
            "completed_at": None,
            "approved_at": None,
            "boss_notes": "",
        }
    return {
        "slug": slug,
        "pipeline_version": "6.0",
        "current_stage": 1,
        "stages": stages,
        "handoff": {
            "updated_at": now_utc(),
            "last_account": "",
            "last_summary": "Initialized v6 stage tracker.",
            "next_substep": "1A",
            "next_action": "Start Stage 1A: intake, ideas, and approved script.",
            "blockers": [],
        },
    }


def load_state(slug, create=False):
    p = state_path(slug)
    if not os.path.exists(p):
        if create:
            st = default_state(slug)
            save_state(slug, st)
            return st
        sys.exit(f"ERROR: {p} not found. Run: python3 tools/gate.py init {slug}")
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def save_state(slug, st):
    p = state_path(slug)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    st["handoff"]["updated_at"] = now_utc()
    with open(p, "w", encoding="utf-8") as f:
        json.dump(st, f, indent=2)
        f.write("\n")


def check_stage_unlocked(st, stage_str, allow_approved=False):
    if stage_str not in STAGE_DEFS:
        sys.exit(f"ERROR: invalid stage '{stage_str}' (expected 1, 2, or 3)")
    s_num = int(stage_str)
    if s_num > 1:
        prev = st["stages"][str(s_num - 1)]
        if prev["status"] != "approved":
            sys.exit(
                f"LOCKED: Stage {s_num - 1} ({prev['name']}) is '{prev['status']}', not 'approved'.\n"
                f"STOP immediately and wait for Boss approval before starting Stage {s_num}."
            )
    cur = st["stages"][stage_str]
    if cur["status"] == "awaiting_approval":
        sys.exit(
            f"HOLD: Stage {s_num} ({cur['name']}) is already awaiting Boss approval.\n"
            f"Do NOT proceed or self-approve. Ask Boss to approve or request fixes."
        )
    if cur["status"] == "approved" and not allow_approved:
        sys.exit(
            f"DONE: Stage {s_num} ({cur['name']}) is already approved. Move to Stage {min(3, s_num + 1)}."
        )
    if cur["status"] == "locked":
        cur["status"] = "in_progress"
    return cur


def first_pending_substep(st, stage_str):
    subs = st["stages"][stage_str]["substeps"]
    for k in STAGE_DEFS[stage_str]["substeps"]:
        if not subs[k]["done"]:
            return k
    return None


def print_status(st):
    slug = st["slug"]
    print(f"=== KOMATSU WORKSHOP v{st.get('pipeline_version', '6.0')} | JOB: {slug} ===")
    print(f"Current Stage: {st['current_stage']} | Next Substep: {st['handoff'].get('next_substep') or 'WAIT_FOR_BOSS'}")
    for num in ("1", "2", "3"):
        s = st["stages"][num]
        marks = " ".join(
            f"[{'x' if s['substeps'][k]['done'] else ' '}] {k}"
            for k in STAGE_DEFS[num]["substeps"]
        )
        print(f"  Stage {num} ({s['name']}): {s['status'].upper()} | {marks}")
        if s.get("boss_notes"):
            print(f"    Boss notes: {s['boss_notes']}")
    h = st["handoff"]
    print(f"Last Summary: {h.get('last_summary', '')}")
    print(f"Next Action:  {h.get('next_action', '')}")
    if h.get("blockers"):
        print("Blockers:")
        for b in h["blockers"]:
            print(f"  - {b}")


def parse_flags(args):
    pos, flags = [], {}
    i = 0
    while i < len(args):
        if args[i].startswith("--") and i + 1 < len(args):
            flags[args[i][2:]] = args[i + 1]
            i += 2
        else:
            pos.append(args[i])
            i += 1
    return pos, flags


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cmd, slug = sys.argv[1], sys.argv[2]
    pos, flags = parse_flags(sys.argv[3:])

    if cmd == "init":
        st = load_state(slug, create=True)
        print(f"READY: {state_path(slug)}")
        print_status(st)

    elif cmd == "status":
        st = load_state(slug)
        print_status(st)

    elif cmd == "check":
        if not pos:
            sys.exit("Usage: gate.py check <slug> <stage:1|2|3>")
        st = load_state(slug)
        stage_str = pos[0]
        if stage_str == "3" and flags.get("for") == "dispatch":
            if st["stages"]["3"]["status"] != "approved":
                sys.exit(
                    f"LOCKED: Stage 3 is '{st['stages']['3']['status']}'. Boss approval is required before render dispatch."
                )
            print(f"PASS: Stage 3 approved for {slug} (render dispatch unlocked)")
            return
        check_stage_unlocked(st, stage_str, allow_approved=(stage_str == "3" and st["stages"]["3"]["status"] == "approved"))
        print(f"PASS: Stage {stage_str} unlocked for {slug} (next_substep={st['handoff'].get('next_substep')})")

    elif cmd == "step":
        if len(pos) < 2:
            sys.exit('Usage: gate.py step <slug> <substep:1A..3D> "<summary>" [--next "..."] [--account "..."]')
        sub = pos[0].upper()
        summary = pos[1]
        stage_str = sub[0] if sub and sub[0] in STAGE_DEFS else ""
        if stage_str not in STAGE_DEFS or sub not in STAGE_DEFS[stage_str]["substeps"]:
            sys.exit(f"ERROR: unknown substep '{sub}'")
        st = load_state(slug, create=(stage_str == "1"))
        allow_approved = (sub == "3D")
        cur = check_stage_unlocked(st, stage_str, allow_approved=allow_approved)
        if sub == "3D" and cur["status"] != "approved":
            sys.exit("LOCKED: Stage 3 must be approved by Boss before recording 3D (render dispatch).")
        cur["substeps"][sub] = {
            "done": True,
            "summary": summary,
            "commit": git_short_head(),
            "at": now_utc(),
        }
        if cur["status"] == "needs_fixes":
            cur["status"] = "in_progress"
        st["current_stage"] = int(stage_str)
        nxt = first_pending_substep(st, stage_str)
        st["handoff"]["last_summary"] = f"[{sub}] {summary}"
        if flags.get("account"):
            st["handoff"]["last_account"] = flags["account"]
        st["handoff"]["next_substep"] = nxt or f"COMPLETE_STAGE_{stage_str}"
        st["handoff"]["next_action"] = flags.get(
            "next",
            STAGE_DEFS[stage_str]["next_hint"].get(sub, f"Continue Stage {stage_str}."),
        )
        save_state(slug, st)
        print(f"CHECKPOINT SAVED: {slug} {sub} -> next: {st['handoff']['next_substep']}")

    elif cmd == "complete":
        if len(pos) < 1:
            sys.exit('Usage: gate.py complete <slug> <stage:1|2|3> ["<summary>"]')
        stage_str = pos[0]
        summary = pos[1] if len(pos) > 1 else f"Stage {stage_str} finished."
        st = load_state(slug)
        cur = check_stage_unlocked(st, stage_str)
        missing_steps = [
            k for k in STAGE_DEFS[stage_str]["required_for_complete"]
            if not cur["substeps"][k]["done"]
        ]
        if missing_steps:
            sys.exit(f"INCOMPLETE: cannot finish Stage {stage_str}; pending substeps: {', '.join(missing_steps)}")
        jdir = job_dir(slug)
        missing_files = [
            fn for fn in STAGE_DEFS[stage_str]["required_files"]
            if not os.path.exists(os.path.join(jdir, fn))
        ]
        if missing_files and flags.get("skip-files") != "1":
            sys.exit(
                f"MISSING ARTIFACTS for Stage {stage_str} in jobs/{slug}/: {', '.join(missing_files)}\n"
                f"Create these files first so the next stage has exact contracts and anchors."
            )
        cur["status"] = "awaiting_approval"
        cur["completed_at"] = now_utc()
        st["handoff"]["last_summary"] = f"[Stage {stage_str} DONE] {summary}"
        st["handoff"]["next_substep"] = f"BOSS_APPROVE_STAGE_{stage_str}"
        st["handoff"]["next_action"] = (
            f"WAIT FOR BOSS APPROVAL on Stage {stage_str}. "
            f"Do NOT start Stage {int(stage_str) + 1} until Boss approves."
            if stage_str != "3"
            else "WAIT FOR BOSS APPROVAL on Stage 3 preview sheets before running relay.py dispatch."
        )
        st["handoff"]["blockers"] = []
        save_state(slug, st)
        print("=" * 64)
        print(f"HEY BOSS — STAGE {stage_str} ({cur['name'].upper()}) IS DONE FOR '{slug}'!")
        print(f"Summary: {summary}")
        print("Status:  AWAITING YOUR APPROVAL (pipeline paused)")
        if stage_str in ("1", "2"):
            print(f"Reply 'approved' to unlock Stage {int(stage_str) + 1}, or tell me what to fix.")
        else:
            print("Reply 'approved' to unlock final 1080x1920 render dispatch, or tell me what to fix.")
        print("=" * 64)

    elif cmd == "approve":
        if len(pos) < 1:
            sys.exit('Usage: gate.py approve <slug> <stage:1|2|3> ["<boss_notes>"]')
        stage_str = pos[0]
        notes = pos[1] if len(pos) > 1 else ""
        if stage_str not in STAGE_DEFS:
            sys.exit(f"ERROR: invalid stage '{stage_str}'")
        st = load_state(slug)
        cur = st["stages"][stage_str]
        cur["status"] = "approved"
        cur["approved_at"] = now_utc()
        cur["boss_notes"] = notes
        st["handoff"]["blockers"] = []
        s_num = int(stage_str)
        if s_num < 3:
            nxt_s = str(s_num + 1)
            st["current_stage"] = s_num + 1
            if st["stages"][nxt_s]["status"] == "locked":
                st["stages"][nxt_s]["status"] = "in_progress"
            first_sub = STAGE_DEFS[nxt_s]["substeps"][0]
            st["handoff"]["next_substep"] = first_sub
            st["handoff"]["last_summary"] = f"Boss approved Stage {stage_str}." + (f" Notes: {notes}" if notes else "")
            st["handoff"]["next_action"] = f"Start Stage {first_sub} ({STAGE_DEFS[nxt_s]['name']})."
        else:
            st["current_stage"] = 3
            st["handoff"]["next_substep"] = "3D"
            st["handoff"]["last_summary"] = "Boss approved Stage 3 preview for full 1080x1920 render." + (f" Notes: {notes}" if notes else "")
            st["handoff"]["next_action"] = f"Run relay.py save & relay.py dispatch {slug} 12, then mark 3D done and stop."
        save_state(slug, st)
        print(f"APPROVED: Stage {stage_str} for '{slug}'. Unlocked next: {st['handoff']['next_substep']}")

    elif cmd == "reject":
        if len(pos) < 2:
            sys.exit('Usage: gate.py reject <slug> <stage:1|2|3> "<fix_notes>"')
        stage_str, notes = pos[0], pos[1]
        if stage_str not in STAGE_DEFS:
            sys.exit(f"ERROR: invalid stage '{stage_str}'")
        st = load_state(slug)
        cur = st["stages"][stage_str]
        cur["status"] = "needs_fixes"
        cur["boss_notes"] = notes
        st["current_stage"] = int(stage_str)
        st["handoff"]["blockers"] = [f"Stage {stage_str} fix requested by Boss: {notes}"]
        st["handoff"]["last_summary"] = f"Boss requested fixes on Stage {stage_str}: {notes}"
        st["handoff"]["next_substep"] = f"{stage_str}_FIX"
        st["handoff"]["next_action"] = f"Fix Stage {stage_str} issue ({notes}), re-verify, then re-run gate.py complete {slug} {stage_str}."
        save_state(slug, st)
        print(f"NEEDS FIXES: Stage {stage_str} for '{slug}' -> {notes}")

    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
