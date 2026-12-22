# AgentPCB Index

**AI 硬件算力与本地开源模型实战榜** · **AI Hardware, Compute & Local Open-Model Index**

官网地址：[https://agentpcb.com](https://agentpcb.com)

用真实价格、内存带宽与透明估算速度（`tok/s`）说人话，一眼对比 **AMD Ryzen AI Max+ 395**、**NVIDIA DGX Spark**、**Mac Studio**、**RTX 5090/4090**、云端 **H200/B200**、深圳开源/边缘硬件（**Jetson Orin Nano Super**、**ESP32-S3**、**M5Stack**、**RK3588**），以及 **千问 Qwen3-30B-A3B / Qwen3-32B / DeepSeek-R1-32B** 等高价值国产本地开源模型，支持两两 PK 对比与免登录社区实时投票、实测留言和项目提交。

## 仓库结构

```text
├── public/                    # 品牌资产与优化后的硬件摄影图
├── src/
│   ├── content/index-data.mjs # 24 款 AI 硬件、边缘开发板、国产开源模型与工具数据
│   ├── content/site-data.mjs  # 中英双语站点配置与全部工程文档页面
│   ├── styles/main.css        # Vanilla CSS 设计系统（暖白工程纸面 / 深色阻焊双主题）
│   └── scripts/app.js         # 速算器、总榜筛选、两两 PK、详情抽屉与实时 API 交互
├── server/
│   ├── api_server.py          # 零依赖 Python 3 + SQLite 社区投票/留言/提交后端
│   ├── agentpcb-api.service   # systemd 守护进程配置
│   └── nginx-api.conf         # 宝塔 Nginx /api/ 反向代理片段
└── scripts/
    ├── build.mjs              # 零依赖静态构建脚本（输出至 dist/）
    ├── dev.mjs                # 本地预览服务（含 /api/ 代理）
    └── deploy.sh              # 一键同步静态站点与 API 服务到服务器
```

## 本地构建与预览

```bash
npm run build
API_DB_PATH=/tmp/agentpcb-dev.db python3 server/api_server.py &
npm run dev
```
