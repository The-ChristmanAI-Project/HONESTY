#!/usr/bin/env python3
"""
Christman Preflight — HONESTY
The Christman AI Project

Every half of the watch, checked against the thing itself:
  Honesty Local (Python), the desk (TypeScript), the wires between them,
  the law in AGENTS.project.md, the record in git, and both halves live.

Usage:
  python3 christman_preflight.py              full run
  python3 christman_preflight.py --quick      skip the production build and the live run
  python3 christman_preflight.py --verbose    show every message, not the first few
  python3 christman_preflight.py --json       machine-readable result only
  python3 christman_preflight.py --no-fetch   do not ask GitHub where main stands
  python3 christman_preflight.py --no-color

Standard library only, the same as honesty.py. Exit 0 means no failures.
An HTML copy of every run lands in .local/preflight/ (kept off git).

© 2026 Everett Nathaniel Christman & The Christman AI Project
Apache License 2.0, the same as HONESTY.
"How can we help you love yourself more?"
"""
from __future__ import annotations

import argparse
import ast
import builtins
import html
import json
import os
import re
import shutil
import signal
import socket
import subprocess
import sys
import symtable
import tempfile
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LOCAL_DIR = ROOT / "honesty-local"
EXT_DIR = LOCAL_DIR / "honesty-extension"
SRC = ROOT / "src"
LOCAL_PORT = 8787
DESK_PORT = 8788
HOMES = ("The-ChristmanAI-Project/HONESTY", "EverettNC/HONESTY")
DESK_ROUTES = ("/", "/ledger", "/wire", "/systems", "/conductor", "/bench",
               "/keys", "/people", "/reports", "/station")
RUNTIME_FILES = re.compile(
    r"(^|/)(\.env(\..*)?|.*\.log|honesty-ledger\.json|conductor-hook\.json|"
    r"conductor-outbox\.json|squadron\.local\.json)$")


# ── Palette: the film. Cyan flame, lamp brass, paper cream, dark wood. ───────

class C:
    on = True
    FLAME = "\033[38;2;95;211;224m"
    BRASS = "\033[38;2;220;174;106m"
    CREAM = "\033[38;2;239;236;228m"
    ROSE = "\033[38;2;224;140;130m"
    RED = "\033[38;2;240;115;106m"
    SAGE = "\033[38;2;138;201;150m"
    DIM = "\033[2m"
    BOLD = "\033[1m"
    RESET = "\033[0m"

    @classmethod
    def off(cls):
        cls.on = False
        for name in ("FLAME", "BRASS", "CREAM", "ROSE", "RED", "SAGE", "DIM", "BOLD", "RESET"):
            setattr(cls, name, "")


def paint(text, *codes):
    return ("".join(codes) + str(text) + C.RESET) if C.on else str(text)


BANNER = r"""
   ██████╗██╗  ██╗██████╗ ██╗███████╗████████╗███╗   ███╗ █████╗ ███╗   ██╗
  ██╔════╝██║  ██║██╔══██╗██║██╔════╝╚══██╔══╝████╗ ████║██╔══██╗████╗  ██║
  ██║     ███████║██████╔╝██║███████╗   ██║   ██╔████╔██║███████║██╔██╗ ██║
  ██║     ██╔══██║██╔══██╗██║╚════██║   ██║   ██║╚██╔╝██║██╔══██║██║╚██╗██║
  ╚██████╗██║  ██║██║  ██║██║███████║   ██║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║
   ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝╚══════╝   ╚═╝   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝"""
SUB = "      P R E F L I G H T   ·   H O N E S T Y   A B O V E   A L L   E L S E"
TAG = "      The Christman AI Project  ·  Luma Cognify AI  ·  Apache 2.0"

PASS, FAIL, REVIEW, SKIP = "PASS", "FAIL", "REVIEW", "SKIP"
MARK = {PASS: "✅", FAIL: "❌", REVIEW: "🟡", SKIP: "⏭ "}


@dataclass
class Result:
    station: str
    name: str
    status: str
    what: str = ""
    fix: str = ""
    detail: list = field(default_factory=list)
    ms: float = 0.0


RESULTS: list[Result] = []
ARGS = None


def tone(status):
    return getattr(C, {PASS: "SAGE", FAIL: "RED", REVIEW: "BRASS", SKIP: "DIM"}[status])


def record(station, name, status, what="", fix="", detail=None, ms=0.0):
    res = Result(station, name, status, what, fix, list(detail or []), round(ms, 1))
    RESULTS.append(res)
    if ARGS and ARGS.json:
        return res
    clear_line()
    stamp = paint(f"{res.ms:>8.0f}ms", C.DIM) if ms else " " * 10
    print(f"  {MARK[status]} {paint(name, C.CREAM, C.BOLD):<58} {stamp}")
    if what and status != PASS:
        print(f"       {paint('WHAT', C.DIM)}  {paint(what, tone(status))}")
    if fix and status in (FAIL, REVIEW):
        print(f"       {paint('FIX ', C.DIM)}  {paint(fix, C.FLAME)}")
    if detail and (status != PASS or ARGS.verbose):
        shown = detail if ARGS.verbose else detail[:6]
        for line in shown:
            print(f"             {paint(line, C.DIM)}")
        if len(detail) > len(shown):
            print(f"             {paint(f'… {len(detail) - len(shown)} more (run --verbose)', C.DIM)}")
    return res


def station(title, note):
    if ARGS.json:
        return
    print()
    print(paint(f"  ╔══ {title} " + "═" * max(0, 66 - len(title)) + "╗", C.FLAME))
    print(paint(f"  ║  {note:<69}║", C.DIM))
    print(paint("  ╚" + "═" * 72 + "╝", C.FLAME))


def working(label):
    if ARGS.json or not sys.stdout.isatty():
        return
    print(f"  ⏳ {paint(label, C.DIM)}", end="\r", flush=True)


def clear_line():
    if not ARGS.json and sys.stdout.isatty():
        print(" " * 110, end="\r")


def run(cmd, cwd=ROOT, timeout=600, env=None):
    start = time.perf_counter()
    try:
        proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout,
                              env={**os.environ, **(env or {})})
        out = (proc.stdout or "") + (proc.stderr or "")
        return proc.returncode, out, (time.perf_counter() - start) * 1000, proc.stdout or ""
    except FileNotFoundError as exc:
        return 127, str(exc), (time.perf_counter() - start) * 1000, ""
    except subprocess.TimeoutExpired:
        return 124, f"timed out after {timeout}s", (time.perf_counter() - start) * 1000, ""


def rel(path):
    try:
        return str(Path(path).resolve().relative_to(ROOT))
    except ValueError:
        return str(path)


# ── Station 1: Honesty Local, the Python half ────────────────────────────────

MODULE_DUNDERS = {"__name__", "__file__", "__doc__", "__spec__", "__loader__",
                  "__package__", "__builtins__", "__annotations__", "__dict__"}


def module_bindings(top):
    bound = set(MODULE_DUNDERS)
    for sym in top.get_symbols():
        if sym.is_assigned() or sym.is_imported() or sym.is_namespace():
            bound.add(sym.get_name())

    def walk(table):
        for sym in table.get_symbols():
            if sym.is_declared_global() and sym.is_assigned():
                bound.add(sym.get_name())
        for child in table.get_children():
            walk(child)

    walk(top)
    return bound


def undefined_names(path):
    """Names a function reaches for at module level that the module never defines."""
    source = path.read_text(encoding="utf-8")
    top = symtable.symtable(source, str(path), "exec")
    tree = ast.parse(source, filename=str(path))
    bound = module_bindings(top)
    known = bound | set(dir(builtins))
    missing = {}

    def walk(table, owner):
        for sym in table.get_symbols():
            name = sym.get_name()
            if sym.is_referenced() and sym.is_global() and name not in known:
                missing.setdefault(name, set()).add(owner)
        for child in table.get_children():
            walk(child, child.get_name() if child.get_type() != "module" else owner)

    for sym in top.get_symbols():
        name = sym.get_name()
        if sym.is_referenced() and not sym.is_assigned() and not sym.is_imported() \
                and not sym.is_namespace() and name not in known:
            missing.setdefault(name, set()).add("<module>")
    for child in top.get_children():
        walk(child, child.get_name())

    lines = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load) and node.id in missing:
            lines.setdefault(node.id, []).append(node.lineno)
    return {name: (sorted(owners), sorted(set(lines.get(name, [])))) for name, owners in missing.items()}


def station_local():
    station("1 · HONESTY LOCAL", "The watcher on this computer. Python 3, standard library only.")
    files = sorted(LOCAL_DIR.glob("*.py"))
    if not files:
        record("local", "honesty-local/*.py present", FAIL, "No Python files in honesty-local.",
               "Restore honesty-local/honesty.py from GitHub. It is never a stub.")
        return
    tmp = tempfile.mkdtemp(prefix="honesty-preflight-")
    env = {"HONESTY_DATA_DIR": tmp, "HONESTY_NO_BROWSER": "1"}
    stdlib = set(sys.stdlib_module_names) | {"__future__"}
    siblings = {f.stem for f in files}
    for path in files:
        name = rel(path)
        start = time.perf_counter()
        try:
            ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
            record("local", f"{name} · syntax", PASS, ms=(time.perf_counter() - start) * 1000)
        except SyntaxError as exc:
            record("local", f"{name} · syntax", FAIL, f"Line {exc.lineno}: {exc.msg}",
                   "Fix the line named. Nothing else in this file runs until it parses.")
            continue

        start = time.perf_counter()
        holes = undefined_names(path)
        if holes:
            detail = [f"{n} — used in {', '.join(o)} at line{'s' if len(l) > 1 else ''} {', '.join(map(str, l))}"
                      for n, (o, l) in sorted(holes.items())]
            record("local", f"{name} · every name defined", FAIL,
                   f"{len(holes)} name(s) used but never defined in this file: {', '.join(sorted(holes))}",
                   "Define them, or take out the code that still reaches for them.", detail,
                   (time.perf_counter() - start) * 1000)
        else:
            record("local", f"{name} · every name defined", PASS, ms=(time.perf_counter() - start) * 1000)

        tree = ast.parse(path.read_text(encoding="utf-8"))
        outside = set()
        for node in ast.walk(tree):
            mods = []
            if isinstance(node, ast.Import):
                mods = [a.name for a in node.names]
            elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
                mods = [node.module]
            for mod in mods:
                head = mod.split(".")[0]
                if head not in stdlib and head not in siblings:
                    outside.add(head)
        if outside:
            record("local", f"{name} · standard library only", FAIL,
                   f"Imports outside the standard library: {', '.join(sorted(outside))}",
                   "Honesty Local ships with no dependencies. Replace or remove them.")
        else:
            record("local", f"{name} · standard library only", PASS)

        code, out, ms, _ = run([sys.executable, "-c", f"import sys; sys.path.insert(0, {str(LOCAL_DIR)!r}); "
                                f"import importlib; importlib.import_module({path.stem!r})"],
                               cwd=LOCAL_DIR, timeout=60, env=env)
        if code == 0:
            record("local", f"{name} · loads", PASS, ms=ms)
        else:
            last = [l for l in out.strip().splitlines() if l.strip()][-1:] or ["no output"]
            record("local", f"{name} · loads", FAIL, last[0][:160],
                   "Run it directly to see the full traceback.", out.strip().splitlines()[-12:], ms)

    code, out, ms, _ = run([sys.executable, "honesty.py", "--self-test"], cwd=LOCAL_DIR, timeout=120, env=env)
    if code == 0 and "self-test ok" in out:
        record("local", "honesty.py --self-test (bench self-test inside)", PASS, ms=ms)
    else:
        record("local", "honesty.py --self-test (bench self-test inside)", FAIL,
               "The watcher's own test did not pass.", "Run: cd honesty-local && python3 honesty.py --self-test",
               out.strip().splitlines()[-12:], ms)
    shutil.rmtree(tmp, ignore_errors=True)


# ── Station 2: the desk, the TypeScript half ─────────────────────────────────

def bin_path(name):
    path = ROOT / "node_modules" / ".bin" / name
    return str(path) if path.exists() else None


def station_desk():
    station("2 · THE DESK", "Vite + React on 8788. Typecheck, lint, tests, production build.")
    if not (ROOT / "node_modules").is_dir():
        record("desk", "dependencies installed", FAIL, "node_modules is missing.", "npm ci")
        return
    code, out, ms, _ = run(["git", "diff", "--quiet", "HEAD", "--", "package.json", "package-lock.json"])
    if code == 0:
        record("desk", "package.json + lockfile match the commit", PASS)
    else:
        _, diff, _, _ = run(["git", "diff", "HEAD", "--stat", "--", "package.json", "package-lock.json"])
        record("desk", "package.json + lockfile match the commit", FAIL,
               "The manifest moved and was never committed.",
               "Commit it if it was meant, or git checkout the two files and npm ci.", diff.strip().splitlines())

    tsc = bin_path("tsc")
    working("typecheck · tsc --noEmit")
    if not tsc:
        record("desk", "typecheck", FAIL, "TypeScript is not installed.", "npm ci")
    else:
        code, out, ms, _ = run([tsc, "--noEmit"], timeout=600)
        errors = [l for l in out.splitlines() if re.search(r"error TS\d+", l)]
        if code == 0:
            record("desk", "typecheck · tsc --noEmit", PASS, ms=ms)
        else:
            record("desk", "typecheck · tsc --noEmit", FAIL, f"{len(errors) or 'unparsed'} type error(s).",
                   "Fix each at the file and line given.", errors or out.strip().splitlines()[-10:], ms)

    eslint = bin_path("eslint")
    working("lint · eslint .")
    if not eslint:
        record("desk", "lint", FAIL, "ESLint is not installed.", "npm ci")
    else:
        code, out, ms, stdout = run([eslint, ".", "-f", "json"], timeout=600)
        try:
            report = json.loads(stdout)
        except json.JSONDecodeError:
            record("desk", "lint · eslint .", FAIL, "ESLint did not return a report.", "Run npx eslint . to see why.",
                   out.strip().splitlines()[-10:], ms)
            report = None
        if report is not None:
            errs, warns = [], []
            for entry in report:
                for m in entry.get("messages", []):
                    line = f"{rel(entry['filePath'])}:{m.get('line', 0)}:{m.get('column', 0)}  {m.get('ruleId') or 'parse'}  {m.get('message', '')}"
                    (errs if m.get("severity") == 2 else warns).append(line)
            built = [l for l in errs if l.startswith((".vercel/", ".output/", "dist/", "artifacts/"))]
            if errs:
                what = f"{len(errs)} error(s)"
                if built:
                    what += f" — {len(built)} of them inside built output that lint should never read"
                record("desk", "lint · eslint .", FAIL, what,
                       "Fix each, and keep build folders in the eslint ignores.", errs, ms)
            else:
                record("desk", "lint · eslint .", PASS, ms=ms)
            if warns:
                record("desk", "lint warnings", REVIEW, f"{len(warns)} warning(s). They do not fail the run.",
                       "Read them; fix the ones that are real.", warns)

    working("tests · npm test")
    code, out, ms, _ = run(["npm", "test", "--silent"], timeout=600)
    passed = sum(int(n) for n in re.findall(r"ℹ pass (\d+)", out))
    failed = sum(int(n) for n in re.findall(r"ℹ fail (\d+)", out))
    names = [l.strip() for l in out.splitlines() if l.strip().startswith("✖")]
    if code == 0 and failed == 0 and passed:
        record("desk", f"tests · {passed} passed", PASS, ms=ms)
    else:
        record("desk", f"tests · {passed} passed, {failed} failed", FAIL, "The test run did not come back clean.",
               "Run npm test and fix the named tests.", names or out.strip().splitlines()[-12:], ms)

    if ARGS.quick:
        record("desk", "production build", SKIP, "Skipped with --quick.")
        return
    working("production build · npm run build")
    code, out, ms, _ = run(["npm", "run", "build"], timeout=900)
    if code == 0:
        record("desk", "production build · npm run build", PASS, ms=ms)
    else:
        record("desk", "production build · npm run build", FAIL, "The desk does not build for production.",
               "Run npm run build and fix the first error.", out.strip().splitlines()[-14:], ms)


# ── Station 3: the wires between the halves ──────────────────────────────────

def served_routes():
    """Every path honesty.py answers, read from its handler, by method."""
    tree = ast.parse((LOCAL_DIR / "honesty.py").read_text(encoding="utf-8"))
    served = {"GET": set(), "POST": set()}
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name in ("do_GET", "do_POST"):
            method = node.name[3:]
            for sub in ast.walk(node):
                if isinstance(sub, ast.Compare) and isinstance(sub.left, ast.Name) and sub.left.id == "path":
                    for comp in sub.comparators:
                        values = comp.elts if isinstance(comp, (ast.Tuple, ast.List, ast.Set)) else [comp]
                        for v in values:
                            if isinstance(v, ast.Constant) and isinstance(v.value, str):
                                served[method].add(v.value)
    return served


CALL = re.compile(r"(?:127\.0\.0\.1:8787|\$\{(?:LOCAL_URL|CONDUCTOR_LOCAL|LOCAL)\})(/api/[A-Za-z0-9/_.-]+)")
LOCAL_CONST = re.compile(r"const\s+(\w+)\s*=\s*\"http://127\.0\.0\.1:8787(/api/[A-Za-z0-9/_.-]+)\"")


def called_routes():
    calls = {}
    files = list(SRC.rglob("*.ts")) + list(SRC.rglob("*.tsx")) + list(EXT_DIR.glob("*.js"))
    for path in files:
        if path.name.endswith(".test.ts") or path.name == "routeTree.gen.ts":
            continue
        text = path.read_text(encoding="utf-8")
        for i, line in enumerate(text.splitlines(), 1):
            for m in CALL.finditer(line):
                calls.setdefault(m.group(1), []).append(f"{rel(path)}:{i}")
    return calls


def documented_routes():
    rows = {}
    readme = ROOT / "README.md"
    if not readme.exists():
        return rows
    for i, line in enumerate(readme.read_text(encoding="utf-8").splitlines(), 1):
        m = re.match(r"\|\s*`(GET|POST|OPTIONS)`\s*\|\s*`(/[^`]*)`", line)
        if m and m.group(1) != "OPTIONS":
            rows.setdefault(m.group(2), []).append((m.group(1), i))
    return rows


IMPORT = re.compile(r"""(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']""")


def resolve(spec, here):
    if spec.startswith("@/"):
        base = SRC / spec[2:]
    elif spec.startswith("."):
        base = (here.parent / spec)
    else:
        return None
    # Append, never replace: "./github.fn" is github.fn.ts, not github.ts.
    for cand in (Path(str(base) + ".ts"), Path(str(base) + ".tsx"), base, base / "index.ts"):
        if cand.is_file():
            return cand.resolve()
    return None


def station_wires():
    station("3 · THE WIRES", "What the desk and extension call on 8787, against what Local serves.")
    served = served_routes()
    every = served["GET"] | served["POST"]
    record("wires", f"Local serves {len(served['GET'])} GET + {len(served['POST'])} POST paths", PASS,
           detail=[f"GET  {p}" for p in sorted(served["GET"])] + [f"POST {p}" for p in sorted(served["POST"])])
    calls = called_routes()
    for path, where in sorted(calls.items()):
        if path in every:
            record("wires", f"called {path} → served", PASS, detail=where)
        else:
            record("wires", f"called {path} → NOT served", FAIL,
                   f"The desk calls {path} on Honesty Local, and honesty.py has no handler for it.",
                   "Put the handler back in honesty.py, or take the call out of the desk.", where)
    docs = documented_routes()
    for path, where in sorted(docs.items()):
        if path not in every:
            record("wires", f"README lists {path} → not served", FAIL,
                   "The README promises an endpoint Honesty Local does not answer.",
                   "Make the README match the handler.", [f"README.md:{ln} · {m}" for m, ln in where])
    for path in sorted(every - set(docs)):
        if path in ("/index.html", "/conductor/"):
            continue
        record("wires", f"{path} served → not in README", REVIEW,
               "Honesty Local answers it, and the README's Local API table does not list it.",
               "Add a row to the Local API table.")

    graph, files = {}, [p for p in list(SRC.rglob("*.ts")) + list(SRC.rglob("*.tsx"))]
    for path in files:
        text = path.read_text(encoding="utf-8")
        graph[path.resolve()] = {r for r in (resolve(s, path) for s in IMPORT.findall(text)) if r}
    used_by_app = set()
    for path, deps in graph.items():
        if not path.name.endswith(".test.ts"):
            used_by_app |= deps
    # vite.config.ts loads modules by path during dev-server setup.
    for spec in re.findall(r'"(/src/[^"]+)"', (ROOT / "vite.config.ts").read_text(encoding="utf-8")):
        used_by_app.add((ROOT / spec.lstrip("/")).resolve())
    orphans = [p for p in graph if p.parent.name == "lib" and p not in used_by_app
               and not p.name.endswith(".test.ts")]
    for path in sorted(orphans):
        testers = [rel(t) for t, deps in graph.items() if path in deps]
        record("wires", f"{rel(path)} · no page uses it", REVIEW,
               "Nothing in the desk imports this module" + (" — only its test does." if testers else "."),
               "Wire it back in, or take it out with its test.", testers)


# ── Station 4: the law in AGENTS.project.md ──────────────────────────────────

def station_law():
    station("4 · THE LAW", "AGENTS.project.md — ports, loopback, the Conductor hooks, the intro.")
    honesty = (LOCAL_DIR / "honesty.py").read_text(encoding="utf-8")
    m = re.search(r'HOST\s*=\s*os\.environ\.get\("HONESTY_LOCAL_HOST",\s*"([^"]+)"\)', honesty)
    p = re.search(r'PORT\s*=\s*int\(os\.environ\.get\("HONESTY_LOCAL_PORT",\s*"(\d+)"\)\)', honesty)
    ok = m and m.group(1) == "127.0.0.1" and p and p.group(1) == "8787"
    record("law", "Honesty Local binds 127.0.0.1:8787 by default", PASS if ok else FAIL,
           "" if ok else f"Default bind is {m.group(1) if m else '?'}:{p.group(1) if p else '?'}.",
           "Loopback only. 8787. Never 0.0.0.0 unless the container asks by name.")
    vite = (ROOT / "vite.config.ts").read_text(encoding="utf-8")
    server = re.search(r"server:\s*\{([^}]*)\}", vite, re.S)
    block = server.group(1) if server else ""
    ok = '"127.0.0.1"' in block and re.search(r"port:\s*8788", block) and "strictPort: true" in block
    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    dev = pkg.get("scripts", {}).get("dev", "")
    ok = ok and "--port 8788" in dev and "0.0.0.0" not in dev
    record("law", "the desk binds 127.0.0.1:8788, strict", PASS if ok else FAIL,
           "" if ok else "vite.config.ts or the dev script moved the desk.",
           "Desk is 127.0.0.1:8788 with strictPort. Not 8080. Never 8080.", [f"dev script: {dev}"])
    eighty = [k for k, v in pkg.get("scripts", {}).items() if re.search(r"\b8080\b", v)]
    record("law", "8080 is never the option", FAIL if eighty else PASS,
           f"Scripts on 8080: {', '.join(eighty)}" if eighty else "", "Move them back to 8788.")
    hooks = ['"/api/conductor"', '"/api/conductor/seat"', '"/api/conductor/ingest"', "conductor-outbox.json"]
    gone = [h for h in hooks if h not in honesty]
    desk = (SRC / "routes" / "conductor.tsx").is_file()
    record("law", "Conductor hooks seated", PASS if not gone and desk else FAIL,
           "" if not gone and desk else f"Missing: {', '.join(gone) or 'desk /conductor route'}",
           "The hooks stay seated. Restore them from GitHub.")
    lines = honesty.count("\n")
    real = lines > 400 and "def scan_once" in honesty and "class Handler" in honesty
    record("law", f"honesty.py is the real watcher ({lines} lines)", PASS if real else FAIL,
           "" if real else "honesty.py looks like a placeholder.", "Never stub it. Restore it from GitHub.")
    for asset in ("public/family/honesty-above-all.mp4", "public/family/family.jpg"):
        f = ROOT / asset
        ok = f.is_file() and f.stat().st_size > 1024
        record("law", f"{asset} in place", PASS if ok else FAIL,
               "" if ok else "Missing or empty.", "The intro plays before the desk. Never drop it.",
               [f"{f.stat().st_size:,} bytes"] if ok else [])


# ── Station 5: the record in git ─────────────────────────────────────────────

def station_record():
    station("5 · THE RECORD", "Committed. Pushed to both homes. Nothing runtime in git. All merged.")
    code, head, _, _ = run(["git", "rev-parse", "HEAD"])
    head = head.strip()
    if code != 0:
        record("record", "git repository", FAIL, "This folder is not a git checkout.", "Clone it from GitHub.")
        return
    _, branch, _, _ = run(["git", "branch", "--show-current"])
    record("record", f"on {branch.strip() or 'detached'} at {head[:7]}", PASS)
    _, status, _, _ = run(["git", "status", "--porcelain"])
    dirty = [l for l in status.splitlines() if l.strip()]
    record("record", "working tree clean", FAIL if dirty else PASS,
           f"{len(dirty)} path(s) changed and not committed." if dirty else "",
           "Commit once. Push both.", dirty)
    _, tracked, _, _ = run(["git", "ls-files"])
    runtime = [t for t in tracked.splitlines() if RUNTIME_FILES.search(t)]
    record("record", "no runtime files tracked", FAIL if runtime else PASS,
           f"Runtime output is committed: {', '.join(runtime)}" if runtime else "",
           "Add them to .gitignore and git rm --cached them. The files stay on disk.", runtime)

    _, remotes, _, _ = run(["git", "remote", "-v"])
    urls = {}
    for line in remotes.splitlines():
        parts = line.split()
        if len(parts) >= 2:
            for home in HOMES:
                if home.lower() in parts[1].lower():
                    urls.setdefault(home, parts[1])
    for home in HOMES:
        if ARGS.no_fetch:
            record("record", f"{home} main", SKIP, "Skipped with --no-fetch.")
            continue
        url = urls.get(home) or f"https://github.com/{home}.git"
        code, out, ms, _ = run(["git", "ls-remote", url, "refs/heads/main"], timeout=60)
        sha = out.split()[0] if code == 0 and out.strip() else ""
        if not sha:
            record("record", f"{home} main", SKIP, f"GitHub did not answer ({out.strip()[:120]}).", ms=ms)
        elif sha == head:
            record("record", f"{home} main = {head[:7]}", PASS, ms=ms)
        else:
            _, ahead, _, _ = run(["git", "rev-list", "--count", f"{sha}..HEAD"])
            record("record", f"{home} main is {sha[:7]}, here is {head[:7]}", FAIL,
                   f"That home is behind this checkout by {ahead.strip() or '?'} commit(s), or has moved apart.",
                   f"git push {url} HEAD:main", ms=ms)

    _, merged, _, _ = run(["git", "branch", "-a", "--no-merged", "HEAD"])
    loose = [b.strip().lstrip("* ").strip() for b in merged.splitlines() if b.strip() and "->" not in b]
    record("record", "every branch merged into main", REVIEW if loose else PASS,
           f"{len(loose)} branch(es) carry commits main does not have." if loose else "",
           "Merge finished work. Ask Everett about anything that is not finished.", loose)


# ── Station 6: both halves, live ─────────────────────────────────────────────

def http(method, url, body=None, headers=None, timeout=10):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "User-Agent": "Christman-Preflight", **({"Content-Type": "application/json"} if data else {}), **(headers or {})})
    start = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return res.status, res.read(4_000_000).decode("utf-8", "replace"), dict(res.headers), (time.perf_counter() - start) * 1000
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode("utf-8", "replace"), dict(exc.headers), (time.perf_counter() - start) * 1000
    except (urllib.error.URLError, OSError, TimeoutError) as exc:
        return 0, str(exc), {}, (time.perf_counter() - start) * 1000


def answering(port):
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) == 0


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def lan_address():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("10.255.255.255", 1))
            ip = s.getsockname()[0]
            return None if ip.startswith("127.") else ip
        except OSError:
            return None


def stop(proc):
    if proc.poll() is not None:
        return
    try:
        os.killpg(proc.pid, signal.SIGTERM)
    except (OSError, AttributeError):
        proc.terminate()
    try:
        proc.wait(timeout=15)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except (OSError, AttributeError):
            proc.kill()


def live_local():
    seated = answering(LOCAL_PORT)
    tmp = tempfile.mkdtemp(prefix="honesty-live-")
    proc, port = None, LOCAL_PORT
    if seated:
        record("live", "Honesty Local already running on 127.0.0.1:8787", PASS,
               detail=["Probing the running watcher with read-only requests."])
    else:
        port = free_port()
        log = open(Path(tmp) / "local.log", "w")
        proc = subprocess.Popen([sys.executable, "honesty.py", "--no-browser"], cwd=LOCAL_DIR, stdout=log,
                                stderr=subprocess.STDOUT, start_new_session=True,
                                env={**os.environ, "HONESTY_DATA_DIR": tmp, "HONESTY_LOCAL_PORT": str(port),
                                     "HONESTY_NO_BROWSER": "1"})
        start = time.perf_counter()
        while time.perf_counter() - start < 30 and proc.poll() is None and not answering(port):
            time.sleep(0.25)
        if not answering(port):
            stop(proc)
            log.close()
            tail = (Path(tmp) / "local.log").read_text(errors="replace").strip().splitlines()[-10:]
            record("live", "Honesty Local starts", FAIL, "It did not answer within 30 seconds.",
                   "Run python3 honesty-local/honesty.py and read what it says.", tail,
                   (time.perf_counter() - start) * 1000)
            shutil.rmtree(tmp, ignore_errors=True)
            return
        record("live", f"Honesty Local starts (temporary, port {port}, ledger in a temp folder)", PASS,
               ms=(time.perf_counter() - start) * 1000)
    base = f"http://127.0.0.1:{port}"
    try:
        checks = [
            ("GET", "/", None, lambda c, b: c == 200 and "Honesty Local" in b),
            ("GET", "/conductor", None, lambda c, b: c == 200 and "Conductor rail" in b),
            ("GET", "/api/status", None, lambda c, b: c == 200 and all(k in json.loads(b) for k in ("armed", "machine", "running", "models", "ledger"))),
            ("GET", "/api/models", None, lambda c, b: c == 200 and isinstance(json.loads(b).get("models"), list)),
            ("GET", "/api/conductor", None, lambda c, b: c == 200 and json.loads(b).get("source") == "honesty-local"),
            ("GET", "/api/report.txt", None, lambda c, b: c == 200 and b.startswith("HONESTY LOCAL")),
            ("GET", "/api/tabs", None, lambda c, b: c == 200 and json.loads(b).get("ok") is True),
        ]
        if proc:
            checks += [
                ("POST", "/api/scan", {}, lambda c, b: c == 200 and json.loads(b).get("last_scan")),
                ("POST", "/api/tabs", {"source": "christman-preflight", "tabs": [], "matched": [], "totalTabs": 0},
                 lambda c, b: c == 200 and json.loads(b).get("ok") is True),
                ("POST", "/api/bench", None, lambda c, b: c == 400 and "No recording" in b),
                ("POST", "/api/conductor/ingest", {"name": "Christman Preflight", "summary": "Preflight ruling."},
                 lambda c, b: c == 200 and json.loads(b).get("ok") is True),
            ]
        for method, path, body, good in checks:
            code, text, _, ms = http(method, base + path, body)
            try:
                ok = bool(good(code, text))
            except (ValueError, AttributeError, TypeError):
                ok = False
            record("live", f"{method} {path} → {code or 'no answer'}", PASS if ok else FAIL,
                   "" if ok else f"Unexpected answer: {text[:140]}", "Read honesty.py's handler for this path.", ms=ms)
        for path in sorted(called_routes()):
            if path in served_routes()["GET"] | served_routes()["POST"]:
                continue
            code, text, _, ms = http("POST", base + path, {} if proc else None) if proc else http("GET", base + path)
            record("live", f"desk calls {path} → {code or 'no answer'} on the live watcher", FAIL,
                   "Confirmed live: Honesty Local does not answer the path the desk calls.",
                   "See station 3.", ms=ms)
        code, _, hdrs, ms = http("OPTIONS", base + "/api/status", headers={"Origin": f"http://127.0.0.1:{DESK_PORT}"})
        allow = hdrs.get("Access-Control-Allow-Origin")
        record("live", "CORS lets the desk on 8788 in", PASS if allow == f"http://127.0.0.1:{DESK_PORT}" else FAIL,
               f"Allow-Origin came back {allow!r}.", "Check _allowed_origin in honesty.py.", ms=ms)
        if proc:
            code, _, _, ms = http("POST", base + "/api/scan", {}, headers={"Origin": "https://not-this-house.example"})
            record("live", f"a stranger's page is refused → {code}", PASS if code == 403 else FAIL,
                   "A cross-origin POST from an outside site was not refused.",
                   "Check do_POST's origin gate in honesty.py.", ms=ms)
        lan = lan_address()
        if lan:
            with socket.socket() as s:
                s.settimeout(1)
                reach = s.connect_ex((lan, port)) == 0
            record("live", f"not reachable from the network ({lan}:{port})", FAIL if reach else PASS,
                   "Honesty Local answered on the network address. It must be loopback only.",
                   "Unset HONESTY_LOCAL_HOST. Loopback only.")
        if proc:
            outbox = Path(tmp) / "conductor-outbox.json"
            record("live", "conductor-outbox.json written after a scan", PASS if outbox.is_file() else FAIL,
                   "No outbox after a scan.", "Check write_outbox in honesty.py.")
    finally:
        if proc:
            stop(proc)
            record("live", "temporary Honesty Local stopped", PASS if proc.poll() is not None else FAIL,
                   "It is still running.", f"kill {proc.pid}")
        shutil.rmtree(tmp, ignore_errors=True)


def live_desk():
    seated = answering(DESK_PORT)
    proc, log_path = None, None
    if seated:
        record("live", "the desk already running on 127.0.0.1:8788", PASS)
    else:
        log_path = Path(tempfile.mkdtemp(prefix="honesty-desk-")) / "desk.log"
        log = open(log_path, "w")
        working("starting the desk · npm run dev")
        proc = subprocess.Popen(["npm", "run", "dev"], cwd=ROOT, stdout=log, stderr=subprocess.STDOUT,
                                stdin=subprocess.DEVNULL, start_new_session=True)
        start = time.perf_counter()
        while time.perf_counter() - start < 150 and proc.poll() is None:
            code, _, _, _ = http("GET", f"http://127.0.0.1:{DESK_PORT}/", timeout=5)
            if code:
                break
            time.sleep(1)
        if not answering(DESK_PORT):
            stop(proc)
            log.close()
            tail = log_path.read_text(errors="replace").strip().splitlines()[-12:]
            record("live", "the desk starts on 8788", FAIL, "It did not answer within 150 seconds.",
                   "Run npm run dev and read the first error.", tail, (time.perf_counter() - start) * 1000)
            return
        record("live", "the desk starts on 8788 (temporary)", PASS, ms=(time.perf_counter() - start) * 1000)
    try:
        for route in DESK_ROUTES:
            code, body, _, ms = http("GET", f"http://127.0.0.1:{DESK_PORT}{route}", timeout=120)
            ok = code == 200 and "Honesty Above All Else" in body
            record("live", f"desk {route} → {code or 'no answer'}", PASS if ok else FAIL,
                   "" if ok else f"The page did not render: {body[:140]}",
                   "Open the page in the browser and read the console.", ms=ms)
        lan = lan_address()
        if lan:
            with socket.socket() as s:
                s.settimeout(1)
                reach = s.connect_ex((lan, DESK_PORT)) == 0
            record("live", f"desk not reachable from the network ({lan}:{DESK_PORT})", FAIL if reach else PASS,
                   "The desk answered on the network address. It must be loopback only.",
                   "vite.config.ts server.host is 127.0.0.1.")
    finally:
        if proc:
            stop(proc)
            record("live", "temporary desk stopped", PASS if proc.poll() is not None else FAIL,
                   "It is still running.", f"kill {proc.pid}")


def station_live():
    station("6 · LIVE", "Both halves started and asked, the way the desk and extension ask.")
    if ARGS.quick:
        record("live", "live run", SKIP, "Skipped with --quick.")
        return
    live_local()
    live_desk()


# ── The report ───────────────────────────────────────────────────────────────

STATIONS = [("local", "Honesty Local"), ("desk", "The desk"), ("wires", "The wires"),
            ("law", "The law"), ("record", "The record"), ("live", "Live")]


def tally(rows):
    return {s: sum(1 for r in rows if r.status == s) for s in (PASS, FAIL, REVIEW, SKIP)}


def verdict(t):
    if t[FAIL] == 0 and t[REVIEW] == 0:
        return "🟢  ALL SYSTEMS GO — Honesty is ready to watch.", C.SAGE
    if t[FAIL] == 0:
        return f"🟢  GO — {t[REVIEW]} item(s) to read, nothing failing.", C.SAGE
    return f"🔴  NOT READY — {t[FAIL]} failure(s). Every one carries its FIX.", C.RED


def mission_report(elapsed, head):
    t = tally(RESULTS)
    total = len(RESULTS)
    line = "═" * 72
    print()
    print(paint(f"  ╔{line}╗", C.FLAME))
    print(paint("  ║  MISSION REPORT · HONESTY" + " " * 46 + "║", C.CREAM, C.BOLD))
    print(paint(f"  ╠{line}╣", C.FLAME))

    def row(label, value, col=C.CREAM):
        text = f"  {label:<18}{value}"
        print(paint("  ║", C.FLAME) + paint(text, col) + " " * max(0, 72 - len(text)) + paint("║", C.FLAME))

    row("TARGET", str(ROOT)[:52], C.DIM)
    row("COMMIT", head[:12] or "?", C.DIM)
    row("CHECKS", str(total))
    row("PASSED", f"{t[PASS]}  ({round(t[PASS] / total * 100) if total else 0}%)", C.SAGE)
    row("FAILED", str(t[FAIL]), C.RED if t[FAIL] else C.SAGE)
    row("TO READ", str(t[REVIEW]), C.BRASS if t[REVIEW] else C.SAGE)
    row("SKIPPED", str(t[SKIP]), C.DIM)
    row("ELAPSED", f"{elapsed:.1f}s", C.DIM)
    print(paint(f"  ╠{line}╣", C.FLAME))
    for key, title in STATIONS:
        rows = [r for r in RESULTS if r.station == key]
        if not rows:
            continue
        st = tally(rows)
        bar_w = 24
        filled = round(bar_w * st[PASS] / len(rows))
        bar = paint("█" * filled, C.FLAME) + paint("░" * (bar_w - filled), C.DIM)
        label = f"  {title:<16}"
        count = f"  {st[PASS]:>3}/{len(rows):<3}  "
        flag_plain = f"{st[FAIL]} failing" if st[FAIL] else "clean"
        flag = paint(flag_plain, C.RED if st[FAIL] else C.SAGE)
        pad = max(0, 72 - len(label) - bar_w - len(count) - len(flag_plain))
        print(paint("  ║", C.FLAME) + paint(label, C.CREAM) + bar + count + flag + " " * pad + paint("║", C.FLAME))
    print(paint(f"  ╠{line}╣", C.FLAME))
    text, col = verdict(t)
    print(paint("  ║  ", C.FLAME) + paint(f"STATUS  {text}", col, C.BOLD))
    print(paint(f"  ╚{line}╝", C.FLAME))
    print()
    print(paint('  "How can we help you love yourself more?"', C.FLAME, C.BOLD))
    print(paint("  © 2026 Everett Nathaniel Christman & The Christman AI Project · Honesty above all else.", C.DIM))
    print()


def html_report(elapsed, head, path):
    t = tally(RESULTS)
    verdict_text = verdict(t)[0]
    esc = html.escape
    blocks = []
    for key, title in STATIONS:
        rows = [r for r in RESULTS if r.station == key]
        if not rows:
            continue
        st = tally(rows)
        items = []
        for r in rows:
            extra = ""
            if r.what and r.status != PASS:
                extra += f'<p class="what">{esc(r.what)}</p>'
            if r.fix and r.status in (FAIL, REVIEW):
                extra += f'<p class="fix">FIX · {esc(r.fix)}</p>'
            if r.detail and r.status != PASS:
                extra += "<pre>" + esc("\n".join(r.detail[:40])) + "</pre>"
            items.append(f'<li class="{r.status.lower()}"><span class="pill">{r.status}</span>'
                         f'<span class="name">{esc(r.name)}</span><span class="ms">{f"{r.ms:.0f} ms" if r.ms else ""}</span>{extra}</li>')
        pct = round(st[PASS] / len(rows) * 100)
        blocks.append(f'<section><header><h2>{esc(title)}</h2><div class="meter"><i style="width:{pct}%"></i></div>'
                      f'<span class="count">{st[PASS]}/{len(rows)} · {st[FAIL]} failing</span></header><ul>{"".join(items)}</ul></section>')
    page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>Christman Preflight · HONESTY</title>
<style>
:root{{--wood:#0e0b08;--panel:#17120d;--line:rgba(220,174,106,.22);--cream:#efece4;--flame:#5fd3e0;--brass:#dcae6a;--rose:#e08c82;--red:#f0736a;--sage:#8ac996;--mute:#9c958a}}
*{{box-sizing:border-box}}body{{margin:0;background:radial-gradient(ellipse at top,#1d1610,var(--wood) 60%);color:var(--cream);font:15px/1.5 ui-sans-serif,system-ui,sans-serif}}
.w{{max-width:1040px;margin:0 auto;padding:40px 24px 80px}}.flame{{height:5px;background:linear-gradient(90deg,var(--flame),var(--brass))}}
.kicker{{font:12px ui-monospace,Menlo,monospace;letter-spacing:.28em;text-transform:uppercase;color:var(--brass)}}
h1{{font:300 46px/1.05 Georgia,serif;margin:10px 0 6px}}h1 b{{color:var(--flame);font-weight:400}}.sub{{color:var(--mute)}}
.verdict{{margin:28px 0;padding:22px 26px;border:1px solid var(--line);border-left:4px solid {('var(--sage)' if t[FAIL] == 0 else 'var(--red)')};background:var(--panel);font:400 24px Georgia,serif}}
.tiles{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:28px}}.tile{{background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--flame);padding:14px 16px}}
.tile b{{display:block;font:300 34px Georgia,serif}}.tile span{{font:11px ui-monospace,monospace;letter-spacing:.16em;color:var(--mute);text-transform:uppercase}}
section{{background:var(--panel);border:1px solid var(--line);margin:18px 0}}section header{{display:flex;gap:16px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line)}}
h2{{font:400 20px Georgia,serif;margin:0;min-width:150px}}.meter{{flex:1;height:6px;background:#2a2219}}.meter i{{display:block;height:100%;background:linear-gradient(90deg,var(--flame),var(--sage))}}
.count{{font:12px ui-monospace,monospace;color:var(--mute)}}ul{{list-style:none;margin:0;padding:0}}li{{padding:10px 18px;border-top:1px solid rgba(255,255,255,.04)}}
.pill{{display:inline-block;min-width:66px;font:11px ui-monospace,monospace;letter-spacing:.12em;margin-right:12px}}.pass .pill{{color:var(--sage)}}.fail .pill{{color:var(--red)}}.review .pill{{color:var(--brass)}}.skip .pill{{color:var(--mute)}}
.ms{{float:right;font:12px ui-monospace,monospace;color:var(--mute)}}.what{{margin:6px 0 0 78px;color:var(--rose)}}.review .what{{color:var(--brass)}}.fix{{margin:4px 0 0 78px;color:var(--flame)}}
pre{{margin:8px 0 0 78px;padding:10px 12px;background:#0b0806;border:1px solid var(--line);color:var(--mute);font:12px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap}}
footer{{margin-top:40px;color:var(--mute);font-size:13px}}footer q{{color:var(--flame);font-family:Georgia,serif;font-size:17px}}
</style></head><body><div class="flame"></div><div class="w">
<p class="kicker">Christman Preflight · {esc(datetime.now().strftime('%A %d %B %Y · %H:%M'))}</p>
<h1>Honesty <b>above all else.</b></h1><p class="sub">{esc(str(ROOT))} · commit {esc(head[:12])} · {elapsed:.1f}s</p>
<div class="verdict">{esc(verdict_text)}</div>
<div class="tiles"><div class="tile"><span>Checks</span><b>{len(RESULTS)}</b></div><div class="tile"><span>Passed</span><b style="color:var(--sage)">{t[PASS]}</b></div>
<div class="tile"><span>Failed</span><b style="color:{('var(--red)' if t[FAIL] else 'var(--sage)')}">{t[FAIL]}</b></div><div class="tile"><span>To read</span><b style="color:var(--brass)">{t[REVIEW]}</b></div>
<div class="tile"><span>Skipped</span><b style="color:var(--mute)">{t[SKIP]}</b></div></div>
{"".join(blocks)}
<footer><q>How can we help you love yourself more?</q><br/>© 2026 Everett Nathaniel Christman &amp; The Christman AI Project · Apache 2.0</footer>
</div></body></html>"""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(page, encoding="utf-8")


def main():
    global ARGS
    parser = argparse.ArgumentParser(description="Christman Preflight — HONESTY")
    parser.add_argument("--quick", action="store_true", help="skip the production build and the live run")
    parser.add_argument("--verbose", action="store_true")
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--no-fetch", action="store_true", help="do not ask GitHub where main stands")
    parser.add_argument("--no-color", action="store_true")
    ARGS = parser.parse_args()
    if ARGS.no_color or ARGS.json or not sys.stdout.isatty():
        C.off()
    os.chdir(ROOT)
    started = time.perf_counter()
    if not ARGS.json:
        print(paint(BANNER, C.FLAME, C.BOLD))
        print(paint(SUB, C.CREAM, C.BOLD))
        print(paint(TAG, C.DIM))
        print(paint('      "How can we help you love yourself more?"', C.BRASS))
        print()
        print(paint(f"  TARGET  {ROOT}", C.DIM))
    for fn in (station_local, station_desk, station_wires, station_law, station_record, station_live):
        try:
            fn()
        except Exception as exc:  # a preflight that dies quietly is the lie it exists to catch
            record(fn.__name__.replace("station_", ""), f"{fn.__name__} crashed", FAIL,
                   f"{type(exc).__name__}: {exc}", "This is a preflight defect. Fix christman_preflight.py.")
    elapsed = time.perf_counter() - started
    _, head, _, _ = run(["git", "rev-parse", "HEAD"])
    head = head.strip()
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    out = ROOT / ".local" / "preflight"
    html_report(elapsed, head, out / f"honesty-preflight-{stamp}.html")
    html_report(elapsed, head, out / "latest.html")
    payload = {"project": "HONESTY", "commit": head, "elapsed_s": round(elapsed, 1), **{k.lower(): v for k, v in tally(RESULTS).items()},
               "results": [r.__dict__ for r in RESULTS]}
    (out / "latest.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    if ARGS.json:
        print(json.dumps(payload, indent=2))
    else:
        mission_report(elapsed, head)
        print(paint(f"  Report: {rel(out / 'latest.html')}", C.DIM))
        print()
    return 0 if tally(RESULTS)[FAIL] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())

# ==============================================================================
# © 2026 Everett Nathaniel Christman & The Christman AI Project
# Cardinal Rule 1: It has to actually work.
# Cardinal Rule 6: Fail loud.
# Cardinal Rule 13: Every failure tells you exactly what to do next.
# ==============================================================================
