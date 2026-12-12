# Web Design Archive — Creative Motion Skill

面向个人与商业网站的原创视觉和动效工作流：**从内容中找到唯一主角，以统一场景驱动设计，先证明核心原型，再完成真实、可用的页面。**

不是“换个颜色”的模板，也不是指定一个网站就能复制的快捷方式。普通业务页不强制 WebGL；高创意需求则必须先证明主角、空间、文字和输入之间的关系，不能用浮入、粒子或渐变背景冒充创意。

> **示例定位：** FOLD 是共享表面与验收工具的技术探针，不是审美范本，也不是完整商业网站示范。它可以证明几何、纹理、输入与恢复机制，但不代表已达到用户要求的视觉标准。

## 这次升级了什么

- **统一视觉主角**：页面不再只是若干区块各自播放动画。
- **文字参与形变**：文字可以成为表面、骨架、仪器或叙事动作，而不是看着背景运动。
- **共享三维表面**：新增原生 WebGL 实现知识，包括纹理字形、连续顶点、法线光照、指针压弯、阶段回卷与上下文恢复。
- **商业实用内核**：个人/商业项目必须定义受众、提供什么、可信证明、真实行动与内容来源；禁止虚构客户、数字、奖项和提交结果。
- **原型硬门槛**：先验证开始、中间、结束三个关键状态及输入，再补全页面。
- **按场景验收**：新增 `surface-audit.mjs`，不再把某个示例的 DOM 结构当成所有网页的固定答案。

奖项和“世界第一”不是工具可以客观保证的结果。这里提供的是可复用的原创方法、实现路径和可验证的质量门槛，不把参考站名或技术名词当成审美证明。

## 包含什么

- `SKILL.md`：AI 工具的默认工作入口。
- `references/`：设计、动效、创意生成、商业完成度与共享表面实现方法。
- `tools/check-concepts.mjs`：普通与 Signature 概念卡结构检查。
- `tools/browser-audit.mjs`：真实 Chrome 静态与交互验收。
- `tools/motion-audit.mjs`：DOM 示例的动态录像与行为验收。
- `tools/surface-audit.mjs`：按场景 JSON 运行的 WebGL 表面与动态验收。
- `assets/demo-fold/`：原创三维字体海报、概念卡、场景描述和预览图。
- `assets/demo-architecture-v4/`：原创建筑交互示例及 9 张程序化 SVG 图。

不包含原站代码、网站镜像、第三方照片、付费字体或本机绝对路径。

## 环境要求

- Node.js 22 或更高版本（使用全局 `WebSocket`）
- Chrome 或 Chromium
- ffmpeg（仅动态视频输出需要）

无 npm 依赖，无需 `npm install`。

工具会尝试常见的 Chrome 安装位置，也可用环境变量覆盖：

```bash
CHROME=/path/to/chrome FFMPEG=/path/to/ffmpeg AUDIT_TMP=/writable/tmp node tools/surface-audit.mjs "http://127.0.0.1:8792/?motion=on" "audit-surface" "assets/demo-fold/scene.json"
```

`AUDIT_TMP` 仅用于浏览器临时配置，验收结束会清理。

## 快速开始：共享三维表面

在本目录运行：

```bash
npm test
node tools/serve.mjs assets/demo-fold 8792
```

打开 `http://127.0.0.1:8792/?motion=on`。

- 移动指针：压弯字体所在的三维表面。
- 滚动页面：同一张海报从平面变为折面，再回卷成空间结构。
- 阶段按钮：直接切换稳定状态，向上滚动可以反向展开。
- `SAVE FRAME`：导出当前真实 PNG 帧。
- `Motion off`：停止连续渲染，仍可手动切换阶段并阅读完整说明。

## 验收

保持预览服务运行，在另一个终端执行：

```bash
node tools/browser-audit.mjs "http://127.0.0.1:8792" "audit-browser"
node tools/surface-audit.mjs "http://127.0.0.1:8792/?motion=on" "audit-surface" "assets/demo-fold/scene.json"
```

输出包括桌面、手机、各阶段和指针交互截图，以及 `motion.mp4`。

表面验收覆盖：

- WebGL 上下文、阶段推进、指针形变、滚动收敛与上下文恢复
- PNG 像素读出、减少动态后的静止与手动控制
- 手机横向溢出、超过 200ms 的主线程长任务、运行时异常

`scene.json` 描述画布、阶段按钮、读数、进度条和可选弹窗。新网页可以按自己的结构编写场景文件，不需要复制示例的选择器。

下载目录与无头浏览器的用户激活行为可能不同。**真实下载请在浏览器中实际点击一次并检查文件**，不要把生成 blob URL 当成已经保存成功。脚本通过也不代表设计好看，必须人工看关键帧和操作过程。

## DOM 与建筑示例

```bash
node tools/serve.mjs assets/demo-architecture-v4 8787
node tools/browser-audit.mjs "http://127.0.0.1:8787" "audit-browser"
node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

建筑示例演示空间装配、项目筛选、共享图片详情、手机菜单和 Motion 开关。重新生成其原创 SVG：

```bash
node tools/generate-demo-assets.mjs
```

## 作为 AI skill 安装

将整个目录复制到你的 agent 的技能目录，目录名保持 `web-design-archive`，入口为 `SKILL.md`。

以 Kimi Code 项目结构为例，可放在：

```text
.agents/skills/web-design-archive/
```

随后直接描述你的业务、受众、内容和想要的体验。不要求指定“抄哪个网站”。

- 普通业务页：选择合适的内容与轻量交互，不为了炫技引入 3D。
- 高创意个人/商业站：先定义真实业务内核，再发散三个不同动态概念，验证最强的原型后完成页面。
- 概念实验：明确标注虚构内容，不冒充真实客户、业务或数据。

## 概念卡与商业字段

```bash
node tools/check-concepts.mjs assets/demo-fold/concepts.json
```

`mode: "signature"` 要求每个概念写清：

- 唯一主角、共享状态、几何变化、文字角色、输入映射与三个关键帧。

`projectType: "personal"` 或 `"commercial"` 还要求：

- `business.audience`
- `business.offer`
- `business.proof`
- `business.primaryAction`
- `business.realContent`

这些检查只覆盖结构与必要字段，不能自动判断创意、审美或内容真实性。

## 目录

```text
SKILL.md
references/
  build.md
  motion.md
  invention.md
  surface-rendering.md
  concept-schema.json
  concepts-architecture.json
tools/
  runtime.mjs
  serve.mjs
  audit.mjs
  browser-audit.mjs
  motion-audit.mjs
  surface-audit.mjs
  check-concepts.mjs
  generate-demo-assets.mjs
assets/
  demo-fold/
    index.html
    concepts.json
    scene.json
    preview.png
  demo-architecture-v4/
    index.html
    images/*.svg
```

## 素材与许可

原创代码、文档、程序化 SVG 和示例预览图使用 [MIT License](LICENSE)。

研究文档中的网站名称只用于说明实现机制，不附带其代码或素材。使用前请确认你的需求、内容和新增素材允许发布。
