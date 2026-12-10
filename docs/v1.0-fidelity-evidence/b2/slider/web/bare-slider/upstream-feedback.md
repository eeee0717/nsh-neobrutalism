# `nsh/base` horizontal Slider follows the surface direction when an ancestor overrides `direction`

**可登记为上游 Web 行为差异。** 普通 `nsh package --target web` 应用仅导入 `nsh` 与 `nsh/base`。当局部祖先方向与应用 surface 相反时，普通子元素跟随祖先改变排列，Slider 的 thumb 端点、左右键及轨道点击取值仍跟随整个 surface。两种相反方向都能复现。

## 复现

环境为 macOS、`nsh 0.9.0 (24aaed6)`、Chrome `158.0.8127.108`、800×350 CSS px、DPR 1。`App.tsx` 在一个应用中并列放置两棵静态子树，父 View 分别显式设 `style.direction` 为 `ltr`、`rtl`。每棵子树含方向参照用的 `First`/`Second` 和一个未受控 Slider，取值 0–100，初值 50，步长 5，无按键和指针回调。`nsh.json` 无 dependencies。

在含 `App.tsx`、`nsh.json` 和 `probe.py` 的目录运行，Python 环境需有 Playwright，机器装有 Chrome。

```sh
nsh package --target web --out clean-dist
python probe.py 'clean-dist/Base Slider Direction' measurements
```

脚本以本地临时端口提供刚打包的静态站，用 `en-US` 和 `ar-EG` 各开一个独立浏览器上下文，并核读 `.nsh-root` 的实际 `dir` 与计算方向。Home、End 和方向键发送给真实 `role=slider`，指针点击按轨道物理位置发出。取值读取 `aria-valuenow`，几何取 thumb 的 `getBoundingClientRect()` 中心 X。每个左右键结果的起始值均为 50。

## 实测

| 浏览器及 surface | Slider 祖先 | Home=0 中心 X | End=100 中心 X | ← / → 后的值 | 点击距左 25% / 75% 的值 |
|---|---|---:|---:|---|---|
| `en-US`，LTR | LTR | 32 | 768 | 45 / 55 | 25 / 75 |
| `en-US`，LTR | **RTL** | **32** | **768** | **45 / 55** | **25 / 75** |
| `ar-EG`，RTL | **LTR** | **768** | **32** | **55 / 45** | **75 / 25** |
| `ar-EG`，RTL | RTL | 768 | 32 | 55 / 45 | 75 / 25 |

两种 locale 下，LTR 父容器的 `First` / `Second` 左边坐标均为 32 / 73px，RTL 父容器均为 739 / 678px，证明设置的祖先方向确实生效。位于局部 RTL 区域的水平 Slider 应在右端取最小值，左键递增、右键递减。位于局部 LTR 区域时应反过来。实测只有祖先和 surface 方向相同时同时满足三项。原始读数与八张 Home/End 位图均在同目录。[measurements.json](measurements.json)

## 固定版本源码

- Slider `axis` 的公开说明规定 RTL 时最小值在右、左键递增，对应本机生成的 `.nsh/types/nsh/base.d.ts:5214`。原始定义见 [slider.rs:194–199](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L194-L199)。
- Slider 的 `mirrored` 只由“水平轴且 `layout_rtl()` 为真”决定。物理点击、拖动方向、thumb 的 `left` 及选区左右边界均读取这个标志。[slider.rs:438–455](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L438-L455) · [slider.rs:626](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L626) · [slider.rs:690–696](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L690-L696) · [slider.rs:792–797](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L792-L797)。
- 水平轴用 `bind_while_directed`，该绑定也读取 `layout_rtl()` 决定是否交换左右键。Home/End 始终设置数值最小/最大，差异在这两个值的绘制位置。[slider.rs:301–310](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L301-L310) · [slider.rs:646–650](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/slider.rs#L646-L650) · [keys.rs:62–71](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-base/src/keys.rs#L62-L71)。
- `layout_rtl()` 返回 surface 的环境值 `env.rtl`。核心从 surface 根节点或平台方向取值，Web 宿主可由 locale 决定该方向。本例两种语言分别实测为 LTR、RTL。[ambient.rs:447–458](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-core/src/element/ambient.rs#L447-L458) · [services.rs:52–60](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-core/src/core/services.rs#L52-L60) · [nsh.js:2903](https://github.com/longbridge/nsh/blob/24aaed6cad66d4456cbaae5145694dd9c1aafae0/crates/nsh-platform-web/web/nsh.js#L2903)。

建议上游让水平 Slider 的位置、填充、指针映射与按键共同使用控件节点的有效布局方向，并用表中四种组合做回归验证。本次运行验证 Web 的单 thumb、键盘与轨道点击；macOS 原生、双 thumb 和拖动方向仍需分别验收。
