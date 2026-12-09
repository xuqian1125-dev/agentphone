"""第三步（render.py 会自动调用）：人声 + 合成配乐 + 界面音效 → out/final_audio.m4a。

配乐和音效全部用 numpy 现场合成（无版权素材）：柔和的和弦铺底 + 稀疏的拨弦琶音 + 简易混响；
人声出现时配乐自动压低（侧链闪避）。音效时间点来自页面（out/sfx.json），与画面同源。
"""
import json, os, subprocess, wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FF = "/home/work/.cache/audiotools/ffmpeg-7.0.2-amd64-static/ffmpeg"
SR = 48000
db = lambda x: 10 ** (x / 20)


def read_wav(p):
    with wave.open(p) as w:
        sr, n = w.getframerate(), w.getnframes()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if sr != SR:  # 线性插值重采样
        t = np.arange(int(len(a) * SR / sr)) * sr / SR
        a = np.interp(t, np.arange(len(a)), a).astype(np.float32)
    return a


def fft_convolve(x, h):
    n = len(x) + len(h) - 1
    N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:n]


def reverb(x, secs=2.2, seed=1):
    rng = np.random.default_rng(seed)
    n = int(secs * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 6.9 / secs)
    # 简单低通（滑动平均）让尾音更柔
    k = 24
    ir = np.convolve(ir, np.ones(k) / k, mode="same")
    ir /= np.sqrt(np.sum(ir ** 2))
    out = np.zeros(len(x) + n - 1, dtype=np.float64)
    B = SR * 20
    for i in range(0, len(x), B):  # 分块重叠相加
        seg = fft_convolve(x[i:i + B], ir)
        out[i:i + len(seg)] += seg
    return out[:len(x)]


def note(f, dur, kind="pad"):
    t = np.arange(int(dur * SR)) / SR
    if kind == "pad":
        s = sum(a * (np.sin(2 * np.pi * f * h * (1 + d) * t + p)) for h, a in ((1, 1), (2, .22), (3, .06)) for d, p in ((-.0016, 0), (.0016, 1.3)))
        return s / 2.6
    if kind == "pluck":
        env = np.exp(-t * 5.5) * np.minimum(1, t / 0.004)
        return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * env
    raise ValueError(kind)


def music(total):
    n = int(total * SR)
    out = np.zeros(n + SR * 12, dtype=np.float64)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)  # MIDI → Hz
    chords = [  # Dmaj9 → Bm9 → Gmaj9 → Asus(add9)
        [50, 57, 61, 64, 66], [47, 54, 57, 61, 62], [43, 50, 54, 57, 59], [45, 52, 59, 61, 64],
    ]
    roots = [38, 35, 31, 33]
    L, X = 8.0, 2.5  # 每个和弦 8 秒，交叉淡化 2.5 秒
    i = 0
    t0 = 0.0
    rng = np.random.default_rng(7)
    while t0 < total + 2:
        ch, rt = chords[i % 4], roots[i % 4]
        d = L + X
        m = int(d * SR)
        env = np.ones(m)
        a = int(X * SR)
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
        env[-a:] = np.cos(np.linspace(0, np.pi / 2, a)) ** 2
        seg = sum(note(hz(k), d) for k in ch) * 0.16 + note(hz(rt), d) * 0.22
        s0 = int(t0 * SR)
        out[s0:s0 + m] += seg[:m] * env
        # 稀疏拨弦：每 0.6 秒一个和弦内音，高八度
        for k in range(int(L / 0.6)):
            if rng.random() < 0.55:
                f = hz(ch[rng.integers(0, len(ch))] + 12)
                p = note(f, 1.6, "pluck") * (0.05 + 0.03 * rng.random())
                ps = s0 + int((X / 2 + k * 0.6) * SR)
                out[ps:ps + len(p)] += p
        t0 += L
        i += 1
    out = out[:n]
    wet = reverb(out)
    mix = 0.7 * out + 0.55 * wet
    # 开头淡入、结尾淡出
    fi, fo = int(2.0 * SR), int(4.0 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo) ** 1.5
    return mix / (np.max(np.abs(mix)) + 1e-9)


def sfx(kind):
    t = lambda d: np.arange(int(d * SR)) / SR
    def tone(f, d, dec, h3=0.0):
        x = t(d)
        return (np.sin(2 * np.pi * f * x) + h3 * np.sin(6 * np.pi * f * x)) * np.exp(-x * dec) * np.minimum(1, x / 0.003)
    def place(parts, length):
        o = np.zeros(int(length * SR))
        for st, s in parts:
            i = int(st * SR)
            o[i:i + len(s)] += s[:len(o) - i]
        return o
    if kind == "ring":
        parts = []
        for r in range(2):
            for j in range(4):
                parts.append((r * 0.9 + j * 0.13, tone(1318.5 if j % 2 == 0 else 1661.2, 0.35, 14) * 0.5))
        return place(parts, 2.2) * db(-17)
    if kind == "ding":
        return place([(0, tone(1568, 1.4, 4.5) * .7), (0, tone(2349.3, 1.0, 6) * .35)], 1.5) * db(-18)
    if kind == "success":
        return place([(0, tone(1046.5, .8, 7)), (.08, tone(1318.5, .8, 7)), (.16, tone(1568, 1.0, 5))], 1.3) * db(-22)
    if kind == "alert":
        parts = [(r * 0.42 + j * 0.17, tone(f, .3, 9, .25) * .6) for r in range(2) for j, f in enumerate((880, 698.5))]
        return place(parts, 1.4) * db(-17)
    if kind == "tap":
        rng = np.random.default_rng(3)
        x = t(0.05)
        return (rng.standard_normal(len(x)) * np.exp(-x * 400) * .3 + np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 90) * .5) * db(-24)
    raise ValueError(kind)


def main():
    tl = json.load(open(os.path.join(HERE, "out", "timeline.json")))
    total = tl["total"]
    n = int(total * SR)
    voice = read_wav(os.path.join(HERE, "out", "narration.wav"))[:n]
    voice = np.pad(voice, (0, n - len(voice))).astype(np.float64)

    # 侧链闪避：有人声时配乐 -27 dB，无人声时 -17 dB
    win = int(0.05 * SR)
    rms = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
    active = (rms > 0.01).astype(np.float64)
    hop = 480
    a = active[::hop]
    sm = np.zeros_like(a)
    for i in range(len(a)):  # 起音 0.08 秒、释放 0.6 秒
        prev = sm[i - 1] if i else 0
        k = 1 - np.exp(-hop / SR / (0.08 if a[i] > prev else 0.6))
        sm[i] = prev + (a[i] - prev) * k
    duck = np.interp(np.arange(n), np.arange(len(sm)) * hop, sm)
    mus = music(total) * (db(-17) + (db(-27) - db(-17)) * duck)

    fx = np.zeros(n + SR * 3)
    for e in json.load(open(os.path.join(HERE, "out", "sfx.json"))):
        s = sfx(e["type"])
        i = int(e["t"] * SR)
        fx[i:i + len(s)] += s
    fx = fx[:n]

    left = voice + mus + fx
    right = voice + mus * 0.96 + fx  # 轻微立体感
    st = np.stack([left, right], 1)
    st /= max(1.0, np.max(np.abs(st)) / 0.95)
    raw = os.path.join(HERE, "out", "mix_raw.wav")
    with wave.open(raw, "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    out = os.path.join(HERE, "out", "final_audio.m4a")
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR),
                    "-c:a", "aac", "-b:a", "192k", out], check=True)
    print("audio", out)


if __name__ == "__main__":
    main()
