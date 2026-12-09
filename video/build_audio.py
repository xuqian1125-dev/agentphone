"""第一步：按 script.py 合成解说语音（微软 Edge 语音，按句缓存），排出时间轴。

    python3 build_audio.py
输出：
    timeline.js / out/timeline.json  场景与每句解说的起止时间（index.html 读取）
    out/narration.wav                 只有人声的音轨（24 kHz 单声道）
    out/字幕.srt  out/解说词.md
"""
import asyncio, hashlib, json, os, subprocess, wave

import edge_tts
import numpy as np

import script as S

HERE = os.path.dirname(os.path.abspath(__file__))
FF = "/home/work/.cache/audiotools/ffmpeg-7.0.2-amd64-static/ffmpeg"
SR = 24000


async def _tts(text, path):
    await edge_tts.Communicate(text, S.VOICE, rate=S.RATE).save(path)


def synth(text):
    d = os.path.join(HERE, "audio")
    os.makedirs(d, exist_ok=True)
    key = hashlib.sha1(f"{S.VOICE}|{S.RATE}|{text}".encode()).hexdigest()[:16]
    mp3, wav = os.path.join(d, key + ".mp3"), os.path.join(d, key + ".wav")
    if not os.path.exists(mp3):
        for attempt in range(4):
            try:
                asyncio.run(_tts(text, mp3))
                break
            except Exception as e:  # 网络偶发失败，重试
                print("  tts retry", attempt, e)
    if not os.path.exists(wav):
        subprocess.run([FF, "-y", "-loglevel", "error", "-i", mp3, "-ar", str(SR), "-ac", "1", wav], check=True)
    with wave.open(wav) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    # 去掉首尾静音，时间轴更紧凑
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx):
        a = a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.08 * SR)]
    return a


def ts(t, comma=True):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", "," if comma else ".")


def main():
    scenes, track, t = [], [], 0.0
    for sc in S.SCENES:
        start = t
        t += sc["lead"]
        lines = []
        for i, ln in enumerate(sc["lines"]):
            show, say = (ln, ln) if isinstance(ln, str) else ln
            a = synth(say)
            dur = len(a) / SR
            lines.append(dict(text=show, start=round(t, 3), dur=round(dur, 3)))
            track.append((t, a))
            t += dur + (S.GAP if i < len(sc["lines"]) - 1 else 0)
        t += sc["tail"]
        scenes.append(dict(id=sc["id"], start=round(start, 3), dur=round(t - start, 3), lines=lines))
        print(f"{sc['id']:8s} {start:6.1f}s  +{t - start:5.1f}s")
    total = round(t, 3)
    tl = dict(fps=30, total=total, scenes=scenes)

    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    with open(os.path.join(HERE, "out", "timeline.json"), "w") as f:
        json.dump(tl, f, ensure_ascii=False, indent=1)
    with open(os.path.join(HERE, "timeline.js"), "w") as f:
        f.write("window.__TL = " + json.dumps(tl, ensure_ascii=False) + ";\n")

    buf = np.zeros(int((total + 1) * SR), dtype=np.float32)
    for st, a in track:
        i = int(st * SR)
        buf[i:i + len(a)] += a
    with wave.open(os.path.join(HERE, "out", "narration.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())

    srt, md, n = [], ["# AgentPhone · AI 工作手机 产品原型介绍 · 解说词", "",
                      f"配音：{S.VOICE}（{S.RATE}）；总时长约 {int(total // 60)} 分 {int(total % 60)} 秒", ""], 0
    for sc in scenes:
        md.append(f"## {sc['id']}（{ts(sc['start'], False)[3:8]}）")
        for ln in sc["lines"]:
            n += 1
            srt += [str(n), f"{ts(ln['start'])} --> {ts(ln['start'] + ln['dur'])}", ln["text"], ""]
            md.append(f"- {ln['text']}")
        md.append("")
    open(os.path.join(HERE, "out", "字幕.srt"), "w").write("\n".join(srt))
    open(os.path.join(HERE, "out", "解说词.md"), "w").write("\n".join(md))
    print(f"total {total:.1f}s")


if __name__ == "__main__":
    main()
