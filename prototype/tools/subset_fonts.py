"""把 Noto Sans SC 裁剪成只含原型用到的字（woff2），改了文案后重新运行一次：
    python3 tools/subset_fonts.py
字体源文件取自 ../video/assets/fonts（SIL Open Font License）。"""
import glob, os, subprocess, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "..", "video", "assets", "fonts")
chars = set(chr(c) for c in range(0x20, 0x7F))
chars |= set("，。、；：？！“”‘’（）《》【】「」『』…—·～￥％＋－×÷→←↑↓✓✗①②③④⑤")
for p in [os.path.join(HERE, "index.html")] + glob.glob(os.path.join(HERE, "js", "*.js")) + glob.glob(os.path.join(HERE, "css", "*.css")):
    chars |= set(open(p, encoding="utf-8").read())
text = "".join(sorted(c for c in chars if c.isprintable()))
tmp = os.path.join(HERE, "tools", ".chars.txt")
open(tmp, "w", encoding="utf-8").write(text)
for w, name in ((400, "Regular"), (700, "Bold")):
    out = os.path.join(HERE, "assets", "fonts", f"NotoSansSC-{w}.woff2")
    subprocess.run([sys.executable, "-m", "fontTools.subset", os.path.join(SRC, f"NotoSansSC-{name}.otf"),
                    f"--text-file={tmp}", "--flavor=woff2", "--layout-features=*", f"--output-file={out}"], check=True)
    print(out, os.path.getsize(out) // 1024, "KB")
os.remove(tmp)
print(len(text), "chars")
