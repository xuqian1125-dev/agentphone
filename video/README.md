# AgentPhone · AI 工作手机：产品原型介绍视频

成片：`out/AgentPhone_产品原型介绍.mp4`（1920×1080，30 fps，约 3 分 31 秒，中文配音 + 烧录字幕）
另有：`out/解说词.md`、`out/字幕.srt`（可直接上传到视频平台做外挂字幕）

## 怎么改、怎么重出

1. **改解说词**：编辑 `script.py`（每个场景的 `lines`；换声音改 `VOICE`，语速改 `RATE`）。
2. **改画面**：编辑 `index.html`（各场景的结构）、`style.css`（样式）、`app.js`（动画引擎和少量定制动画）。
   画面元素用 `data-in="2+0.4"` 这类属性对齐解说：意思是「本场景第 3 句（从 0 数）开始后 0.4 秒出现」，
   所以改了解说词，画面会自动跟着新的时间轴走。
3. 重新生成：

```bash
python3 build_audio.py                 # 合成配音、排时间轴（按句缓存，没改的句子不重新请求）
python3 render.py --stills 10,60,150   # 可选：先截几张静帧检查（out/stills/）
python3 render.py                      # 渲染全片（4 核约 10 分钟），自动混音并合成 MP4
```

预览：浏览器打开 `index.html?t=63.5` 定格到第 63.5 秒；`index.html?play` 带声音实时播放（需先跑过一次 render.py 生成音轨）。

## 依赖

Python 3：`edge-tts`、`numpy`、`playwright`（Chromium）；ffmpeg 路径写在 `build_audio.py` / `render.py` / `mix_audio.py` 顶部。
本机的 Chromium 需要 `LD_LIBRARY_PATH=~/.local/chrome-libs`（`render.py` 已自动设置）。

## 素材说明

- 画面中的公司（云帆金融）、人名、号码、证件和业务数据均为虚构的演示数据；证件明确标注「示例证件 SAMPLE」。
- 配音：微软 Edge 在线语音合成（zh-CN-XiaoxiaoNeural）。
- 背景音乐与界面音效由 `mix_audio.py` 用 numpy 现场合成，没有使用任何版权素材。
- 产品名 AgentPhone 为暂定名。

## 仓库里没有的文件

- `assets/fonts/NotoSansSC-Regular.otf`、`NotoSansSC-Bold.otf`：思源黑体（Noto Sans SC，SIL OFL），体积较大未入库，请从 [Google Fonts](https://fonts.google.com/noto/specimen/Noto+Sans+SC) 或 [notofonts](https://github.com/notofonts/noto-cjk) 下载后放到这里。`../prototype/tools/subset_fonts.py` 也从这里读取字体。
- `audio/`（配音缓存）和 `out/`（成片、字幕、混音）：运行 `build_audio.py` 和 `render.py` 会重新生成。
