# 其余十个 P0 复核

基线为第一批校准提交 `f91d020`。前后使用同一 Showcase、默认蓝色板、NSH `0.9.0 (24aaed6)` 和相同的窗口尺寸。Web 为 Chrome 158 打开实际发布包；macOS PNG 来自真实测试窗口，录像由 ScreenCaptureKit 采集。[原审计](../v1.0-fidelity-audit.md) · [第一批校准](../v1.0-calibration-evidence/README.md)

Carousel 基线在两个目标有不同表现。Web 保留第 4 页读数却画出第 1 张，macOS 则连读数也回到第 1 页。修复后两端的读数、选中点及画面都停在第 4 张。[Carousel 双端并排对照](carousel-rtl-comparison.webp) · [短窗浮层前后对照](short-window-comparison.webp)

| 组件 | 复现方式与修复效果 | Web 前 / 后 | macOS 前 / 后 |
|---|---|---|---|
| DataTable | 按屏幕坐标点第一行，复选框从始终为 `false` 变为 `true`，表头进入 `mixed`。依次点第二行、全选、清空均正确。两页各勾一行后返回第一页，原勾选仍在，摘要为 `2 selected`。修复了控制器 props 把 getter 展开成初始值的问题。 | [前](before/web/data-table-single.png) / [后](after/web/data-table-single.png) | [前](before/macos/data-table-selected.png) / [后](after/macos/data-table-selected.png) |
| Progress | 显式 `ProgressTrack` 下方额外出现的自动轨道已消除；标签组合不提供轨道时仍生成默认轨道。点 `+15%` 更新到 81%，Web 上该组的轨道纵坐标从两处变为一处。 | [前](before/web/progress-increment.png) / [后](after/web/progress-increment.png) | [前](before/macos/progress-increment.png) / [后](after/macos/progress-increment.png) |
| Carousel | 到第 4 张后切 RTL，Web 的中心命中从错误的第 1 张恢复为第 4 张；点 Previous，读数与可见卡同时变为 3。间距放入每张卡的分配宽度，双卡第二张的右缘从超出 10px 变为留出 6px。方向切换保留同一个 demo 实例。 | [前](before/web/carousel-rtl-four.png) / [后](after/web/carousel-rtl-four.png) · [双卡](after/web/carousel-pair.png) | [前](before/macos/carousel-rtl-four.png) / [后](after/macos/carousel-rtl-four.png) |
| Drawer | 850×450、中档。Web 的 Submit 原占 y=469–505，现为 y=390–426；无需升到大档即可直接提交。操作区使用原生固定 footer，目标值控件所在正文可独立滚动。 | [前](before/web/drawer-open.png) / [后](after/web/drawer-open.png) | [前](before/macos/drawer-open.png) / [后](after/macos/drawer-open.png) |
| Sheet | 同一短窗中档。正文末行原先滚动后仍侵入 footer；修复后其下缘为 y=353.5，footer 从 368 开始，Done 可以关闭。macOS 滚动后末行的裁切标志为 `false`。 | [前](before/web/sheet-scroll.png) / [后](after/web/sheet-scroll.png) | [前](before/macos/sheet-scroll.png) / [后](after/macos/sheet-scroll.png) |
| Calendar | 在 620、768、850、1200px 窗口逐个比较有布局的日期与其所属月份边界。越界数分别从 **48、24、12、0** 降至 **0、0、0、0**。前三档纵排，宽窗并排，620px 下实际选中了 7 月 15 日。原生日期选择、范围和键盘模型继续共用。 | [前](before/web/calendar-narrow.png) / [后](after/web/calendar-narrow.png) | [前](before/macos/calendar-narrow.png) / [后](after/macos/calendar-narrow.png) |
| Tabs | 600px 桌面窗。第三个禁用标签的右缘从 x=642 变为 x=456；列表按可用宽度换行，`Billing (Disabled)` 完整可见。 | [前](before/web/tabs-narrow.png) / [后](after/web/tabs-narrow.png) | [前](before/macos/tabs-narrow.png) / [后](after/macos/tabs-narrow.png) |
| ImageCard | 520px 桌面窗。图片卡改为默认 250px 并受父宽度约束；在 216px 画布内，右缘从 x=536 收回至 x=496，右侧硬影可见。 | [前](before/web/image-card-narrow.png) / [后](after/web/image-card-narrow.png) | [前](before/macos/image-card-narrow.png) / [后](after/macos/image-card-narrow.png) |
| Kbd | 520px 桌面窗。`Save & Format` 的说明和键组可分行；末尾 S 的右缘从 x=571 收回至 x=462，完整快捷键可读。 | [前](before/web/kbd-narrow.png) / [后](after/web/kbd-narrow.png) | [前](before/macos/kbd-narrow.png) / [后](after/macos/kbd-narrow.png) |
| Skeleton | 600px 桌面窗。示例线条受可用宽度约束，长条右缘从 x=626 收回至 x=470。原有脉冲继续运行。 | [前](before/web/skeleton-narrow.png) / [后](after/web/skeleton-narrow.png) | [前](before/macos/skeleton-narrow.png) / [后](after/macos/skeleton-narrow.png) |

## 交互录像

| 操作 | Web 前 / 后 | macOS 前 / 后 |
|---|---|---|
| DataTable 选择 | [前](before/web/data-table.mp4) / [后](after/web/data-table.mp4) | [前](before/macos/data-table.mp4) / [后](after/macos/data-table.mp4) |
| Progress 更新 | [前](before/web/progress.mp4) / [后](after/web/progress.mp4) | [前](before/macos/progress.mp4) / [后](after/macos/progress.mp4) |
| Carousel 切方向及翻页 | [前](before/web/carousel.mp4) / [后](after/web/carousel.mp4) | [前](before/macos/carousel.mp4) / [后](after/macos/carousel.mp4) |
| Drawer 短窗中档 | [前](before/web/drawer.mp4) / [后](after/web/drawer.mp4) | [前](before/macos/drawer.mp4) / [后](after/macos/drawer.mp4) |
| Sheet 短窗中档 | [前](before/web/sheet.mp4) / [后](after/web/sheet.mp4) | [前](before/macos/sheet.mp4) / [后](after/macos/sheet.mp4) |

## 范围与后续

- `make check` 和 Web 打包通过。headless 与 macOS 完整套件分别通过 **143/143**；对最终的停靠高度处理另跑了 macOS 短窗集成、Drawer 和 Sheet 共 9 项，全部通过。[测试结果及源码指纹](verification.json) · [macOS 修复前读数](before/macos/observations.json) · [macOS 修复后读数](after/macos/observations.json)
- 当前结论对应表中的十个发布阻断场景。审计中各组件的次级视觉、排版及动效差异仍按原条目跟踪。[原审计](../v1.0-fidelity-audit.md)
- Calendar 保留 `nsh/base` 的共用导航标题。窄窗已有完整的上下两个月网格，逐月标题随各自网格移动仍需独立的月份标题插槽。Carousel 的 Web 强制滚动吸附仍会影响程序化翻页中间帧。[上游 #14、#25、#26](../upstream-nsh-issues.md)
- Sheet/Drawer 的正文区域依据**停稳的档位**分配空间。测试覆盖了中档和切换档位后的结果，拖拽过程中可见正文高度的逐帧开放属于上游 #27。headless 可验证滚动位移，原生裁切和屏幕坐标以真实窗口为准。[Sheet 测量](after/web/sheet.json) · [Drawer 测量](after/web/drawer.json)
