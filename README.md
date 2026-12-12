# Web Design Archive — Creative Motion Skill

一套面向 AI 编程助手的网页设计与创意动效工作流：**先理解内容，发散三个动态概念，制作核心原型，再完成页面并用真实浏览器验收。**

不提供“换个颜色就完成”的模板，也不要求指定一个网站去抄。目标是让动态规则从内容本身长出来。

## 包含什么

- `SKILL.md`：AI 工具的默认工作入口。
- `references/`：设计、动效、创意生成方法与概念卡规范。
- `tools/check-concepts.mjs`：概念卡结构检查。
- `tools/browser-audit.mjs`：真实 Chrome 静态与交互验收。
- `tools/motion-audit.mjs`：动态录像、转场、滚动收敛、长任务与减少动态检查。
- `assets/demo-architecture-v4/`：完整建筑创意示例，含空间装配、项目筛选、共享图片详情、手机菜单和 Motion 开关。
- 9 张原创程序化 SVG 建筑图，无第三方照片或商业字体。

## 环境要求

- Node.js 22 或更高版本（使用全局 `WebSocket`）
- Chrome 或 Chromium
- ffmpeg（仅动态视频输出需要）

无 npm 依赖，无需 `npm install`。

工具会尝试常见的 Chrome 安装位置，也可用环境变量覆盖：

```bash
CHROME=/path/to/chrome FFMPEG=/path/to/ffmpeg AUDIT_TMP=/writable/tmp node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

`AUDIT_TMP` 仅用于浏览器临时配置，验收结束会清理。

## 快速开始

在本目录运行：

```bash
npm test
node tools/serve.mjs assets/demo-architecture-v4 8787
```

打开 **http://127.0.0.1:8787**。

首屏将一幅原创建筑矢量图拆成七个结构开间。滚动装配，按钮拆合，指针微调观察角度。继续向下还有筛选、项目详情共享元素转场、全屏滚动章节和手机导航。

重新生成原创素材：

```bash
node tools/generate-demo-assets.mjs
```

## 验收

保持预览服务运行，在另一个终端执行：

```bash
node tools/browser-audit.mjs "http://127.0.0.1:8787" "audit-output"
node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

输出包括桌面、手机、项目弹窗等截图，以及完整 `motion.mp4`。

检查涵盖：

- 横向溢出、图片解码、字体、空链接、控制台异常、失败请求与外部依赖
- 导航、筛选、项目弹窗、手机菜单、空间装配
- 滚动是否收敛、超过 200ms 的主线程长任务、减少动态模式

脚本通过不代表设计好看。必须人工检查画面、连续性和节奏。

## 作为 AI skill 安装

将整个目录复制到你的 agent 的技能目录，目录名保持 `web-design-archive`，入口为 `SKILL.md`。

以本机常用的 Kimi Code 项目结构为例，可放在：

```text
.agents/skills/web-design-archive/
```

随后让 agent「根据某个需求设计网页」。默认流程会先生成三个不同动态概念，而不是直接复用示例。

## 概念卡

```bash
node tools/check-concepts.mjs references/concepts-architecture.json
```

检查只覆盖字段、状态、输入差异、连续性和降级，不假装自动判断创意与审美。示例保留三个候选概念及选择理由。

## 目录

```text
SKILL.md
references/
  build.md
  motion.md
  invention.md
  concept-schema.json
  concepts-architecture.json
tools/
  runtime.mjs
  serve.mjs
  audit.mjs
  browser-audit.mjs
  motion-audit.mjs
  check-concepts.mjs
  generate-demo-assets.mjs
assets/demo-architecture-v4/
  index.html
  images/*.svg
```

## 素材与许可

本包不包含原站代码、网站镜像、第三方照片或商业字体。研究文档中的网站名称只用于说明实现机制，不附带其代码或素材。

原创代码、文档和程序化 SVG 使用 [MIT License](LICENSE)。使用前请确认你的需求、内容和新增素材允许发布。
