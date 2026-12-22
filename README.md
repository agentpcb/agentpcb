# AgentPCB

**面向 AI 硬件智能体的开放基础设施** · **Open Infrastructure for AI Hardware Agents**

官网地址：[https://agentpcb.com](https://agentpcb.com)

AgentPCB 为 AI 编码与硬件智能体提供处理 PCB 设计所需的**工具（Tools）**、**机器可读规则（Rules）**与**带证据的验证模块（Verified Blocks）**，首个完整垂直参考项目是基于 KiCad 的 **ESP32-S3 开发板**。

## 仓库结构

```text
├── public/                 # 静态品牌资产与优化后的硬件摄影图
├── src/
│   ├── content/site-data.mjs  # 中英文双语站点内容与规则工作台数据
│   ├── styles/main.css        # Vanilla CSS 设计系统（浅色纸面 / 深色阻焊双主题）
│   └── scripts/app.js         # 交互逻辑（闭环步进器、规则审查工作台、主题切换等）
└── scripts/
    ├── build.mjs              # 零依赖静态站点构建脚本（输出至 dist/）
    ├── dev.mjs                # 本地预览服务
    └── deploy.sh              # 服务器发布脚本（保留 .user.ini 与 .well-known）
```

## 本地构建与预览

需要 Node.js 20+（零第三方运行依赖）：

```bash
npm run build
npm run dev
```
