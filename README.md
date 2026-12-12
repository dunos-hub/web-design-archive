# Web Design Archive — Motion Direction Skill

面向个人与商业网站的**原创动效、共享元素转场与整页连续变化**工作流。

不是 UI 组件目录，不是“参考站换皮”，也不是给普通页面补几个浮入效果。它要求 AI 从内容关系中发明运动机制，先证明核心转场，再完成真实、可操作、可降级的页面。

> **目标与边界：** 这套 Skill 提供方法、实现知识与可执行验收，不能保证奖项、“世界第一”或用户审美认可。技术验证与审美评价必须分开。

## 专攻什么

- **语义缩放**：沿同一台相机进入字、图形或组件的内部，让信息层级而不是 3D 模型成为空间。
- **共享元素**：同一个对象从索引、标签或卡片，连续获得详情、工作区或导航的职责。
- **空间重排**：集合、流程、比较、层级之间发生真实的坐标与阅读顺序变化。
- **连续几何**：同一条 SVG 路径、连接线、边界或文字骨架随内容关系改变。
- **整页交接**：前景、背景、标题、组件和输入控制权沿同一个进度切换，不是每个区块各播一段。
- **直接操纵**：滚动、指针、触摸和键盘改变过程参数，而不只是触发一段视频。
- **中断与返回**：反向滚动、快速连续选择、取消、焦点恢复、减少动态与静态阅读。

不强制摄影、材质、WebGL、框架或长滚动。普通业务页仍应使用语义 HTML 和适当组件；UI 规范与本 Skill 的创意运动指导可以互补。

## 默认工作方式

1. 从 brief 找到真实受众、内容、行动与内容之间的关系。
2. 写运动命题：**谁输入 → 哪个稳定对象 → 经过什么关系变化 → 成为什么新状态 → 揭示什么**。
3. 同时发散三个不同概念，差异必须来自连续方式、空间拓扑或输入，而不是换颜色。
4. 写 `motion.json`：至少三个视觉不同的状态，以及 `continuity / input / cancellation / reducedMotion`。
5. 只做核心转场，实际看正向、反向与中间状态；机制不成立就换，不靠粒子、3D 或大字遮掩。
6. 扩展为完整内容与真实行动，验证快速输入、取消、手机、减少动态、下载与错误处理。

只有透明度或颜色变化，不算结构状态变化。检查器通过，也不代表创意或审美通过。

## 快速开始：MOTION ATLAS 连续滚动图谱

环境：Node.js 22+。无 npm 依赖，无需 `npm install`。

```bash
npm test
npm run serve:atlas
```

打开 **`http://127.0.0.1:8800/?motion=on`**，直接向下滚动。18 个章节在**同一条原生页面滚动**中出现，不需要从目录逐个进入。

- **空间**：尺度穿越、关系成轨、边界生长。
- **交接**：同一 DOM 身份接力、整页让位、真实跨 URL 转场。
- **文字**：断句成义、文字寻路、语义重排。
- **操纵**：距离聚焦、弹性传递、阈值重排。
- **连续**：无缝循环、时间换景、重叠节奏。
- **转场**：分屏换位、意图中断、结构剖面。

它们使用滚动、范围滑杆、按钮、真实链接、指针和拖动六种输入，不是同一套卡片缩放换文案。支持正反向、快速操作、键盘、巡演暂停、减少动态与真实 JSON 下载。`assets/demo-atlas/` 是用于比较机制的**技术图谱**，不是要求每个网站都堆满 18 种效果的模板。

保持服务运行，在另一个终端执行 `npm run audit:atlas`，可实际验收 18 个桌面/移动状态、双向返回、输入接管、焦点、跨文档和减少动态。

### DEPTH 单一签名运动演示

```bash
npm run serve:depth
```

打开 **`http://127.0.0.1:8798/?motion=on`**。

- **连续语义缩放**：从 MOVE 的字母 O 进入关系图，再进入转场工作区，最后退出到新的内容索引。不是换图，也不是 3D。
- **字序重排**：选择输入、状态或行动，让原句中的词改变角色与阅读顺序。
- **场景交接**：同一个框架改变位置、尺寸和内容职责；索引与详情可以往返。
- **连续参数**：用滑杆、键盘或指针改变真实路径、节点与场景色彩，并保存 JSON。
- 支持正反向、快速输入、Escape、手机触摸、减少动态和无 JavaScript 阅读。

`assets/demo-depth/` 包含概念卡、运动契约、完整交互验收配置和实际预览帧。**DEPTH 是完整 Showcase，不是所有网站都要套用的模板。**

### RELAY 小型连续性探针

```bash
npm run serve:transitions
```

打开 `http://127.0.0.1:8797/?motion=on`。同一组 DOM 对象与 48 条 SVG 路径在集合、关系与聚焦工作区之间变化。它用于验证连续性，不承担完整展示任务。

## 动态验收

保持预览服务运行，在另一个终端执行：

```bash
npm run audit:depth
npm run audit:interaction
npm run audit:transitions
```

`interaction-audit.mjs` 使用 `interactions.json` 描述实验，实际发送鼠标、键盘和触摸输入，检查快速选择、真实几何、返回焦点、弹窗和下载。

或指定输出目录：

```bash
node tools/surface-audit.mjs "http://127.0.0.1:8798/?motion=on" "audit-depth" "assets/demo-depth/scene.json"
node tools/interaction-audit.mjs "http://127.0.0.1:8798/?motion=on" "audit-interaction" "assets/demo-depth/interactions.json"
```

下载等待真实 `completed` 事件并读取文件；如果浏览器或环境显示 `canceled`，工具不会把它判为成功。需要在正常浏览器中实际点击并检查文件，不能只信“已生成”提示。

需要 Chrome / Chromium 与 ffmpeg。工具自动检测常见安装位置，也可覆盖：

```bash
CHROME=/path/to/chrome FFMPEG=/path/to/ffmpeg AUDIT_TMP=/writable/tmp \
node tools/surface-audit.mjs "预览URL" "验收目录" "场景.json"
```

`scene.json` 按项目自己的 DOM 编写，支持：

- 阶段按钮与读数、真实滚动、反向滚动与停止后收敛。
- 同一组 DOM / SVG 节点的身份、跨阶段几何变化、重复 ID 检查。
- 指针输入前后的真实路径变化；可用 `pointerElement` 与 `pointerFractions` 定位。
- 快速连续选择的最后意图、重置后的焦点恢复。
- 手机横向溢出、真实触摸事件、减少动态偏好与手动稳定状态。
- 无 JavaScript 时保留正文、隐藏假交互控件（可选 `noJavaScript` 配置）。
- 运行时异常、超过 200ms 的主线程长任务、PNG 帧与 `motion.mp4`。

`continuity`、`reverseScroll`、`mobilePhase` 和 `respectReducedMotion` 的完整示例见 `assets/demo-transitions/scene.json`。不等间距阶段可以把 `reverseScroll` 写成 `{progress, readout}` 数组。对普通 CSS/SVG 场景使用 `surface: false`；WebGL 使用 `surface: true`。

**必须实际看录像和关键帧，并亲自操作。** 手机模拟不等于真实手机性能；生成 blob URL 不等于文件已下载；通过测试不等于设计好看。

## 知识文件

- `SKILL.md`：默认入口、工作路线与硬淘汰条件。
- `references/motion-direction.md`：**签名动效必读**。六类连续机制、场景交接、时间层级、中断、触摸、降级与审美复审。
- `references/scroll-choreography.md`：**连续长页必读**。18 种机制的内容用途、原生滚动编排、局部输入归属、自然交接、返回与验收。
- `references/invention.md`：从内容事实生成三个不同概念，拒绝通用换皮。
- `references/motion.md`：阻尼、滚动、共享元素与 View Transitions 实现细节。
- `references/build.md`：内容、响应式与功能完整度。
- `references/surface-rendering.md`：确有空间需求时的可选 WebGL 知识，不是默认路线。
- `references/photography-narrative.md`：明确要求图像叙事时才读取的可选参考。

## 工具

- `check-concepts.mjs`：概念必要字段与差异化检查。
- `check-motion-map.mjs`：至少三个状态、0–1 有序进度、共享几何、真实输入、取消和减少动态契约。
- `check-production.mjs`：商业内容深度、真实行动、素材来源与审美证据。
- `browser-audit.mjs`：浏览器静态与交互检查。
- `motion-audit.mjs`：建筑示例的录像与 DOM 交互验收。
- `surface-audit.mjs`：场景驱动的 DOM、SVG、图片、CSS、WebGL 动态验收。
- `interaction-audit.mjs`：真实鼠标、键盘、触摸、快速输入、场景交接、焦点与下载验收。
- `atlas-story-audit.mjs`：连续长页中 18 种机制的桌面/移动输入、滚动、返回、巡演、跨页与资源清理验收。
- `check-motion-map.test.mjs`：使用 Node 内置测试器验证检查器会拒绝不完整或只有透明度的契约。

```bash
node tools/check-motion-map.mjs assets/demo-transitions/motion.json
node --test tools/check-motion-map.test.mjs
```

## 作为 AI skill 安装

将整个目录复制到 agent 的技能目录，目录名保持 `web-design-archive`，入口为 `SKILL.md`。

```text
.agents/skills/web-design-archive/
```

也可以直接克隆：

```bash
git clone https://github.com/dunos-hub/web-design-archive.git
```

然后直接描述你的业务、内容、受众与希望访客完成的行动。不需要指定“抄哪个网站”。

对于高创意需求，先要求 AI 给出三个不同运动命题与核心原型，不要一上来补导航、页脚和六个普通区块。若只要一个普通实用页面，不应强制使用签名场景。

## 旧示例的定位

- `assets/demo-fold/`：共享 WebGL 表面的技术探针，不是默认风格、商业示范或审美基准。
- `assets/demo-architecture-v4/`：DOM 筛选、共享图片与响应式交互示例。
- `assets/demo-gyre/`：图像叙事与真实配置导出的可选案例，不是动效任务的默认起点。

```bash
npm run serve:fold       # http://127.0.0.1:8792/?motion=on
npm run serve            # http://127.0.0.1:8787
npm run serve:gyre       # http://127.0.0.1:8796/?motion=on
```

## 素材与许可

原创代码、文档、程序化 SVG 和示例预览使用 [MIT License](LICENSE)。

不包含第三方网站镜像、原站代码、第三方照片或商业字体。研究中提到的网站名称仅用于说明抽象机制；不可复制其可识别组合。GYRE 的可选图像案例为本机生成与调色，权利与限制见 `NOTICE.md` 和该目录的 `production.json`。

新版本请同时更新本机 Skill、公开仓库与示例；不要把未实测的页面包装成“世界级成品”。
