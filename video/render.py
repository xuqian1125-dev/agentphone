"""第二步：用无头浏览器逐帧渲染 index.html，编码成视频，再混入配音、配乐和音效。

    python3 render.py --stills 5,60,120      # 只截几张静帧检查画面（out/stills/）
    python3 render.py                        # 全片：out/AgentPhone_产品原型介绍.mp4
    python3 render.py --from 50 --to 80      # 只渲染一段（调试用）
"""
import argparse, json, os, subprocess, sys, time
from multiprocessing import Process

HERE = os.path.dirname(os.path.abspath(__file__))
FF = "/home/work/.cache/audiotools/ffmpeg-7.0.2-amd64-static/ffmpeg"
URL = "file://" + os.path.join(HERE, "index.html")
os.environ.setdefault("LD_LIBRARY_PATH", os.path.expanduser("~/.local/chrome-libs"))
OUT_NAME = "AgentPhone_产品原型介绍"


def open_page(p):
    from playwright.sync_api import sync_playwright  # noqa
    b = p.chromium.launch(args=["--disable-gpu", "--font-render-hinting=none"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.evaluate("Promise.all([document.fonts.load('400 20px NS'), document.fonts.load('700 20px NS')]).then(() => document.fonts.ready)")
    if errs:
        print("PAGE:", *errs, sep="\n  ")
    return b, pg


def stills(times):
    from playwright.sync_api import sync_playwright
    d = os.path.join(HERE, "out", "stills")
    os.makedirs(d, exist_ok=True)
    with sync_playwright() as p:
        b, pg = open_page(p)
        for t in times:
            pg.evaluate("t => window.__render(t)", t)
            path = os.path.join(d, f"t{t:07.2f}.png")
            pg.screenshot(path=path)
            print(path)
        b.close()


def worker(k, f0, f1, fps, seg):
    from playwright.sync_api import sync_playwright
    enc = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", str(fps), seg], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b, pg = open_page(p)
        t0 = time.time()
        for f in range(f0, f1):
            pg.evaluate("t => window.__render(t)", f / fps)
            enc.stdin.write(pg.screenshot(type="jpeg", quality=93))
            if (f - f0) % 300 == 0:
                el = time.time() - t0
                print(f"  [w{k}] {f - f0}/{f1 - f0} frames  {el:.0f}s", flush=True)
        b.close()
    enc.stdin.close()
    enc.wait()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--from", dest="t_from", type=float, default=0)
    ap.add_argument("--to", dest="t_to", type=float)
    a = ap.parse_args()
    if a.stills:
        stills([float(x) for x in a.stills.split(",")])
        return
    tl = json.load(open(os.path.join(HERE, "out", "timeline.json")))
    fps, total = tl["fps"], tl["total"]
    t_to = a.t_to if a.t_to else total
    F0, F1 = int(round(a.t_from * fps)), int(round(t_to * fps))
    n = F1 - F0
    tmp = os.path.join(HERE, "out", "seg")
    os.makedirs(tmp, exist_ok=True)
    chunk = (n + a.workers - 1) // a.workers
    segs, procs = [], []
    t0 = time.time()
    for k in range(a.workers):
        f0, f1 = F0 + k * chunk, min(F1, F0 + (k + 1) * chunk)
        if f0 >= f1:
            break
        seg = os.path.join(tmp, f"seg{k}.mp4")
        segs.append(seg)
        pr = Process(target=worker, args=(k, f0, f1, fps, seg))
        pr.start()
        procs.append(pr)
    for pr in procs:
        pr.join()
        if pr.exitcode:
            sys.exit("worker failed")
    print(f"frames done in {time.time() - t0:.0f}s")
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
    video = os.path.join(tmp, "video.mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video], check=True)

    # 音效时间点由页面给出（与画面同源）
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b, pg = open_page(p)
        sfx = pg.evaluate("window.__sfx()")
        b.close()
    json.dump(sfx, open(os.path.join(HERE, "out", "sfx.json"), "w"), indent=1)
    subprocess.run([sys.executable, os.path.join(HERE, "mix_audio.py")], check=True)
    audio = os.path.join(HERE, "out", "final_audio.m4a")
    suffix = "" if (a.t_from == 0 and not a.t_to) else f"_{a.t_from:g}-{t_to:g}"
    out = os.path.join(HERE, "out", OUT_NAME + suffix + ".mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", video, "-ss", str(a.t_from), "-t", str(t_to - a.t_from), "-i", audio,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", out], check=True)
    print("OUT", out, f"{os.path.getsize(out) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
