"""Times the two models behind Awaaz on ten invented reports, and checks what is left in the text.

Needs a Mac with an Apple chip, ffmpeg, the code from github.com/byanujpatel/Awaaz, and both models already downloaded.
Run it with the hub's own Python, in this folder:

  HUB=~/Awaaz/hub HF_HUB_OFFLINE=1 ~/Awaaz/hub/.venv/bin/python measure.py --save

The Mac's own voices read the reports, so no person was recorded. It calls the same two functions the hub calls for a voice post.
The phone, the Wi-Fi and the time you take to read the text are not part of the numbers.
"""
import hashlib, json, math, os, platform, re, subprocess, sys, tempfile, time
from importlib.metadata import version
from pathlib import Path

sys.dont_write_bytecode = True
here = Path(__file__).parent
sys.path.insert(0, os.path.expanduser(os.environ["HUB"]))
import mlx.core as mx  # noqa: E402
import server  # noqa: E402  (the hub's own code)

ROUNDS = 3
# Read by hand on 31 December 2026: here the text no longer says what the person said.
CHANGED = {"V-03": "It no longer says that someone fainted.", "V-04": "It asks people to write to an administrator nobody mentioned.", "V-06": "The cleaners became students, and the doctor became a teacher."}
data = json.loads((here / "reports.json").read_text())


def spoken(report, folder):
    """The report as an .m4a file, the format the phone sends, and its length in seconds."""
    aiff, m4a = f"{folder}/{report['id']}.aiff", f"{folder}/{report['id']}.m4a"
    subprocess.run(["say", "-v", report["voice"], "-o", aiff, report["says"]], check=True)
    subprocess.run(["afconvert", aiff, m4a, "-d", "aac", "-f", "m4af"], check=True)
    info = subprocess.run(["afinfo", m4a], capture_output=True, text=True, check=True).stdout
    return Path(m4a).read_bytes(), float(re.search(r"estimated duration: ([\d.]+)", info)[1])


def middle(values):
    s = sorted(values)
    return (s[(len(s) - 1) // 2] + s[len(s) // 2]) / 2


def p95(values):
    return sorted(values)[math.ceil(0.95 * len(values)) - 1]


def has(text, word):
    return re.search(rf"\b{re.escape(word)}\b", text, re.I) is not None


for model in (server.STT, server.LLM):
    server.on_mlx(model.get)
runs = []
with tempfile.TemporaryDirectory() as folder:
    voices = {r["id"]: spoken(r, folder) for r in data["reports"]}
    for turn in range(ROUNDS):
        for report in data["reports"]:
            audio, length = voices[report["id"]]
            t0 = time.perf_counter()
            heard = server._transcribe_bytes(audio, ".m4a")
            t1 = time.perf_counter()
            result = server._guard(heard)
            t2 = time.perf_counter()
            runs.append({"id": report["id"], "turn": turn + 1, "audio": length, "speech": t1 - t0, "names": t2 - t1, "total": t2 - t0,
                         "heard": heard, "text": result["text"], "via": result["guard"], "removed": result["removed"]})

first = {r["id"]: r for r in runs[: len(data["reports"])]}
steady = all(r["text"] == first[r["id"]]["text"] for r in runs)
left = {r["id"]: [d for d in r["details"] if has(first[r["id"]]["text"], d)] for r in data["reports"]}
lost = {r["id"]: [k for k in r["keep"] if not has(first[r["id"]]["text"], k)] for r in data["reports"]}
asked = sum(len(r["details"]) for r in data["reports"])
chip = subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True, text=True).stdout.strip()
memory = int(subprocess.run(["sysctl", "-n", "hw.memsize"], capture_output=True, text=True).stdout) / 2**30
numbers = {
    "computer": f"{chip}, {memory:.0f} GB, macOS {platform.mac_ver()[0]}",
    "models": [server.STT_MODEL, server.LLM_MODEL],
    "versions": {p: version(p) for p in ("mlx", "mlx-lm", "parakeet-mlx")},
    "reports": len(data["reports"]),
    "runs": len(runs),
    "audio_seconds": [round(min(r["audio"] for r in runs), 1), round(max(r["audio"] for r in runs), 1)],
    "load_seconds": {"speech": server.STT.load_seconds, "names": server.LLM.load_seconds},
    "peak_memory_gb": round(mx.get_peak_memory() / 1e9, 1),
    **{part: {"median": round(middle([r[part] for r in runs]), 2), "p95": round(p95([r[part] for r in runs]), 2)} for part in ("speech", "names", "total")},
    "details": {"in": asked, "left": sum(map(len, left.values()))},
    "same_text_every_time": steady,
    "meaning_changed": list(CHANGED),
    "via": sorted({r["via"] for r in runs}),
}
day = time.strftime("%Y-%m-%d")
lines = [
    "HOW FAST AWAAZ’S MAC TURNS A SPOKEN REPORT INTO A TEXT WITHOUT NAMES",
    "",
    f"Measured on {day}. {numbers['computer']}. Both models were loaded and the internet wasn’t used.",
    f"{len(data['reports'])} invented reports, {ROUNDS} times each, read by the Mac’s own voices, {numbers['audio_seconds'][0]} to {numbers['audio_seconds'][1]} seconds long. One report at a time.",
    f"Models: {numbers['models'][0]}, {numbers['models'][1]}. " + ", ".join(f"{k} {v}" for k, v in numbers["versions"].items()) + ".",
    "The phone, the Wi-Fi and the time you take to read the text aren’t in these numbers.",
    "",
    f"{'Seconds, ' + str(len(runs)) + ' runs':34}{'median':>8}{'p95':>8}",
    f"{'Speech to text (Parakeet)':34}{numbers['speech']['median']:>8}{numbers['speech']['p95']:>8}",
    f"{'Taking out details (Qwen, rules)':34}{numbers['names']['median']:>8}{numbers['names']['p95']:>8}",
    f"{'Both':34}{numbers['total']['median']:>8}{numbers['total']['p95']:>8}",
    "",
    f"Loading the models: {numbers['load_seconds']['speech']} and {numbers['load_seconds']['names']} seconds. Most memory used by both: {numbers['peak_memory_gb']} GB.",
    f"The {asked} details that identify someone: {numbers['details']['left']} still in the text.",
    f"Every report gave the same text each time: {'yes' if steady else 'no'}.",
    f"The meaning changed in {len(CHANGED)} of {len(data['reports'])} reports, read by hand: " + " ".join(f"{k}: {v}" for k, v in CHANGED.items()),
    "That’s why Awaaz shows the text before anything is posted.",
    "",
    "WHAT CAME OUT",
]
for r in data["reports"]:
    got = first[r["id"]]
    lines += ["", f"{r['id']}  Said    {r['says']}", f"      Heard   {got['heard']}", f"      Text    {got['text']}",
              f"      Removed {', '.join(got['removed']) or 'nothing'}" + (f"   STILL THERE: {', '.join(left[r['id']])}" if left[r["id"]] else "") + (f"   LOST: {', '.join(lost[r['id']])}" if lost[r["id"]] else "")]
sha = lambda name: hashlib.sha256((here / name).read_bytes()).hexdigest()[:12]
lines += ["", "HOW TO RUN IT", "See the first lines of measure.py. Other Macs give other times.",
          f"Versions (start of the SHA-256): reports.json {sha('reports.json')}, server.py {hashlib.sha256(Path(server.__file__).read_bytes()).hexdigest()[:12]}", ""]
print("\n".join(lines))
if "--save" in sys.argv:
    (here / "results.txt").write_text("\n".join(lines))
    (here / "results.json").write_text(json.dumps({"day": day, **numbers}, ensure_ascii=False, indent=1) + "\n")
