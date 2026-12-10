# 第一批复核 · Command 和 Sidebar

2026-12-10。在同一台 Mac、同一蓝色板、同一 1200×850 桌面视口，对修复前的 `0bf2076436164be8c4358fba93f7e0f3bc4595a7` 和当前工作区分别运行 Showcase。上游代码固定在 `ekmas/neobrutalism-components@d9bc689`。macOS 使用 NSH 0.9.0 真实窗口，Web 使用 `nsh package --target web` 的发布包和 Chrome 158。八项校准均已取得前后证据。[原审计](../v1.0-fidelity-audit.md)

## 先看前后对照

每张图左列为修复前、右列为修复后，上排 Web、下排 macOS。两列使用相同区域裁切。原始 PNG 保存在相应平台目录中。

| 复核画面 | 双端对照 | 原版参照 |
|---|---|---|
| Command 输入聚焦、第二项高亮、末行可见范围 | [前后对照](command-focus-comparison.webp) | [官网聚焦与高亮](../v1.0-fidelity-evidence/b4/command/up-input-and-highlight.png) |
| Sidebar 展开、选中行与 Trigger | [前后对照](sidebar-expanded-comparison.webp) | [官网展开](../v1.0-fidelity-evidence/b6/sidebar/up-default.png) |
| Sidebar 收为图标栏 | [前后对照](sidebar-icon-comparison.webp) | [官网收起](../v1.0-fidelity-evidence/b6/sidebar/up-icon-collapsed.png) |

## 八项结果

| 项目 | 原版与修复结果 |
|---|---|
| Command · 搜索内框 | 原版输入使用 `outline-hidden`。修复前，输入栏聚焦后叠有白色 2px、黑色 4px 的 inset shadow。修复后，Web 上沿输入至命令根的采样均为 `box-shadow: none`；macOS 实图只保留输入下方分隔线。 |
| Command · 高亮双框 | 原版高亮行为主色底、单条 2px 黑边。修复后按 ↓，`Open Terminal` 的底色为 `rgb(82,148,255)`、边宽 2px、shadow 为 `none`；焦点留在输入框，仍可继续搜索。 |
| Command · 多余标题 | `Quick Actions` 来自默认 inline demo。已移除该 demo 注入的标题栏和快捷键说明 footer。自定义 `header`、`footer` API 仍由 fixture 测试覆盖。 |
| Command · 末行裁切 | 修复前 `Workspace Settings` 的 40px 行初始只露出 18px；修复后 36px 行在初始列表中完整可见。列表最高 300px。两端实按 PageDown、Enter，均执行了 `settings`。另在含自定义 footer 的 fixture 断言末行下缘在列表及 footer 边界内。 |
| Sidebar · 表面底色 | 原版侧栏面板使用 `bg-secondary-background`。同一蓝色板上，本地已从淡蓝 `rgb(220,235,254)` 改为白色 `rgb(255,255,255)`。桌面面板与移动 Sheet 使用同一表面 token。 |
| Sidebar · 选中行与 Trigger 的硬影 | 原版选中行以主色及单一 outline 标识，Trigger 使用 `noShadow`。修复后两者的实际 `box-shadow` 均为 `none`；Trigger 从 36×36 改为 28×28。截图中右侧的模式选择按钮是 demo 的普通 Button。 |
| Sidebar · 收起态裁切 | 普通图标栏从 256px 收到 48px，菜单按钮为居中的 32×32。标题、版本、菜单文字、计数、输入框、`Shortcut` 和 `Cmd+B` 在折叠终态不可见。示例头脚分别保留工作区与键盘图标，展开后内容复原。 |
| Sidebar · 桌面开合动画 | 用 `ViewRef.animateLayout` 在 200ms 内线性改变布局。`icon` 改宽度；`offcanvas` 保持面板宽度，沿停靠方向滑出并同步释放内容空间。Web 的 18 个左右侧、外观与折叠方式组合已实测。`none` 保持宽度，减少动效时直接到达端点，快速反向切换后面板可见且回到原位。 |

[Command 修复前测量](before/web/command.json) · [修复后测量](after/web/command.json) · [Sidebar 修复前测量](before/web/sidebar.json) · [修复后测量](after/web/sidebar.json) · [Web 各模式逐帧轨迹](after/web/sidebar-modes.json) · [上游三种折叠方式实测](../v1.0-fidelity-evidence/b6/sidebar/upstream-fixture/matrix.json)

另测了点击选中 `Inbox` 和 740px 窗口下的移动侧栏。选中后路由正确，Web 上 288×790px 的 Sheet 面板从淡蓝改为白色。[选中态前后值](before/web/sidebar-selected-mobile.json) · [修复后值](after/web/sidebar-selected-mobile.json) · [移动端修复前](before/web/sidebar-mobile.png) · [移动端修复后](after/web/sidebar-mobile.png)

菜单可用 `SidebarMenuButton.icon` 指定收起后保留的图形；原有“前导图标＋标签”写法在 fixture 中继续验证。头部、底部可用 `collapsedContent` 声明紧凑内容。Showcase 选用了工作区和键盘图标；完整标题、版本和快捷键说明随展开恢复。

## 动效录像

Command 录像覆盖输入聚焦、方向键切换高亮、跳到末项和执行。Sidebar 录像先收起再展开 `icon`，随后切到 `offcanvas` 并再次开合。macOS 录像由 ScreenCaptureKit 采集测试窗口，Web 录像来自实际 Chromium 页面。

| 组件 | Web 修复前 | Web 修复后 | macOS 修复前 | macOS 修复后 |
|---|---|---|---|---|
| Command | [播放](before/web/command.mp4) | [播放](after/web/command.mp4) | [播放](before/macos/command.mp4) | [播放](after/macos/command.mp4) |
| Sidebar | [播放](before/web/sidebar.mp4) | [播放](after/web/sidebar.mp4) | [播放](before/macos/sidebar.mp4) | [播放](after/macos/sidebar.mp4) |

在 macOS 合成器帧中追踪同一条竖直分隔线：修复前 `icon` 收起从 x=626.5 直接到 434.5；修复后从 x=626.5 经过 609、574.5、539.5、505、470.5、436，再到 418.5。重新展开也出现连续中间位置。这里记录的是窗口像素坐标，轨迹的总距离分别对应 256→64 和 256→48。[修复前像素采样](before/macos/sidebar-pixels.json) · [修复后像素采样](after/macos/sidebar-pixels.json)

## 验证范围

`make check` 通过。`make test` 全部 139 项通过。本轮另在 macOS 运行了 Command 两项、Sidebar 四项定向回归，六项通过。Web 覆盖发布包的实际渲染与交互；18 种桌面组合的逐帧矩阵来自 Web，macOS 录像覆盖普通左侧的两种开合，原生 fixture 另测右侧、floating、inset、none 与移动 Sheet。此复核针对八项校准，CommandDialog 的缩放动效仍列在原审计中。
