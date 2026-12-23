// Verified December 2026 Separated AI Compute Hardware & Global AI Model Benchmark Database
// Part 1: 27 NVIDIA, AMD, Apple, and Huawei Ascend GPUs/Accelerators with PFLOPS/TOPS, BF16 Dense, Bandwidth, VRAM & Global USD vs China CNY Prices
// Part 2: 15 Global Frontier & Open-Weight AI Models benchmarked on Artificial Analysis Intelligence Index v5.1, Coding, Science & API Pricing

export const DATA_UPDATED = "2026-12-22";

export const COMPUTE_METRICS = [
  {
    "id": "peakTops",
    "labelZh": "峰值 AI 算力 (PFLOPS / TOPS)",
    "labelEn": "Peak AI Compute (PFLOPS / TOPS)",
    "unit": "TOPS",
    "metaZh": "厂商标称最高 AI 矩阵算力（FP4 / FP8 / INT8 稀疏，1 PFLOPS = 1,000 TOPS）",
    "metaEn": "Official peak AI matrix throughput (FP4 / FP8 / INT8 sparse; 1 PFLOPS = 1,000 TOPS)",
    "insightZh": "看「多少 P / 多少 TOPS」时务必留意精度：Blackwell（B200/RTX 50）与 CDNA 4（MI355X）靠原生硬件 FP4 冲上 18–20 PFLOPS 与 3,352 TOPS；Hopper（H200/H100）最高为 FP8（3.96 PFLOPS），A100/3090 仅到 INT8/FP16。",
    "insightEn": "Always check precision when comparing PFLOPS/TOPS: Blackwell (B200/RTX 50) and CDNA 4 (MI355X) achieve 18–20 PFLOPS via native FP4, while Hopper peaks at FP8 (3.96 PFLOPS)."
  },
  {
    "id": "bf16Tflops",
    "labelZh": "BF16 / FP16 稠密算力 (TFLOPS)",
    "labelEn": "BF16 / FP16 Dense (TFLOPS)",
    "unit": "TFLOPS",
    "metaZh": "无稀疏水分的通用训练与高精度计算核心指标（Dense BF16/FP16 Tensor）",
    "metaEn": "Uninflated dense BF16/FP16 Tensor throughput—the universal apples-to-apples training & compute yardstick",
    "insightZh": "剥离 2× 稀疏与 FP4 营销数字后的硬核基本功：MI355X (2,517 TFLOPS) 与 B200 (2,250 TFLOPS) 断档领先；桌面端 RTX 5090 (419 TFLOPS) 与 RTX 4090 (330 TFLOPS) 仍稳居消费级第一梯队，华为昇腾 910B (~400 TFLOPS) 处于同级稠密水平。",
    "insightEn": "Stripping away 2× sparsity & FP4 marketing: MI355X (2,517) and B200 (2,250 TFLOPS) lead datacenter training, while RTX 5090 (419) and 4090 (330 TFLOPS) lead desktop cards."
  },
  {
    "id": "bandwidthGbs",
    "labelZh": "显存带宽 (GB/s · TB/s)",
    "labelEn": "Memory Bandwidth (GB/s · TB/s)",
    "unit": "GB/s",
    "metaZh": "决定大模型单路生成速度（tok/s）的物理天花板",
    "metaEn": "The primary physical ceiling governing autoregressive LLM token generation speed",
    "insightZh": "推理吞吐几乎与显存带宽成正比：B200 / B100 / MI355X 均达到 8,000 GB/s (8 TB/s)，MI325X 达 6 TB/s，H200 为 4.8 TB/s；中国合规卡 H20 虽然算力受限，但保留了 4.0 TB/s HBM3 带宽，所以纯推理吞吐依然很能打。",
    "insightEn": "LLM decode scales nearly linearly with memory bandwidth: B200/MI355X reach 8 TB/s, MI325X 6 TB/s, H200 4.8 TB/s, and RTX 5090 hits 1,792 GB/s on desktop."
  },
  {
    "id": "memoryGb",
    "labelZh": "显存 / 统一内存容量 (GB)",
    "labelEn": "VRAM / Unified Memory (GB)",
    "unit": "GB",
    "metaZh": "决定单卡 / 单机能装下多大参数模型（如 32B 需 ~20GB，70B 需 ~42GB，120B 需 ~65GB）",
    "metaEn": "Determines maximum single-chip model size (~20GB for 32B Q4, ~42GB for 70B Q4, ~65GB for 120B MoE)",
    "insightZh": "AMD MI355X (288GB) 与 MI325X (256GB) 单卡显存领先 NVIDIA B200 (180GB) 与 H200 (141GB)；桌面端追求单机装 120B–400B 大模型则看 Mac Studio M5 Ultra (256GB)、AI Max+ 395 / M5 Max (128GB) 与 RTX PRO 6000 (96GB)。",
    "insightEn": "AMD MI355X (288GB) and MI325X (256GB) lead datacenter VRAM per chip, while M5 Ultra (256GB), 128GB unified desktops, and RTX PRO 6000 (96GB) unlock massive local models."
  },
  {
    "id": "llmDecode",
    "labelZh": "大模型推理速度参考 (tok/s)",
    "labelEn": "LLM Inference Speed Ref (tok/s)",
    "unit": "tok/s",
    "metaZh": "通用 30B MoE / 14B 稠密（Q4 量化）单路生成速度参考（实测日志优先，其余按带宽估算）",
    "metaEn": "Single-stream Q4 decode speed reference on standard 30B MoE / 14B dense local models (measured logs cited; others bandwidth-estimated)",
    "insightZh": "把纸面 TOPS 落到实际推理体验：显存带宽 1,792 GB/s 的 RTX 5090 实测跑 30B MoE 达 ~243 tok/s，带宽 1,200 GB/s 的 M5 Ultra 超 200 tok/s；而 16GB 主流卡（5080 / 5070 Ti / RX 9070 XT）跑 14B 稠密也能稳定 62–95 tok/s。",
    "insightEn": "Translating hardware specs to real token speeds: RTX 5090 (1,792 GB/s) exceeds 240 tok/s on 30B MoE, while 16GB GPUs hit 62–95 tok/s on 14B dense models."
  }
];

export const MODEL_METRICS = [
  {
    "id": "aaIndex",
    "labelZh": "综合智力指数 (AA Index v5.1)",
    "labelEn": "Intelligence Index (AA v5.1)",
    "unit": "分",
    "metaZh": "参考 Artificial Analysis Intelligence Index v5.1（涵盖知识工作、编程、科学推理与幻觉控制 9 项独立评测，2026-12-21 校准）",
    "metaEn": "Based on Artificial Analysis Intelligence Index v5.1 (9 independent evaluations across Knowledge Work, Coding, Science & General; verified Dec 21, 2026)",
    "insightZh": "截至 2026 年 12 月下旬：Anthropic Claude Opus 5.6 以 64.8 分登顶总榜，紧随其后是 Claude Fable 5.2 (61.6) 与 OpenAI GPT-6.3 Astra (61.5)；开源权重榜由智谱 GLM-5.3 (45.0) 与月之暗面 Kimi K3.1 Pro (43.1) 领跑，MIT 协议最强为 DeepSeek V4.1 Flash (37.7)。",
    "insightEn": "As of late Dec 2026, Claude Opus 5.6 leads AA Index v5.1 at 64.8 ahead of Claude Fable 5.2 (61.6) and GPT-6.3 Astra (61.5). GLM-5.3 (45.0) and Kimi K3.1 Pro (43.1) lead open-weight models, with DeepSeek V4.1 Flash (37.7) #1 under MIT."
  },
  {
    "id": "coding",
    "labelZh": "编程与 Agent 能力 (Coding)",
    "labelEn": "Coding & Agentic Score",
    "unit": "分",
    "metaZh": "综合 FrontierCode 2.0、Terminal-Bench 4.1 与 SWE-bench 真实工程仓库修复能力（百分制归一化）",
    "metaEn": "Composite score across FrontierCode 2.0, Terminal-Bench 4.1, and SWE-bench real-repo engineering tasks (0–100 scale)",
    "insightZh": "工程编程赛道分化明显：Claude Opus 5.6 与 Sonnet 5.6 在真实多文件重构与性价比上领跑闭源阵营；开源阵营中 Kimi K3.1 Pro 甚至在 Terminal-Bench 4.1 拿下 68.2%（含闭源全榜第一），GLM-5.3 与 DeepSeek V4.1 Flash 紧随其后。",
    "insightEn": "Claude Opus 5.6 leads proprietary coding at half GPT-6.3 Astra’s token cost, while Kimi K3.1 Pro remarkably leads Terminal-Bench 4.1 overall (68.2%) among open weights."
  },
  {
    "id": "reasoning",
    "labelZh": "科学推理与数学 (Science & Math)",
    "labelEn": "Science & Math Reasoning",
    "unit": "分",
    "metaZh": "综合 Terminal-Bench-Science、FrontierPhysics、ARC-AGI-2 与 AIME 2026 高难度推理表现",
    "metaEn": "Composite across Terminal-Bench-Science, FrontierPhysics, ARC-AGI-2, and AIME 2026 competition reasoning",
    "insightZh": "高难度科学推理与 ARC-AGI-2 由 OpenAI GPT-6.3 Astra (ARC-AGI-2 95.8% / Terminal-Bench-Science 78.9%) 与 Claude Opus 5.6 领跑，Gemini 4 Neon 稳居第一梯队且价格低 63%；本地 32GB 独显小模型里 Gemma 4 31B 跑出 AIME 2026 89.2% 极为亮眼。",
    "insightEn": "GPT-6.3 Astra leads ARC-AGI-2 (95.8%) and Terminal-Bench-Science (78.9%) alongside Claude Opus 5.6; Gemma 4 31B stands out locally with 89.2% on AIME 2026."
  },
  {
    "id": "value",
    "labelZh": "API 智价比 (智力 / 价格)",
    "labelEn": "API Value (Intelligence / Cost)",
    "unit": "指数",
    "metaZh": "结合 AA 智力分与混合 API 单价（3:1 输入/输出）计算单位成本获取的智力产出",
    "metaEn": "Intelligence output normalized against blended API token pricing (3:1 input/output ratio)",
    "insightZh": "企业高频调用不能只看绝对高分：DeepSeek V4.1 Flash ($0.15/$0.60) 单任务成本仅 $0.97，Mistral 5 Flash ($0.25/$0.75) 与 Claude Sonnet 5.6 ($2/$10) 则是欧美生态里的性价比最优解；本地可跑的 Qwen4-35B-A3B 与 Gemma 4 31B 则可将边际 API 费用打到零。",
    "insightEn": "Per-task economics diverge sharply: DeepSeek V4.1 Flash ($0.15/$0.60) dominates raw API value, while Claude Sonnet 5.6 ($2/$10) and Gemini 4 Neon ($3/$15) lead frontier efficiency."
  }
];

export const BENCH_WORKLOADS = [
  {
    "id": "qwen3_30b_a3b",
    "labelZh": "Qwen3-30B-A3B (实测最全)",
    "labelEn": "Qwen3-30B-A3B (Most Measured)",
    "metaZh": "30.5B 总参 / 3.3B 激活 · Q4_K_M 约需 ~17.5 GB 显存（16GB 卡需部分卸载）",
    "metaEn": "30.5B total / 3.3B active · ~17.5 GB Q4_K_M (16GB GPUs require partial offload)",
    "vramNeedGb": 17.5,
    "ollama": "ollama run qwen3:30b-a3b",
    "insightZh": "2026 年实测样本最全的 3B 激活 MoE 标杆：RTX 5090 实测 ~243 t/s，Mac Studio M4 Max 113.3 t/s，AMD AI Max+ 395 实测 86.1–100 t/s；16GB 显卡（5080/5070 Ti/9070 XT）装不下全量权重，建议改跑 Qwen3-14B 或 Gemma 4 12B。",
    "insightEn": "Most measured 2026 local MoE: RTX 5090 hits ~243 t/s, M4 Max 113.3 t/s, AI Max+ 395 86–100 t/s. 16GB cards (5080/5070 Ti/9070 XT) cannot fit full weights cleanly."
  },
  {
    "id": "qwen4_35b_a3b",
    "labelZh": "Qwen4-35B-A3B (12月新发)",
    "labelEn": "Qwen4-35B-A3B (Dec 2026)",
    "metaZh": "2026-12-03 发布 · 3B 激活多模态 MoE + 20B n-gram 卸载 · 约需 ~20 GB",
    "metaEn": "Released Dec 3, 2026 · 3B-active multimodal MoE + 20B n-gram offload (~20 GB)",
    "vramNeedGb": 20,
    "ollama": "Qwen/Qwen4-35B-A3B",
    "insightZh": "千问 4 首个开源权重，支持将 20B n-gram 查表卸载到系统内存/SSD。目前实测日志：M5 Ultra 204 t/s、M5 Max 130 t/s、DGX Spark 65.8 t/s；其余机器标注为带宽推算，欢迎机主提交实测。",
    "insightEn": "First open Qwen 4 weights with 20B n-gram RAM/SSD offload. Direct logs: M5 Ultra 204 t/s, M5 Max 130 t/s, DGX Spark 65.8 t/s; other cards marked EST."
  },
  {
    "id": "qwen3_32b",
    "labelZh": "Qwen3-32B (稠密带宽测试)",
    "labelEn": "Qwen3-32B (Dense Stress)",
    "metaZh": "32.8B 全参数激活稠密模型 · Q4_K_M 约需 ~19.5 GB · 直接考验真实显存带宽",
    "metaEn": "32.8B dense model · ~19.5 GB Q4_K_M · Pure memory-bandwidth benchmark",
    "vramNeedGb": 19.5,
    "ollama": "ollama run qwen3:32b",
    "insightZh": "全激活稠密模型最能检验真实显存带宽：RTX 5090 实测 69.8 t/s（比 4090 的 43.4 t/s 快 61%），AMD R9700 32GB 与 RX 7900 XTX 24GB 凭 640–960 GB/s 带宽也明显快于 256 GB/s 迷你主机。",
    "insightEn": "Dense 32B exposes real bandwidth: RTX 5090 measures 69.8 t/s (+61% over 4090’s 43.4 t/s), while 256 GB/s mini-PCs drop to ~11.3 t/s."
  },
  {
    "id": "qwen3_14b",
    "labelZh": "Qwen3-14B / 16GB 卡基准",
    "labelEn": "Qwen3-14B (16GB GPU Test)",
    "metaZh": "14B 稠密主力 · Q4_K_M 仅需 ~8.5 GB · 覆盖 RTX 5080 / 5070 Ti / 5060 Ti / RX 9070 XT",
    "metaEn": "14B dense workhorse · ~8.5 GB Q4_K_M · Fits every 12GB–16GB GPU cleanly",
    "vramNeedGb": 9,
    "ollama": "ollama run qwen3:14b",
    "insightZh": "覆盖全部 12GB–16GB 主流独显的公平赛场：RTX 5080 (960 GB/s)、RTX 5070 Ti (896 GB/s) 和 AMD RX 9070 XT (640 GB/s) 都能全显存高速跑 14B，日常写代码和问答流畅度极佳。",
    "insightEn": "The fair testbed for mainstream 12GB–16GB cards: RTX 5080, RTX 5070 Ti, and AMD RX 9070 XT run Qwen3-14B fully in VRAM at high speed."
  },
  {
    "id": "gpt_oss_120b",
    "labelZh": "gpt-oss-120b (大显存 / 数据中心)",
    "labelEn": "gpt-oss-120b (80GB+ / Datacenter)",
    "metaZh": "120B 级 MoE · 约需 ~65 GB · 专测 96GB–288GB 专业卡、128G 主机与数据中心卡",
    "metaEn": "120B MoE · ~65 GB · Tests 96GB–288GB workstation, 128GB unified & datacenter GPUs",
    "vramNeedGb": 65,
    "ollama": "ollama run gpt-oss:120b",
    "insightZh": "单张消费级独显全军覆没的大显存赛场：桌面端 AI Max+ 395 实测 53.7 t/s、DGX Spark 55.3 t/s；数据中心 B200 / MI355X / H200 / MI325X 则靠 4.8–8.0 TB/s HBM3e 实现数百 tok/s 与高并发吞吐。",
    "insightEn": "Consumer GPUs OOM here. Desktop AI Max+ 395 (53.7 t/s) matches DGX Spark (55.3 t/s), while HBM3e datacenter cards (B200, MI355X, H200, MI325X) deliver multi-user throughput."
  }
];

export const COMPUTE_HARDWARE = [
  {
    "id": "nvidia-b200",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA B200 (SXM)",
    "config": "180 GB HBM3e · 1000W",
    "formFactorZh": "数据中心旗舰（HGX/DGX 8卡）",
    "formFactorEn": "Datacenter Flagship (8× HGX/DGX)",
    "priceUsd": 42000,
    "hourlyUsd": 6.5,
    "isCloud": true,
    "globalPriceZh": "单卡约 $40K–$48K",
    "globalPriceSubZh": "云租 $5.50–$8.99/时 (中位 $8.99)",
    "globalPriceEn": "~$40K–$48K / card",
    "globalPriceSubEn": "Cloud $5.50–$8.99/hr (med $8.99)",
    "chinaPriceZh": "出口管制 · 无国行",
    "chinaPriceSubZh": "仅海外云租 ≈ ¥40–¥65/时",
    "chinaPriceEn": "Export Restricted",
    "chinaPriceSubEn": "Offshore cloud ~¥40–¥65/hr",
    "memoryGb": 180,
    "bandwidthGbs": 8000,
    "computeFlops": "9 PFLOPS FP4 (Dense) · 1.8 TB/s NVLink",
    "powerW": 1000,
    "runtime": "CUDA / TensorRT-LLM / vLLM / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 380,
        "type": "est",
        "src": "8 TB/s HBM3e 单路低延迟推算（高并发吞吐数千 t/s）"
      },
      "qwen4_35b_a3b": {
        "tok": 360,
        "type": "est",
        "src": "8 TB/s HBM3e + 原生 FP4 单路推算"
      },
      "qwen3_32b": {
        "tok": 245,
        "type": "est",
        "src": "8,000 GB/s HBM3e FP4/Q4 单路推算"
      },
      "qwen3_14b": {
        "tok": 420,
        "type": "est",
        "src": "8,000 GB/s HBM3e 单路推算"
      },
      "gpt_oss_120b": {
        "tok": 290,
        "type": "est",
        "src": "180GB 单卡全装入 + FP4 推算"
      }
    },
    "ratings": {
      "speed": 10,
      "capacity": 9.7,
      "efficiency": 8.6,
      "ecosystem": 10
    },
    "verdictZh": "2026 年商用数据中心推理性价比新标杆：180GB HBM3e + 8 TB/s 带宽 + 原生硬件 FP4，云端每 TB/s 带宽租金（~$0.84）甚至比 H200 ($1.10) 更低；国内受出口管制无正规国行，出海团队通常直接按小时租海外云。",
    "verdictEn": "2026 datacenter inference leader: 180GB HBM3e at 8 TB/s plus native FP4. Costs ~$0.84 per TB/s-hr on cloud—cheaper per unit bandwidth than H200 ($1.10).",
    "prosZh": [
      "8,000 GB/s HBM3e + 原生 FP4 硬件加速，推理吞吐倍杀 Hopper",
      "每 TB/s 带宽云端租金已低于 H200/H100",
      "单台 8 卡 DGX B200 具备 1,440 GB HBM3e"
    ],
    "prosEn": [
      "8 TB/s HBM3e + native FP4 doubles inference throughput over Hopper",
      "Lower cloud cost per TB/s bandwidth than H200",
      "8× DGX B200 delivers 1.44 TB HBM3e with 1.8 TB/s NVLink"
    ],
    "consZh": [
      "1000W 单卡功耗，需液冷或高密机房",
      "中国大陆受出口管制，无法正规采购本地部署"
    ],
    "consEn": [
      "1000W TDP requires high-density datacenter cooling",
      "Export-restricted in mainland China"
    ],
    "sourceUrl": "https://www.morphllm.com/nvidia-b200",
    "peakTops": 18000,
    "peakLabelZh": "18.0 PFLOPS (FP4 稀疏)",
    "peakLabelEn": "18.0 PFLOPS (FP4 Sparse)",
    "fp8Tflops": 4500,
    "bf16Tflops": 2250,
    "repDecode": {
      "tok": 380,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "8 TB/s HBM3e 单路低延迟推算（高并发吞吐数千 t/s）"
    }
  },
  {
    "id": "nvidia-b100",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA B100 (SXM)",
    "config": "192 GB HBM3e · 700W",
    "formFactorZh": "风冷兼容 Blackwell（逐步由 B200 替代）",
    "formFactorEn": "Air-Cooled Blackwell (700W Drop-in)",
    "priceUsd": 36000,
    "hourlyUsd": 5.5,
    "isCloud": true,
    "globalPriceZh": "单卡约 $35K–$42K",
    "globalPriceSubZh": "主要随 HGX 整机交付 · 渐由 B200 取代",
    "globalPriceEn": "~$35K–$42K / card",
    "globalPriceSubEn": "HGX OEM only; superseded by B200",
    "chinaPriceZh": "出口管制 · 无国行",
    "chinaPriceSubZh": "国内无正规现货供应",
    "chinaPriceEn": "Export Restricted",
    "chinaPriceSubEn": "No official China channel",
    "memoryGb": 192,
    "bandwidthGbs": 8000,
    "computeFlops": "7 PFLOPS FP4 (Sparse) · 700W",
    "powerW": 700,
    "runtime": "CUDA / TensorRT-LLM / vLLM",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 350,
        "type": "est",
        "src": "8 TB/s HBM3e 700W 功耗墙下推算"
      },
      "qwen4_35b_a3b": {
        "tok": 335,
        "type": "est",
        "src": "8 TB/s HBM3e + FP4 推算"
      },
      "qwen3_32b": {
        "tok": 230,
        "type": "est",
        "src": "8,000 GB/s HBM3e 单路推算"
      },
      "qwen3_14b": {
        "tok": 390,
        "type": "est",
        "src": "8,000 GB/s HBM3e 单路推算"
      },
      "gpt_oss_120b": {
        "tok": 270,
        "type": "est",
        "src": "192GB HBM3e 单卡推算"
      }
    },
    "ratings": {
      "speed": 9.7,
      "capacity": 9.8,
      "efficiency": 8.8,
      "ecosystem": 9.9
    },
    "verdictZh": "面向原有 H100/H200 700W 风冷机架设计的平替型 Blackwell：保持 8 TB/s 带宽与原生 FP4，但算力与功耗低于 B200。2026 年各大云厂普遍跳过 B100 直接大规模上 B200 / B300，市场上云租供给远少于 B200。",
    "verdictEn": "700W air-cooled Blackwell drop-in for H100/H200 chassis with 8 TB/s HBM3e and FP4. Most hyperscalers bypassed B100 straight to B200/B300, making cloud supply scarce.",
    "prosZh": [
      "700W 兼容现有 HGX 风冷机架改造",
      "同样具备 8 TB/s HBM3e 与硬件 FP4 加速"
    ],
    "prosEn": [
      "700W drop-in for legacy H100 air-cooled racks",
      "Retains 8 TB/s HBM3e and native FP4"
    ],
    "consZh": [
      "市场主力已转向 B200/B300，独立云租供给极少",
      "中国大陆同样受出口管制"
    ],
    "consEn": [
      "Rare on public clouds as providers standardized on B200",
      "Export-restricted in mainland China"
    ],
    "sourceUrl": "https://modal.com/blog/h100-and-h200-vs-b100-and-b200",
    "peakTops": 14000,
    "peakLabelZh": "14.0 PFLOPS (FP4 稀疏)",
    "peakLabelEn": "14.0 PFLOPS (FP4 Sparse)",
    "fp8Tflops": 3500,
    "bf16Tflops": 1750,
    "repDecode": {
      "tok": 350,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "8 TB/s HBM3e 700W 功耗墙下推算"
    }
  },
  {
    "id": "nvidia-h200",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Hopper · FP8",
    "name": "NVIDIA H200 (SXM)",
    "config": "141 GB HBM3e · 700W",
    "formFactorZh": "数据中心推理主力（8卡 HGX）",
    "formFactorEn": "Datacenter Inference Workhorse",
    "priceUsd": 36000,
    "hourlyUsd": 4.5,
    "isCloud": true,
    "globalPriceZh": "单卡 $32K–$40K",
    "globalPriceSubZh": "8卡整机 ~$370K · 云租 $3.56–$5.35/时",
    "globalPriceEn": "$32K–$40K / card",
    "globalPriceSubEn": "Cloud $3.56–$5.35/hr (med $5.35)",
    "chinaPriceZh": "受限 · 渠道极高溢价",
    "chinaPriceSubZh": "海外云租 ≈ ¥26–¥39/时",
    "chinaPriceEn": "Restricted in China",
    "chinaPriceSubEn": "Offshore cloud ~¥26–¥39/hr",
    "memoryGb": 141,
    "bandwidthGbs": 4800,
    "computeFlops": "3.96 PFLOPS FP8 · 900 GB/s NVLink",
    "powerW": 700,
    "runtime": "CUDA / vLLM / SGLang / TensorRT-LLM",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 310,
        "type": "est",
        "src": "4.8 TB/s HBM3e vLLM 单路推算"
      },
      "qwen4_35b_a3b": {
        "tok": 295,
        "type": "est",
        "src": "4.8 TB/s HBM3e 单路推算"
      },
      "qwen3_32b": {
        "tok": 158,
        "type": "est",
        "src": "4,800 GB/s HBM3e 推算（比 H100 快 ~1.4×）"
      },
      "qwen3_14b": {
        "tok": 290,
        "type": "est",
        "src": "4,800 GB/s HBM3e 单路推算"
      },
      "gpt_oss_120b": {
        "tok": 205,
        "type": "est",
        "src": "141GB 单卡全装入推算"
      }
    },
    "ratings": {
      "speed": 9.5,
      "capacity": 9.4,
      "efficiency": 8.7,
      "ecosystem": 10
    },
    "verdictZh": "算力与 H100 相同，但换装 141GB HBM3e + 4.8 TB/s 带宽（+43%），LLM 推理吞吐直接提升 1.4–1.9 倍！2026 年底云端租价已降至 $3.56–$5.35/小时，单卡即可扛下 70B–120B 生产服务。",
    "verdictEn": "Same compute die as H100 but 141GB HBM3e at 4.8 TB/s (+43% bandwidth) yields 1.4–1.9× faster LLM serving. Dec 2026 cloud rates sit at $3.56–$5.35/hr.",
    "prosZh": [
      "141GB 显存单卡就能装下 120B 级模型免跨卡通信",
      "云端现货极充足，vLLM/SGLang 调优最成熟",
      "比 H100 仅贵 ~20–25%，但推理速度高 ~40%"
    ],
    "prosEn": [
      "141GB fits 120B models on a single GPU without TP overhead",
      "Widely available across neoclouds with mature FP8 kernels",
      "~40% faster decode than H100 for ~20% higher hourly rate"
    ],
    "consZh": [
      "无硬件原生 FP4（落后于 B200 与 MI355X）",
      "8卡整机采购价高达 $320K–$420K"
    ],
    "consEn": [
      "Lacks native FP4 hardware (unlike B200/MI355X)",
      "8-GPU HGX server purchase costs $320K–$420K"
    ],
    "sourceUrl": "https://akash.network/the-bid/nvidia-h200-gpu-guide-2026-specs-benchmarks-pricing/",
    "peakTops": 3958,
    "peakLabelZh": "3.96 PFLOPS (FP8 稀疏)",
    "peakLabelEn": "3.96 PFLOPS (FP8 Sparse)",
    "fp8Tflops": 1979,
    "bf16Tflops": 989,
    "repDecode": {
      "tok": 310,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "4.8 TB/s HBM3e vLLM 单路推算"
    }
  },
  {
    "id": "nvidia-h100",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Hopper · FP8",
    "name": "NVIDIA H100 (SXM5 / PCIe)",
    "config": "80 GB HBM3 · 700W",
    "formFactorZh": "行业基准算力卡（二手与云端最普及）",
    "formFactorEn": "Industry Baseline GPU (SXM5 / PCIe)",
    "priceUsd": 30000,
    "hourlyUsd": 2.86,
    "isCloud": true,
    "globalPriceZh": "单卡 $25K–$36K",
    "globalPriceSubZh": "8卡 HGX ~$285K · 云租 $1.73–$4.39/时",
    "globalPriceEn": "$25K–$36K / card",
    "globalPriceSubEn": "Cloud $1.73–$4.39/hr (low $1.73)",
    "chinaPriceZh": "受限 · 渠道约 ¥22–¥28万",
    "chinaPriceSubZh": "海外云租 ≈ ¥13–¥32/时",
    "chinaPriceEn": "Restricted · Grey ¥220K+",
    "chinaPriceSubEn": "Offshore cloud ~¥13–¥32/hr",
    "memoryGb": 80,
    "bandwidthGbs": 3350,
    "computeFlops": "3.96 PFLOPS FP8 · 900 GB/s NVLink",
    "powerW": 700,
    "runtime": "CUDA / vLLM / SGLang / PyTorch",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 260,
        "type": "est",
        "src": "3.35 TB/s HBM3 vLLM 单路推算"
      },
      "qwen4_35b_a3b": {
        "tok": 245,
        "type": "est",
        "src": "3.35 TB/s HBM3 单路推算"
      },
      "qwen3_32b": {
        "tok": 112,
        "type": "est",
        "src": "3,350 GB/s HBM3 推算"
      },
      "qwen3_14b": {
        "tok": 225,
        "type": "est",
        "src": "3,350 GB/s HBM3 推算"
      },
      "gpt_oss_120b": {
        "tok": 148,
        "type": "est",
        "src": "80GB Q4 紧凑装入推算"
      }
    },
    "ratings": {
      "speed": 9.1,
      "capacity": 8.6,
      "efficiency": 8.4,
      "ecosystem": 10
    },
    "verdictZh": "AI 算力世界的“黄金锚点”。2026 年底随着 Blackwell 上量，H100 云端租价已卷到 $1.73–$3.20/小时，且拥有成熟的二级残值市场；80GB 跑 32B/70B 依然极其稳健。",
    "verdictEn": "The industry reference point. By late 2026, cloud rates fell to $1.73–$3.20/hr with deep software optimization and a liquid secondary resale market.",
    "prosZh": [
      "所有推理/训练框架默认优先适配，生态稳定性第一",
      "云端最低价已跌破 $2/小时，微调与实验成本大降",
      "二级市场流通性强，采购残值透明"
    ],
    "prosEn": [
      "Universal first-class support across every AI framework",
      "Neocloud rates dropped below $2–$3/hr in late 2026",
      "Liquid resale market lowers 3-year TCO"
    ],
    "consZh": [
      "80GB 显存跑 120B+ 模型需要多卡并行",
      "单卡零售价仍高达 $25K–$36K，个人/小团队租优于买"
    ],
    "consEn": [
      "80GB requires multi-GPU TP for 120B+ models",
      "$25K–$36K purchase price rarely beats renting for small teams"
    ],
    "sourceUrl": "https://www.thundercompute.com/blog/nvidia-h100-pricing",
    "peakTops": 3958,
    "peakLabelZh": "3.96 PFLOPS (FP8 稀疏)",
    "peakLabelEn": "3.96 PFLOPS (FP8 Sparse)",
    "fp8Tflops": 1979,
    "bf16Tflops": 989,
    "repDecode": {
      "tok": 260,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "3.35 TB/s HBM3 vLLM 单路推算"
    }
  },
  {
    "id": "nvidia-h20",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Hopper (CN) · FP8",
    "name": "NVIDIA H20 (中国合规特供)",
    "config": "96 GB / 141 GB HBM3 · 400W",
    "formFactorZh": "国内合规数据中心推理卡",
    "formFactorEn": "China-Compliant Inference Accelerator",
    "priceUsd": 13500,
    "hourlyUsd": 2,
    "isCloud": true,
    "globalPriceZh": "仅中国大陆供应",
    "globalPriceSubZh": "折合单卡约 $12K–$15K",
    "globalPriceEn": "China-Only SKU",
    "globalPriceSubEn": "~$12K–$15K eq. in 8× node",
    "chinaPriceZh": "国内折单卡 ¥8.5–¥11万",
    "chinaPriceSubZh": "国内算力云租 ≈ ¥12–¥20/时",
    "chinaPriceEn": "¥85K–¥110K / card",
    "chinaPriceSubEn": "China cloud ~¥12–¥20/hr",
    "memoryGb": 96,
    "bandwidthGbs": 4000,
    "computeFlops": "296 TFLOPS FP8 (算力阉割 · 带宽满血)",
    "powerW": 400,
    "runtime": "CUDA / vLLM / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 255,
        "type": "est",
        "src": "4.0 TB/s HBM3 带宽推算（Decode 极强）"
      },
      "qwen4_35b_a3b": {
        "tok": 240,
        "type": "est",
        "src": "4.0 TB/s HBM3 带宽推算"
      },
      "qwen3_32b": {
        "tok": 128,
        "type": "est",
        "src": "4,000 GB/s HBM3 带宽推算（高出 H100）"
      },
      "qwen3_14b": {
        "tok": 230,
        "type": "est",
        "src": "4,000 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 165,
        "type": "est",
        "src": "96GB–141GB HBM3 单卡装入推算"
      }
    },
    "ratings": {
      "speed": 9,
      "capacity": 9.1,
      "efficiency": 8.9,
      "ecosystem": 9.8
    },
    "verdictZh": "国内最经典的“偏科推理神卡”：虽然 FP8 算力大幅削减不适合预训练，但保留了高达 96GB–141GB HBM3 与 4.0 TB/s 超高带宽（甚至高于 H100 的 3.35 TB/s！），跑 DeepSeek / 千问 MoE 推理极香。",
    "verdictEn": "China’s unique inference specialist: heavily cut FP8 compute for training, yet keeps 96–141GB HBM3 at 4.0 TB/s (faster than H100’s 3.35 TB/s!)—making it stellar for MoE LLM decode.",
    "prosZh": [
      "4.0 TB/s 高带宽 + 96–141GB HBM3，天然契合 LLM 推理瓶颈",
      "原生完整 CUDA 生态，国内大厂与智算云存量极大",
      "400W 功耗比 H100 更低，国内云租价格亲民"
    ],
    "prosEn": [
      "4.0 TB/s HBM3 bandwidth beats H100 for memory-bound LLM decode",
      "Native CUDA stack widely available on China clouds",
      "Lower 400W TDP and competitive domestic rental rates"
    ],
    "consZh": [
      "长提示词 Prefill 与大规模训练算力明显受限",
      "受贸易政策波动影响，新增供应存在不确定性"
    ],
    "consEn": [
      "Weak prefill and training FLOPS compared to H100",
      "Supply subject to ongoing export policy shifts"
    ],
    "sourceUrl": "https://www.spheron.network/blog/nvidia-h200-china-shipment-2026/",
    "peakTops": 592,
    "peakLabelZh": "592 TFLOPS (FP8 稀疏)",
    "peakLabelEn": "592 TFLOPS (FP8 Sparse)",
    "fp8Tflops": 296,
    "bf16Tflops": 148,
    "repDecode": {
      "tok": 255,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "4.0 TB/s HBM3 带宽推算（Decode 极强）"
    }
  },
  {
    "id": "nvidia-l40s",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Ada Lovelace · FP8",
    "name": "NVIDIA L40S (PCIe)",
    "config": "48 GB GDDR6 ECC · 350W",
    "formFactorZh": "企业通用推理 / 多模态风冷卡",
    "formFactorEn": "Enterprise PCIe Inference & Rendering",
    "priceUsd": 9000,
    "hourlyUsd": 1.4,
    "isCloud": true,
    "globalPriceZh": "单卡 $8,500–$10,000",
    "globalPriceSubZh": "云租 $0.73–$2.28/时 (中位 $2.28)",
    "globalPriceEn": "$8,500–$10,000",
    "globalPriceSubEn": "Cloud $0.73–$2.28/hr (med $2.28)",
    "chinaPriceZh": "国内 ¥62,000–¥75,000",
    "chinaPriceSubZh": "国内云租 ≈ ¥5–¥12/时",
    "chinaPriceEn": "¥62K–¥75K",
    "chinaPriceSubEn": "China cloud ~¥5–¥12/hr",
    "memoryGb": 48,
    "bandwidthGbs": 864,
    "computeFlops": "1.46 PFLOPS FP8 · 无 NVLink",
    "powerW": 350,
    "runtime": "CUDA / vLLM / ComfyUI",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 135,
        "type": "est",
        "src": "864 GB/s GDDR6 推算（48GB 留足长上下文）"
      },
      "qwen4_35b_a3b": {
        "tok": 125,
        "type": "est",
        "src": "864 GB/s 推算"
      },
      "qwen3_32b": {
        "tok": 36,
        "type": "est",
        "src": "864 GB/s 推算"
      },
      "qwen3_14b": {
        "tok": 82,
        "type": "est",
        "src": "864 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "48 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.1,
      "capacity": 7.8,
      "efficiency": 8.5,
      "ecosystem": 9.8
    },
    "verdictZh": "标准 PCIe 机架里最省心的 48GB 推理卡：不用改机房供电，48GB ECC 显存能把 Qwen4-35B / Qwen3-32B 连带超长上下文全塞进去；云端最低 $0.73/时，比租 H100 便宜一半多。",
    "verdictEn": "Drop-in 48GB PCIe workhorse for standard servers. Easily holds 32B–35B models with huge context windows, renting from $0.73–$2.28/hr.",
    "prosZh": [
      "48GB ECC 显存，32B 模型长上下文无压力",
      "标准 PCIe 350W 风冷，国内与海外均有正规渠道",
      "云端租价亲民（最低 $0.73/时）"
    ],
    "prosEn": [
      "48GB ECC holds 32B models + long KV cache easily",
      "Standard 350W PCIe air-cooled deployment globally",
      "Affordable cloud rates starting around $0.73/hr"
    ],
    "consZh": [
      "864 GB/s 带宽低于 RTX 4090/5090，且无 NVLink",
      "买新卡单价偏高（¥6–7万）"
    ],
    "consEn": [
      "864 GB/s is slower than RTX 4090/5090 and lacks NVLink",
      "High new-card price (~$9K)"
    ],
    "sourceUrl": "https://gpucompare.com/price-index",
    "peakTops": 1466,
    "peakLabelZh": "1.47 PFLOPS (FP8 稀疏)",
    "peakLabelEn": "1.47 PFLOPS (FP8 Sparse)",
    "fp8Tflops": 733,
    "bf16Tflops": 366,
    "repDecode": {
      "tok": 135,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "864 GB/s GDDR6 推算（48GB 留足长上下文）"
    }
  },
  {
    "id": "nvidia-a100-80",
    "brand": "NVIDIA",
    "tier": "datacenter",
    "arch": "Ampere · BF16",
    "name": "NVIDIA A100 (80GB SXM4)",
    "config": "80 GB HBM2e · 400W",
    "formFactorZh": "经典高性价比 80GB 数据中心卡",
    "formFactorEn": "Budget 80GB Datacenter Veteran",
    "priceUsd": 14000,
    "hourlyUsd": 1.49,
    "isCloud": true,
    "globalPriceZh": "渠道/二手 $12K–$16K",
    "globalPriceSubZh": "云租 $0.64–$2.19/时 (中位 $2.19)",
    "globalPriceEn": "$12K–$16K (used)",
    "globalPriceSubEn": "Cloud $0.64–$2.19/hr (low $0.64)",
    "chinaPriceZh": "国内二手溢价高",
    "chinaPriceSubZh": "国内/海外云租 ≈ ¥5–¥12/时",
    "chinaPriceEn": "High Grey-Market Price",
    "chinaPriceSubEn": "Cloud ~¥5–¥12/hr",
    "memoryGb": 80,
    "bandwidthGbs": 2039,
    "computeFlops": "624 TFLOPS BF16 · 无原生 FP8/FP4",
    "powerW": 400,
    "runtime": "CUDA / vLLM / PyTorch",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 205,
        "type": "est",
        "src": "2,039 GB/s HBM2e 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 195,
        "type": "est",
        "src": "2,039 GB/s HBM2e 推算"
      },
      "qwen3_32b": {
        "tok": 74,
        "type": "est",
        "src": "2,039 GB/s HBM2e 推算"
      },
      "qwen3_14b": {
        "tok": 155,
        "type": "est",
        "src": "2,039 GB/s HBM2e 推算"
      },
      "gpt_oss_120b": {
        "tok": 112,
        "type": "est",
        "src": "80GB Q4 推算"
      }
    },
    "ratings": {
      "speed": 8.6,
      "capacity": 8.6,
      "efficiency": 8.3,
      "ecosystem": 9.4
    },
    "verdictZh": "2026 年最便宜的 80GB HBM 云端算力（最低 $0.64/时，常见 $1.49/时）！2,039 GB/s 带宽跑 Q4/BF16 推理依然很快，但要注意 Ampere 架构不支持原生 FP8/FP4，部分最新 2026 推理内核已优先面向 Hopper/Blackwell。",
    "verdictEn": "Cheapest way to rent 80GB HBM on cloud ($0.64–$2.19/hr). 2,039 GB/s remains fast for BF16/Q4, though Ampere lacks native FP8/FP4 kernels.",
    "prosZh": [
      "云端租价低至 H100 一半以下，学生与微调实验最划算",
      "80GB HBM2e + 2 TB/s 带宽依旧稳健"
    ],
    "prosEn": [
      "Rents at less than half of H100 rates",
      "80GB HBM2e at 2 TB/s still solid for LoRA & serving"
    ],
    "consZh": [
      "无原生 FP8/FP4 硬件支持，部分 2026 新内核不兼容 Ampere",
      "国内二手实体卡因管制存在明显溢价"
    ],
    "consEn": [
      "No native FP8/FP4; some new 2026 kernels skip Ampere",
      "China secondary card market heavily marked up"
    ],
    "sourceUrl": "https://gpucompare.com/price-index",
    "peakTops": 1248,
    "peakLabelZh": "1,248 TOPS (INT8 稀疏)",
    "peakLabelEn": "1,248 TOPS (INT8 Sparse)",
    "fp8Tflops": 0,
    "bf16Tflops": 312,
    "repDecode": {
      "tok": 205,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "2,039 GB/s HBM2e 推算"
    }
  },
  {
    "id": "amd-mi355x",
    "brand": "AMD",
    "tier": "datacenter",
    "arch": "CDNA 4 · FP4/FP6/FP8",
    "name": "AMD Instinct MI355X",
    "config": "288 GB HBM3e · 1400W",
    "formFactorZh": "AMD 旗舰数据中心卡（直面 B200）",
    "formFactorEn": "AMD Flagship Datacenter (vs. B200)",
    "priceUsd": 40000,
    "hourlyUsd": 7.4,
    "isCloud": true,
    "globalPriceZh": "OEM 整机交付",
    "globalPriceSubZh": "云租 $6.20–$8.60/时 (OCI 等)",
    "globalPriceEn": "OEM 8× Node",
    "globalPriceSubEn": "Cloud $6.20–$8.60/hr (OCI)",
    "chinaPriceZh": "受出口管制 · 无国行",
    "chinaPriceSubZh": "海外云租 ≈ ¥45–¥62/时",
    "chinaPriceEn": "Export Restricted",
    "chinaPriceSubEn": "Offshore cloud ~¥45–¥62/hr",
    "memoryGb": 288,
    "bandwidthGbs": 8000,
    "computeFlops": "CDNA 4 · 原生 FP4/FP6 · 288GB HBM3e",
    "powerW": 1400,
    "runtime": "ROCm / vLLM / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 365,
        "type": "est",
        "src": "8 TB/s HBM3e ROCm/vLLM 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 350,
        "type": "est",
        "src": "8 TB/s HBM3e + 原生 FP4 推算"
      },
      "qwen3_32b": {
        "tok": 235,
        "type": "est",
        "src": "8,000 GB/s HBM3e 推算"
      },
      "qwen3_14b": {
        "tok": 400,
        "type": "est",
        "src": "8,000 GB/s HBM3e 推算"
      },
      "gpt_oss_120b": {
        "tok": 285,
        "type": "est",
        "src": "288GB 单卡装下多份超大模型推算"
      }
    },
    "ratings": {
      "speed": 9.8,
      "capacity": 10,
      "efficiency": 7.8,
      "ecosystem": 8.6
    },
    "verdictZh": "AMD 正面硬刚 B200 的 CDNA 4 旗舰：单卡狂塞 288GB HBM3e（比 B200 多出 108GB！）+ 8 TB/s 带宽 + 原生 FP4/FP6，单卡就能轻松装下 Qwen3-235B 甚至超高并发大模型。",
    "verdictEn": "AMD’s CDNA 4 answer to B200: massive 288GB HBM3e (+108GB over B200) at 8 TB/s with native FP4/FP6, letting a single GPU hold giant models without sharding.",
    "prosZh": [
      "288GB HBM3e 行业单卡显存容量第一，减少跨卡通信开销",
      "8 TB/s 带宽 + 原生 FP4/FP6 对标 B200"
    ],
    "prosEn": [
      "288GB HBM3e leads single-GPU memory capacity",
      "Matches B200’s 8 TB/s bandwidth and adds native FP4/FP6"
    ],
    "consZh": [
      "1400W 极高功耗需液冷，2026 年底公开云租渠道仍较少（约 $6.2–$8.6/时）",
      "ROCm 生态长尾算子仍略追赶 CUDA"
    ],
    "consEn": [
      "1400W liquid-cooled TDP; limited cloud providers ($6.20–$8.60/hr)",
      "ROCm ecosystem still slightly behind CUDA on niche kernels"
    ],
    "sourceUrl": "https://gpucompare.com/gpu/amd-instinct-mi355x",
    "peakTops": 20132,
    "peakLabelZh": "20.1 PFLOPS (FP4 稀疏)",
    "peakLabelEn": "20.1 PFLOPS (FP4 Sparse)",
    "fp8Tflops": 5033,
    "bf16Tflops": 2517,
    "repDecode": {
      "tok": 365,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "8 TB/s HBM3e ROCm/vLLM 推算"
    }
  },
  {
    "id": "amd-mi325x",
    "brand": "AMD",
    "tier": "datacenter",
    "arch": "CDNA 3 · FP8",
    "name": "AMD Instinct MI325X",
    "config": "256 GB HBM3e · 1000W",
    "formFactorZh": "超大显存性价比数据中心卡（对标 H200）",
    "formFactorEn": "High-Capacity Inference (vs. H200)",
    "priceUsd": 25000,
    "hourlyUsd": 2.25,
    "isCloud": true,
    "globalPriceZh": "渠道参考 ~$22K–$28K",
    "globalPriceSubZh": "云租低至 $2.25/时 (2026-12)",
    "globalPriceEn": "~$22K–$28K / card",
    "globalPriceSubEn": "Cloud from $2.25/hr (Dec 2026)",
    "chinaPriceZh": "受出口管制 · 无国行",
    "chinaPriceSubZh": "海外云租 ≈ ¥16–¥32/时",
    "chinaPriceEn": "Export Restricted",
    "chinaPriceSubEn": "Offshore cloud ~¥16–¥32/hr",
    "memoryGb": 256,
    "bandwidthGbs": 6000,
    "computeFlops": "2.6 PFLOPS FP8 · 256GB HBM3e",
    "powerW": 1000,
    "runtime": "ROCm / vLLM / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 325,
        "type": "est",
        "src": "6.0 TB/s HBM3e vLLM 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 310,
        "type": "est",
        "src": "6.0 TB/s HBM3e 推算"
      },
      "qwen3_32b": {
        "tok": 185,
        "type": "est",
        "src": "6,000 GB/s HBM3e 推算"
      },
      "qwen3_14b": {
        "tok": 330,
        "type": "est",
        "src": "6,000 GB/s HBM3e 推算"
      },
      "gpt_oss_120b": {
        "tok": 235,
        "type": "est",
        "src": "256GB HBM3e 单卡充裕推算"
      }
    },
    "ratings": {
      "speed": 9.5,
      "capacity": 9.9,
      "efficiency": 8.6,
      "ecosystem": 8.6
    },
    "verdictZh": "数据中心推理隐藏性价比王者：256GB HBM3e + 6.0 TB/s 带宽在容量和带宽上全面压过 H200 (141GB / 4.8 TB/s)，2026 年底云端租价最低仅 $2.25/小时！跑 vLLM / SGLang 开源模型极其省钱。",
    "verdictEn": "Stealth datacenter value king: 256GB HBM3e + 6.0 TB/s beats H200 on both capacity and bandwidth while renting from just $2.25/hr in Dec 2026.",
    "prosZh": [
      "256GB + 6 TB/s 双项超过 H200，单卡轻松部署超大开源模型",
      "云端租价极具杀伤力（$2.25/时起），vLLM 推理性价比极高"
    ],
    "prosEn": [
      "Beats H200 in both memory (256GB) and bandwidth (6 TB/s)",
      "Aggressive cloud rates starting at $2.25/hr"
    ],
    "consZh": [
      "CDNA 3 不支持原生 FP4（需等 MI355X）",
      "部分闭源 CUDA 专属脚本需迁移至 ROCm"
    ],
    "consEn": [
      "No native FP4 (CDNA 3)",
      "CUDA-only scripts require ROCm ports"
    ],
    "sourceUrl": "https://gpus.io/en/gpus/mi325",
    "peakTops": 5220,
    "peakLabelZh": "5.22 PFLOPS (FP8 稀疏)",
    "peakLabelEn": "5.22 PFLOPS (FP8 Sparse)",
    "fp8Tflops": 2615,
    "bf16Tflops": 1307,
    "repDecode": {
      "tok": 325,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "6.0 TB/s HBM3e vLLM 推算"
    }
  },
  {
    "id": "amd-mi300x",
    "brand": "AMD",
    "tier": "datacenter",
    "arch": "CDNA 3 · FP8",
    "name": "AMD Instinct MI300X",
    "config": "192 GB HBM3 · 750W",
    "formFactorZh": "AMD 经典大显存数据中心卡（对标 H100）",
    "formFactorEn": "192GB HBM3 Workhorse (vs. H100)",
    "priceUsd": 18000,
    "hourlyUsd": 2.59,
    "isCloud": true,
    "globalPriceZh": "渠道参考 ~$15K–$20K",
    "globalPriceSubZh": "云租 $2.59–$4.05/时 (均值 $4.05)",
    "globalPriceEn": "~$15K–$20K / card",
    "globalPriceSubEn": "Cloud $2.59–$4.05/hr (mean $4.05)",
    "chinaPriceZh": "受出口管制 · 无国行",
    "chinaPriceSubZh": "海外云租 ≈ ¥19–¥30/时",
    "chinaPriceEn": "Export Restricted",
    "chinaPriceSubEn": "Offshore cloud ~¥19–¥30/hr",
    "memoryGb": 192,
    "bandwidthGbs": 5300,
    "computeFlops": "2.6 PFLOPS FP8 · 192GB HBM3",
    "powerW": 750,
    "runtime": "ROCm / vLLM / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 300,
        "type": "est",
        "src": "5.3 TB/s HBM3 vLLM 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 285,
        "type": "est",
        "src": "5.3 TB/s HBM3 推算"
      },
      "qwen3_32b": {
        "tok": 165,
        "type": "est",
        "src": "5,300 GB/s HBM3 推算"
      },
      "qwen3_14b": {
        "tok": 295,
        "type": "est",
        "src": "5,300 GB/s HBM3 推算"
      },
      "gpt_oss_120b": {
        "tok": 210,
        "type": "est",
        "src": "192GB 单卡推算"
      }
    },
    "ratings": {
      "speed": 9.3,
      "capacity": 9.8,
      "efficiency": 8.5,
      "ecosystem": 8.7
    },
    "verdictZh": "192GB 显存 + 5.3 TB/s 带宽让它在单卡推理容量上吊打 H100 (80GB)，DigitalOcean / Spheron 等云厂租价已稳定在 $2.59–$3.59/小时，非常适合开源大模型 API 托管。",
    "verdictEn": "192GB HBM3 at 5.3 TB/s dwarfs H100’s 80GB, renting around $2.59–$3.59/hr on DigitalOcean/Spheron for open-model serving.",
    "prosZh": [
      "192GB 显存是 H100 的 2.4 倍，免去多卡切分损耗",
      "vLLM / SGLang 对 MI300X 的 ROCm 优化在 2026 年已非常成熟"
    ],
    "prosEn": [
      "2.4× H100 memory eliminates multi-GPU sharding for 70B–120B",
      "Mature vLLM/SGLang ROCm optimization in 2026"
    ],
    "consZh": [
      "均值云租与 H100 接近，需挑便宜供应商",
      "无原生 FP4 支持"
    ],
    "consEn": [
      "Cloud rates vary widely by provider ($2.59 to $6.00/hr)",
      "No native FP4 support"
    ],
    "sourceUrl": "https://www.thundercompute.com/blog/amd-mi300x-pricing",
    "peakTops": 5220,
    "peakLabelZh": "5.22 PFLOPS (FP8 稀疏)",
    "peakLabelEn": "5.22 PFLOPS (FP8 Sparse)",
    "fp8Tflops": 2615,
    "bf16Tflops": 1307,
    "repDecode": {
      "tok": 300,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "5.3 TB/s HBM3 vLLM 推算"
    }
  },
  {
    "id": "huawei-ascend-910b",
    "brand": "Huawei",
    "tier": "datacenter",
    "arch": "Da Vinci · CANN",
    "name": "华为 昇腾 Ascend 910B",
    "config": "64 GB HBM2e · 350–400W",
    "formFactorZh": "国产自主数据中心算力主力",
    "formFactorEn": "China Domestic AI Accelerator",
    "priceUsd": 16500,
    "hourlyUsd": 1.8,
    "isCloud": true,
    "globalPriceZh": "仅国内 / 政企供应",
    "globalPriceSubZh": "无海外公开零售",
    "globalPriceEn": "China Domestic Only",
    "chinaPriceZh": "国内渠道约 ¥11–¥14万",
    "chinaPriceSubZh": "国产智算云 ≈ ¥8–¥16/时",
    "chinaPriceEn": "¥110K–¥140K",
    "chinaPriceSubEn": "China cloud ~¥8–¥16/hr",
    "memoryGb": 64,
    "bandwidthGbs": 1200,
    "computeFlops": "~320–400 TFLOPS FP16 · MindIE / vLLM-Ascend",
    "powerW": 380,
    "runtime": "CANN / MindIE / vLLM-Ascend",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 145,
        "type": "est",
        "src": "CANN / MindIE + 1.2 TB/s HBM 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 135,
        "type": "est",
        "src": "1.2 TB/s HBM 推算（多卡广泛用于国内千问/DS部署）"
      },
      "qwen3_32b": {
        "tok": 48,
        "type": "est",
        "src": "1,200 GB/s HBM 推算"
      },
      "qwen3_14b": {
        "tok": 102,
        "type": "est",
        "src": "1,200 GB/s HBM 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "单卡 64GB 需双卡并行"
      }
    },
    "ratings": {
      "speed": 8.2,
      "capacity": 8.2,
      "efficiency": 8.4,
      "ecosystem": 8.2
    },
    "verdictZh": "国内政企、运营商与国产大模型部署的主力底座（2026 年国内市场份额持续走高）。对千问 Qwen、DeepSeek 系列通过 MindIE / vLLM-Ascend 适配最快，适合需要 100% 国产合规供应链的国内企业。",
    "verdictEn": "Backbone of China’s domestic AI cloud deployments with fast day-one MindIE / vLLM-Ascend support for Qwen and DeepSeek models.",
    "prosZh": [
      "100% 国产合规供应链，国内云端算力补贴后租价极具优势",
      "对千问 Qwen 与 DeepSeek 推理引擎（MindIE）官方深度适配"
    ],
    "prosEn": [
      "Compliant domestic supply chain with competitive local cloud pricing",
      "First-class MindIE / vLLM-Ascend support for Qwen & DeepSeek"
    ],
    "consZh": [
      "CANN 工具链与 PyTorch/CUDA 生态仍有迁移学习成本",
      "单卡 64GB 与带宽弱于 H20/H200，超大模型依赖多卡互联"
    ],
    "consEn": [
      "CANN toolchain requires migration effort from CUDA",
      "64GB/card relies on multi-card nodes for 100B+ models"
    ],
    "sourceUrl": "https://www.spheron.network/blog/nvidia-h200-china-shipment-2026/",
    "peakTops": 800,
    "peakLabelZh": "800 TOPS (INT8 满血)",
    "peakLabelEn": "800 TOPS (INT8 Peak)",
    "fp8Tflops": 0,
    "bf16Tflops": 400,
    "repDecode": {
      "tok": 145,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "CANN / MindIE + 1.2 TB/s HBM 推算"
    }
  },
  {
    "id": "nvidia-rtx-pro-6000",
    "brand": "NVIDIA",
    "tier": "workstation",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA RTX PRO 6000 Blackwell",
    "config": "96 GB GDDR7 ECC · 600W",
    "formFactorZh": "单卡 96GB 工作站核弹",
    "formFactorEn": "96GB Single-Card Workstation Flagship",
    "priceUsd": 8499,
    "hourlyUsd": 1.5,
    "globalPriceZh": "国际参考 $8,499",
    "globalPriceSubZh": "云端 Spot 低至 $1.50/时",
    "globalPriceEn": "$8,499",
    "globalPriceSubEn": "Cloud spot from $1.50/hr",
    "chinaPriceZh": "国内渠道 ¥68,000–¥78,000",
    "chinaPriceSubZh": "工作站现货 / 代理商报价",
    "chinaPriceEn": "¥68K–¥78K",
    "chinaPriceSubEn": "China workstation channel",
    "memoryGb": 96,
    "bandwidthGbs": 1792,
    "computeFlops": "Blackwell FP4 · 96GB GDDR7 ECC",
    "powerW": 600,
    "runtime": "CUDA / vLLM / llama.cpp / TensorRT-LLM",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 245,
        "type": "est",
        "src": "与 RTX 5090 同 1,792 GB/s GDDR7 带宽推算"
      },
      "qwen4_35b_a3b": {
        "tok": 238,
        "type": "est",
        "src": "1,792 GB/s + 96GB 无需卸载推算"
      },
      "qwen3_32b": {
        "tok": 71,
        "type": "est",
        "src": "1,792 GB/s GDDR7 推算（对标 5090 实测 69.8 t/s）"
      },
      "qwen3_14b": {
        "tok": 145,
        "type": "est",
        "src": "1,792 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 135,
        "type": "est",
        "src": "96GB 单卡全装入 + 1,792 GB/s 推算"
      }
    },
    "ratings": {
      "speed": 9.7,
      "capacity": 9.2,
      "efficiency": 7,
      "ecosystem": 10
    },
    "verdictZh": "把 RTX 5090 的 1,792 GB/s 极速和 96GB 超大 ECC 显存合二为一！一张卡就能全显存高速跑 70B–120B 模型且不损失 Prefill，是专业工作室与预算充足的个人开发者终极单卡；云端 Spot 甚至低至 $1.50/时。",
    "verdictEn": "Combines RTX 5090’s 1,792 GB/s speed with 96GB ECC VRAM in one card—running 70B–120B models at discrete GPU speeds, or rentable from $1.50/hr spot.",
    "prosZh": [
      "96GB ECC + 1,792 GB/s 彻底打破 32GB 显存焦虑",
      "云端租价意外便宜（$1.50/时起），比买 $6,950 DGX Spark 更香"
    ],
    "prosEn": [
      "96GB ECC + 1,792 GB/s runs 120B models at full discrete speed",
      "Rents as low as $1.50/hr spot—crushing DGX Spark buy-vs-rent math"
    ],
    "consZh": [
      "单卡购买价高达 $8,499 / ~¥7万",
      "600W 高功耗需专业工作站电源与散热"
    ],
    "consEn": [
      "$8,499 upfront purchase cost",
      "600W workstation thermal/power envelope"
    ],
    "sourceUrl": "https://www.gpuhunter.io/model/qwen3-32b",
    "peakTops": 4000,
    "peakLabelZh": "4,000 TOPS (FP4 稀疏)",
    "peakLabelEn": "4,000 TOPS (FP4 Sparse)",
    "fp8Tflops": 1000,
    "bf16Tflops": 500,
    "repDecode": {
      "tok": 245,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "与 RTX 5090 同 1,792 GB/s GDDR7 带宽推算"
    }
  },
  {
    "id": "amd-radeon-ai-pro-r9700",
    "brand": "AMD",
    "tier": "workstation",
    "arch": "RDNA 4 · FP8/FP16",
    "name": "AMD Radeon AI PRO R9700",
    "config": "32 GB GDDR6 · 300W",
    "formFactorZh": "最便宜的全新 32GB 工作站独显",
    "formFactorEn": "Most Affordable New 32GB GPU",
    "priceUsd": 1299,
    "globalPriceZh": "国际首发 $1,299",
    "globalPriceSubZh": "2026-10 显存涨价后街价略涨",
    "globalPriceEn": "$1,299 MSRP",
    "globalPriceSubEn": "32GB RDNA 4 workstation card",
    "chinaPriceZh": "国内参考 ¥9,999–¥11,500",
    "chinaPriceSubZh": "瀚铠 / 撼讯等 AIB 涡轮版",
    "chinaPriceEn": "¥9,999–¥11,500",
    "chinaPriceSubEn": "China AIB blower editions",
    "memoryGb": 32,
    "bandwidthGbs": 640,
    "computeFlops": "Navi 48 XTW · 32GB GDDR6",
    "powerW": 300,
    "runtime": "ROCm / Vulkan / llama.cpp",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 125,
        "type": "est",
        "src": "640 GB/s RDNA 4 + llama.cpp 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 118,
        "type": "est",
        "src": "640 GB/s 32GB 全量装入推算"
      },
      "qwen3_32b": {
        "tok": 27.5,
        "type": "est",
        "src": "640 GB/s 带宽推算（快于 Strix Halo 2.4×）"
      },
      "qwen3_14b": {
        "tok": 64,
        "type": "est",
        "src": "640 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "32 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.2,
      "capacity": 7.4,
      "efficiency": 8.2,
      "ecosystem": 7.7
    },
    "verdictZh": "AMD 精准卡位的 32GB 性价比工作站卡！首发只要 $1,299（不到 RTX 5090 真实成交价的一半），32GB 显存刚好能全量吃下 Qwen4-35B、Gemma 4 31B 和 Qwen3-32B，且 300W 涡轮散热支持多卡插满机箱。",
    "verdictEn": "AMD’s razor-sharp 32GB value play at $1,299 MSRP (less than half of RTX 5090 street price). Fits Qwen4-35B, Gemma 4 31B, and Qwen3-32B completely in 32GB VRAM at 300W.",
    "prosZh": [
      "$1,299 就能买到全新 32GB 显存，解决 24GB 卡的爆显存痛点",
      "640 GB/s 带宽接近 M5 Max，速度是 AI Max+ 395 的 2.5 倍",
      "双槽涡轮 300W，极适合自己组双卡 64GB 工作站"
    ],
    "prosEn": [
      "Cheapest brand-new 32GB GPU ($1,299 MSRP)",
      "640 GB/s bandwidth is ~2.5× Strix Halo",
      "300W blower form factor scales cleanly to dual-GPU 64GB"
    ],
    "consZh": [
      "ROCm 生态仍略逊于 NVIDIA CUDA",
      "640 GB/s GDDR6 绝对速度远不如 RTX 5090 (1,792 GB/s)"
    ],
    "consEn": [
      "ROCm stack requires more care than CUDA",
      "640 GB/s trails RTX 5090’s 1,792 GB/s"
    ],
    "sourceUrl": "https://www.techpowerup.com/news-tags/Workstation%20GPU",
    "peakTops": 1531,
    "peakLabelZh": "1,531 TOPS (INT4 稀疏)",
    "peakLabelEn": "1,531 TOPS (INT4 Sparse)",
    "fp8Tflops": 383,
    "bf16Tflops": 191,
    "repDecode": {
      "tok": 125,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "640 GB/s RDNA 4 + llama.cpp 推算"
    }
  },
  {
    "id": "mac-studio-m5-ultra-256",
    "brand": "Apple",
    "tier": "workstation",
    "arch": "Apple M5 Ultra · MLX",
    "name": "Mac Studio M5 Ultra (256GB)",
    "config": "256 GB Unified · 1.2 TB/s",
    "formFactorZh": "静音桌面统一内存旗舰",
    "formFactorEn": "Flagship Silent Unified Desktop",
    "priceUsd": 9499,
    "globalPriceZh": "国际官价 $9,499",
    "globalPriceSubZh": "256GB / 1TB SSD (512GB 更高)",
    "globalPriceEn": "$9,499",
    "globalPriceSubEn": "256GB / 1TB SSD (Apple list)",
    "chinaPriceZh": "国行 ¥69,999 起",
    "chinaPriceSubZh": "Apple 中国官网参考",
    "chinaPriceEn": "¥69,999+",
    "chinaPriceSubEn": "Apple China official",
    "memoryGb": 256,
    "bandwidthGbs": 1200,
    "computeFlops": "80-Core GPU · 1.2 TB/s",
    "powerW": 200,
    "runtime": "Apple MLX / llama.cpp Metal",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 195,
        "type": "est",
        "src": "1.2 TB/s MLX 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 204,
        "type": "measured",
        "src": "LLMCheck 社区实测 (Qwen4-35B-A3B 4-bit)"
      },
      "qwen3_32b": {
        "tok": 48,
        "type": "est",
        "src": "1.2 TB/s 带宽推算"
      },
      "qwen3_14b": {
        "tok": 105,
        "type": "est",
        "src": "1.2 TB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 135,
        "type": "est",
        "src": "256GB + 1.2 TB/s MoE 推算"
      }
    },
    "ratings": {
      "speed": 9.4,
      "capacity": 9.9,
      "efficiency": 9.2,
      "ecosystem": 8.8
    },
    "verdictZh": "桌面单机算力与静音体验天花板：1.2 TB/s 带宽 + 256GB（可选 512GB）统一内存，社区实测 Qwen4-35B-A3B 达 204 tok/s，并可单机安静装下 235B+ 旗舰开源模型。",
    "verdictEn": "Single-box desktop ceiling: 1.2 TB/s + 256GB unified RAM hits 204 tok/s measured on Qwen4-35B-A3B and holds 235B+ frontier open models silently.",
    "prosZh": [
      "实测 Qwen4-35B-A3B 204 tok/s，统一内存速度第一",
      "256GB–512GB 可直接装下超大规模 MoE 模型",
      "200W 静音省心，零多卡驱动维护"
    ],
    "prosEn": [
      "204 tok/s measured on Qwen4-35B-A3B",
      "256GB–512GB holds frontier open models locally",
      "200W silent turnkey operation"
    ],
    "consZh": [
      "$9,499 / ~¥7万定价极高，个人购入成本陡峭",
      "无原生 CUDA/NVFP4 训练栈"
    ],
    "consEn": [
      "Steep $9,499 price (+$4,400 over M5 Max)",
      "No CUDA/NVFP4 training stack"
    ],
    "sourceUrl": "https://llmcheck.net/compare/mac-studio-m5-max-128gb-vs-mac-studio-m5-ultra-256gb/",
    "peakTops": 220,
    "peakLabelZh": "~220 TOPS (GPU+NPU)",
    "peakLabelEn": "~220 TOPS (GPU+NPU)",
    "fp8Tflops": 0,
    "bf16Tflops": 110,
    "repDecode": {
      "tok": 195,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "1.2 TB/s MLX 推算"
    }
  },
  {
    "id": "mac-studio-m5-max-128",
    "brand": "Apple",
    "tier": "workstation",
    "arch": "Apple M5 Max · MLX",
    "name": "Mac Studio M5 Max (128GB)",
    "config": "128 GB Unified · 614 GB/s",
    "formFactorZh": "2026 最均衡 128GB 桌面 AI 主机",
    "formFactorEn": "Best All-Round 128GB Local AI Desktop",
    "priceUsd": 5099,
    "globalPriceZh": "国际官价 $5,099",
    "globalPriceSubZh": "128GB / 512GB SSD (2026-11)",
    "globalPriceEn": "$5,099",
    "globalPriceSubEn": "128GB / 512GB SSD (Apple list)",
    "chinaPriceZh": "国行 ¥36,999 起",
    "chinaPriceSubZh": "Apple 中国官网 / 教育优惠更低",
    "chinaPriceEn": "¥36,999+",
    "chinaPriceSubEn": "Apple China official",
    "memoryGb": 128,
    "bandwidthGbs": 614,
    "computeFlops": "40-Core GPU · 614 GB/s",
    "powerW": 120,
    "runtime": "Apple MLX / llama.cpp Metal",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 128,
        "type": "est",
        "src": "614 GB/s MLX 推算（高于 M4 Max 实测 113.3 t/s）"
      },
      "qwen4_35b_a3b": {
        "tok": 130,
        "type": "measured",
        "src": "LLMCheck 社区实测 (4-bit; Q8 实测 80.3–96.1 t/s)"
      },
      "qwen3_32b": {
        "tok": 25.5,
        "type": "est",
        "src": "614 GB/s 带宽推算"
      },
      "qwen3_14b": {
        "tok": 58,
        "type": "est",
        "src": "614 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 74,
        "type": "est",
        "src": "128GB + 614 GB/s MoE 推算"
      }
    },
    "ratings": {
      "speed": 8.6,
      "capacity": 9.2,
      "efficiency": 9.6,
      "ecosystem": 8.8
    },
    "verdictZh": "128GB 阵营综合体验之王：614 GB/s 带宽是 AI Max+ 395 与 DGX Spark 的两倍以上，社区实测 Qwen4-35B-A3B 达 130 tok/s，静音低功耗，比 $6,950 的 DGX Spark 既便宜又快。",
    "verdictEn": "Best all-around 128GB desktop: 614 GB/s doubles Strix Halo and DGX Spark, measuring 130 tok/s on Qwen4-35B-A3B in near silence for $1,850 less than DGX Spark.",
    "prosZh": [
      "实测 Qwen4-35B-A3B 130 t/s (4-bit) / 96 t/s (Q8 MTP)",
      "614 GB/s 带宽兼顾 128GB 容量与流畅体验",
      "静音低功耗，MLX 对国产千问/DS 适配极快"
    ],
    "prosEn": [
      "130 tok/s measured on Qwen4-35B-A3B 4-bit",
      "614 GB/s doubles Strix Halo / DGX Spark decode speed",
      "Silent 120W desk box with top MLX support"
    ],
    "consZh": [
      "$5,099 / ¥3.7万起售价仍高于 Strix Halo 395",
      "无 CUDA，长提示词 Prefill 弱于 RTX 5090"
    ],
    "consEn": [
      "Costs ~$1,600 more than AI Max+ 395",
      "No CUDA; slower long-context prefill than RTX 5090"
    ],
    "sourceUrl": "https://llmcheck.net/compare/mac-studio-m5-max-128gb-vs-mac-studio-m5-ultra-256gb/",
    "peakTops": 112,
    "peakLabelZh": "~112 TOPS (GPU+NPU)",
    "peakLabelEn": "~112 TOPS (GPU+NPU)",
    "fp8Tflops": 0,
    "bf16Tflops": 56,
    "repDecode": {
      "tok": 128,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "614 GB/s MLX 推算（高于 M4 Max 实测 113.3 t/s）"
    }
  },
  {
    "id": "mac-studio-m4-max-128",
    "brand": "Apple",
    "tier": "workstation",
    "arch": "Apple M4 Max · MLX",
    "name": "Mac Studio M4 Max (128GB)",
    "config": "128 GB Unified · 546 GB/s",
    "formFactorZh": "官翻 / 降价高性价比 128GB Mac",
    "formFactorEn": "Value Prev-Gen 128GB Mac",
    "priceUsd": 3899,
    "globalPriceZh": "官翻/渠道 ~$3,899",
    "globalPriceSubZh": "原发售价 $3,499–$3,999",
    "globalPriceEn": "~$3,899 (refurb)",
    "globalPriceSubEn": "Saves ~$1,200 vs M5 Max",
    "chinaPriceZh": "国内 ¥27,999–¥30,999",
    "chinaPriceSubZh": "官翻 / 电商渠道参考",
    "chinaPriceEn": "¥28K–¥31K",
    "chinaPriceSubEn": "China refurb / channel",
    "memoryGb": 128,
    "bandwidthGbs": 546,
    "computeFlops": "40-Core GPU · 546 GB/s",
    "powerW": 115,
    "runtime": "Apple MLX / Ollama",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 113.3,
        "type": "measured",
        "src": "Ollama Q4_K_M · llm-speed.com 社区实测 (Qwen3-Coder 30B)"
      },
      "qwen4_35b_a3b": {
        "tok": 112,
        "type": "est",
        "src": "546 GB/s 带宽推算（对标 M5 Max 130 t/s）"
      },
      "qwen3_32b": {
        "tok": 22,
        "type": "est",
        "src": "546 GB/s 推算（Q8 实测 ~10 t/s）"
      },
      "qwen3_14b": {
        "tok": 51,
        "type": "est",
        "src": "546 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 64,
        "type": "est",
        "src": "546 GB/s MoE 推算"
      }
    },
    "ratings": {
      "speed": 8.3,
      "capacity": 9.2,
      "efficiency": 9.5,
      "ecosystem": 8.8
    },
    "verdictZh": "M5 Max 上市后最值得捡漏的 128GB 静音主机：546 GB/s 仅比 M5 Max 慢约 11%，Ollama 实测 Qwen3-Coder 30B 达 113.3 t/s，省下近一万元人民币预算。",
    "verdictEn": "Stealth Apple value pick: 546 GB/s trails M5 Max by only ~11% while measuring 113.3 tok/s on Qwen3-Coder 30B for ~$1,200 less.",
    "prosZh": [
      "实测 Qwen3-Coder 30B 113.3 t/s，比 395 带宽高两倍",
      "比 M5 Max 省约 $1,200 / ¥9,000"
    ],
    "prosEn": [
      "113.3 tok/s measured on Qwen3-Coder 30B",
      "Saves ~$1,200 vs M5 Max with minor speed loss"
    ],
    "consZh": [
      "全新库存逐渐退市，需留意官翻机",
      "无 CUDA"
    ],
    "consEn": [
      "Transitioning to refurb/secondary supply",
      "No CUDA"
    ],
    "sourceUrl": "https://llm-speed.com/buying-guide/best-mac-for-llms",
    "peakTops": 72,
    "peakLabelZh": "~72 TOPS (GPU+NPU)",
    "peakLabelEn": "~72 TOPS (GPU+NPU)",
    "fp8Tflops": 0,
    "bf16Tflops": 36,
    "repDecode": {
      "tok": 113.3,
      "type": "measured",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "Ollama Q4_K_M · llm-speed.com 社区实测 (Qwen3-Coder 30B)"
    }
  },
  {
    "id": "amd-ai-max-395",
    "brand": "AMD",
    "tier": "workstation",
    "arch": "Strix Halo · RDNA 3.5",
    "name": "AMD Ryzen AI Max+ 395 (128GB)",
    "config": "128 GB LPDDR5X · Radeon 8060S",
    "formFactorZh": "2L 迷你主机（GMKtec / 铭凡 / 零刻）",
    "formFactorEn": "2L Mini-PC (GMKtec / Minisforum)",
    "priceUsd": 3499,
    "globalPriceZh": "首发 $2,000 → 现 $3,499",
    "globalPriceSubZh": "2026-12 内存大涨后最低价",
    "globalPriceEn": "$3,499 (was $2,000)",
    "globalPriceSubEn": "Dec 2026 lowest 128GB retail",
    "chinaPriceZh": "国内 ¥14,999–¥24,999",
    "chinaPriceSubZh": "国补/深圳整机厂现货价差较大",
    "chinaPriceEn": "¥15K–¥25K",
    "chinaPriceSubEn": "Shenzhen OEM direct pricing",
    "memoryGb": 128,
    "bandwidthGbs": 256,
    "computeFlops": "126 TOPS · 40 CU RDNA 3.5",
    "powerW": 120,
    "runtime": "Vulkan / RADV · ROCm / llama.cpp",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 86.1,
        "type": "measured",
        "src": "llama-server Q4_K_M · visorcraft (Vulkan llama-bench 98.5–100 t/s)"
      },
      "qwen4_35b_a3b": {
        "tok": 78,
        "type": "est",
        "src": "基于 Strix Halo ~215 GB/s 实测带宽推算"
      },
      "qwen3_32b": {
        "tok": 11.3,
        "type": "measured",
        "src": "llama-server Q4_K_M · visorcraft 实测稠密 32B"
      },
      "qwen3_14b": {
        "tok": 24,
        "type": "est",
        "src": "215 GB/s 实测带宽推算"
      },
      "gpt_oss_120b": {
        "tok": 53.7,
        "type": "measured",
        "src": "AMD HF 定时基准 / visorcraft 实测 53.4–53.7 t/s"
      }
    },
    "ratings": {
      "speed": 7.4,
      "capacity": 9.2,
      "efficiency": 8.8,
      "ecosystem": 7.5
    },
    "verdictZh": "128GB 统一内存的地板价之王（深圳迷你主机生态极其丰富）。跑 MoE 极其惊艳（Qwen3-30B-A3B 实测 86–100 t/s、gpt-oss-120b 实测 53.7 t/s），但实际带宽仅 ~215 GB/s，跑 32B 稠密仅 11.3 t/s，建议 Linux 下优先使用 Vulkan/RADV 后端。",
    "verdictEn": "Cheapest 128GB unified-memory entry. MoE flies (86–100 t/s on Qwen3-30B-A3B, 53.7 t/s on gpt-oss-120b), while dense 32B crawls at 11.3 t/s due to ~215 GB/s real bandwidth.",
    "prosZh": [
      "目前买得到的最便宜 128GB 整机，国内迷你主机选择极多",
      "实测 gpt-oss-120b (53.7 t/s) 几乎追平双倍价格的 DGX Spark",
      "x86 架构可自由加装大容量 NVMe 与双 10G 网口"
    ],
    "prosEn": [
      "Lowest-cost 128GB turnkey machine; rich Shenzhen mini-PC lineup",
      "Matches $6,950 DGX Spark on gpt-oss-120b (53.7 vs 55.3 t/s)",
      "Upgradable x86 NVMe storage and dual 10GbE"
    ],
    "consZh": [
      "实测有效带宽 ~215 GB/s，稠密 32B/70B 与长提示词 Prefill 偏慢",
      "2026 下半年 LPDDR5X 涨价导致整机比首发贵了不少"
    ],
    "consEn": [
      "~215 GB/s real bandwidth bottlenecks dense models & prefill",
      "2026 RAM surge pushed street price well above launch MSRP"
    ],
    "sourceUrl": "https://www.reddit.com/r/LocalLLaMA/comments/1tvadbd/direct_1000_ts_on_strix_halo_with_qwen3_30ba3b/",
    "peakTops": 126,
    "peakLabelZh": "126 AI TOPS (平台总算力)",
    "peakLabelEn": "126 AI TOPS (Platform)",
    "fp8Tflops": 0,
    "bf16Tflops": 60,
    "repDecode": {
      "tok": 86.1,
      "type": "measured",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "llama-server Q4_K_M · visorcraft (Vulkan llama-bench 98.5–100 t/s)"
    }
  },
  {
    "id": "nvidia-dgx-spark",
    "brand": "NVIDIA",
    "tier": "workstation",
    "arch": "Grace Blackwell GB10 · FP4",
    "name": "NVIDIA DGX Spark (GB10)",
    "config": "128 GB LPDDR5X · 240W",
    "formFactorZh": "桌面 CUDA 开发机 · 200Gb ConnectX",
    "formFactorEn": "Desktop CUDA Box · 200Gb ConnectX",
    "priceUsd": 6950,
    "globalPriceZh": "首发 $3,999 → 现 $6,950",
    "globalPriceSubZh": "2026-10 官方大幅涨价",
    "globalPriceEn": "$6,950 (was $3,999)",
    "globalPriceSubEn": "Official list hiked Oct 2026",
    "chinaPriceZh": "国内参考 ¥49,900+",
    "chinaPriceSubZh": "渠道/代理商供货周期较长",
    "chinaPriceEn": "¥49,900+",
    "chinaPriceSubEn": "China channel / OEM",
    "memoryGb": 128,
    "bandwidthGbs": 273,
    "computeFlops": "1 PFLOP FP4 (Sparse) · 200Gb ConnectX",
    "powerW": 240,
    "runtime": "CUDA sm_121 / NVFP4 / SGLang",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 95,
        "type": "est",
        "src": "273 GB/s + NVFP4 推算（Qwen3.6-35B 实测 120 t/s）"
      },
      "qwen4_35b_a3b": {
        "tok": 65.8,
        "type": "measured",
        "src": "GPUwerk 原始实测日志 (2026-12-13, Qwen4 35B)"
      },
      "qwen3_32b": {
        "tok": 14.5,
        "type": "est",
        "src": "273 GB/s 稠密上限（SGLang NVFP4 27B 实测 34–38 t/s）"
      },
      "qwen3_14b": {
        "tok": 31,
        "type": "est",
        "src": "273 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 55.3,
        "type": "measured",
        "src": "GPUwerk 原始实测日志 (2026-12-13)"
      }
    },
    "ratings": {
      "speed": 7.5,
      "capacity": 9.2,
      "efficiency": 7.4,
      "ecosystem": 9.6
    },
    "verdictZh": "涨价到 $6,950 后单机性价比争议最大：实测 Qwen4-35B 为 65.8 t/s、gpt-oss-120b 为 55.3 t/s，单机速度远不如便宜 $1,850 的 Mac Studio M5 Max。它唯一不可替代之处是「CUDA + NVFP4 + 200Gb ConnectX 多台高速互联」。",
    "verdictEn": "Hard to justify at $6,950 for solo chat (65.8 t/s on Qwen4-35B, 55.3 t/s on gpt-oss-120b). Buy only for native CUDA/NVFP4 + 200Gb ConnectX multi-node clustering.",
    "prosZh": [
      "原生 CUDA + NVFP4 + 1 PFLOP FP4 Prefill 算力",
      "200Gb ConnectX 可 2–3 台真高速互联跑 DeepSeek V4.1"
    ],
    "prosEn": [
      "Native CUDA, NVFP4, and strong FP4 prefill compute",
      "200Gb ConnectX enables true multi-box tensor parallelism"
    ],
    "consZh": [
      "$6,950 定价严重溢价（同预算够租 ~4,600 小时 RTX PRO 6000）",
      "273 GB/s 带宽限制单机生成速度"
    ],
    "consEn": [
      "$6,950 buys ~4,600 hours of RTX PRO 6000 cloud rental",
      "273 GB/s caps single-user decode speed"
    ],
    "sourceUrl": "https://gpuwerk.com/docs/benchmarks/",
    "peakTops": 1000,
    "peakLabelZh": "1,000 TOPS (1P FP4)",
    "peakLabelEn": "1,000 TOPS (1P FP4)",
    "fp8Tflops": 250,
    "bf16Tflops": 125,
    "repDecode": {
      "tok": 95,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "273 GB/s + NVFP4 推算（Qwen3.6-35B 实测 120 t/s）"
    }
  },
  {
    "id": "mac-mini-m4-pro-64",
    "brand": "Apple",
    "tier": "workstation",
    "arch": "Apple M4 Pro · MLX",
    "name": "Mac Mini M4 Pro (64GB)",
    "config": "64 GB Unified · 273 GB/s",
    "formFactorZh": "巴掌大 60W 静音个人 AI 盒子",
    "formFactorEn": "Palm-Sized 60W Silent AI Box",
    "priceUsd": 2199,
    "globalPriceZh": "国际官价 $2,199",
    "globalPriceSubZh": "64GB 统一内存配置",
    "globalPriceEn": "$2,199",
    "globalPriceSubEn": "64GB unified config",
    "chinaPriceZh": "国行 ¥16,499",
    "chinaPriceSubZh": "教育优惠 / 国补可至 ¥14K 左右",
    "chinaPriceEn": "¥16,499",
    "chinaPriceSubEn": "Apple China official",
    "memoryGb": 64,
    "bandwidthGbs": 273,
    "computeFlops": "20-Core GPU · 273 GB/s",
    "powerW": 60,
    "runtime": "Apple MLX / Ollama",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 78,
        "type": "est",
        "src": "273 GB/s MLX 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 72,
        "type": "est",
        "src": "273 GB/s MLX 推算"
      },
      "qwen3_32b": {
        "tok": 11.8,
        "type": "est",
        "src": "273 GB/s 稠密带宽推算"
      },
      "qwen3_14b": {
        "tok": 26,
        "type": "est",
        "src": "273 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "64 GB 内存不足"
      }
    },
    "ratings": {
      "speed": 7.2,
      "capacity": 8.1,
      "efficiency": 9.8,
      "ecosystem": 8.8
    },
    "verdictZh": "跟 $6,950 的 DGX Spark 一样的 273 GB/s 带宽，但价格不到三分之一！60W 静音极省电，适合 7×24 放桌角挂 Qwen4-35B / Qwen3-30B-A3B 当私人编码助手与智能家居大脑。",
    "verdictEn": "Same 273 GB/s bandwidth as DGX Spark at under a third of the price. Ultra-quiet 60W box for 24/7 Qwen3/Qwen4 30B-MoE local agents.",
    "prosZh": [
      "极小体积 + 60W 功耗，适合 24 小时常开",
      "64GB 足够同时跑 30B-MoE + 语音识别 + IDE"
    ],
    "prosEn": [
      "Tiny 60W silent box for always-on personal AI",
      "64GB holds 30B-MoE + ASR + IDE comfortably"
    ],
    "consZh": [
      "64GB 无法运行 120B 级大模型",
      "稠密 32B 仅 ~11–12 t/s"
    ],
    "consEn": [
      "64GB cannot fit 120B models",
      "Dense 32B runs ~11–12 tok/s"
    ],
    "sourceUrl": "https://www.apple.com/mac-mini/",
    "peakTops": 54,
    "peakLabelZh": "~54 TOPS (GPU+NPU)",
    "peakLabelEn": "~54 TOPS (GPU+NPU)",
    "fp8Tflops": 0,
    "bf16Tflops": 18,
    "repDecode": {
      "tok": 78,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "273 GB/s MLX 推算"
    }
  },
  {
    "id": "nvidia-rtx-5090",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA RTX 5090 / 5090 D",
    "config": "32 GB GDDR7 · 575W",
    "formFactorZh": "消费级卡皇（国内合规版 5090 D）",
    "formFactorEn": "Consumer Flagship (China: 5090 D)",
    "priceUsd": 1999,
    "globalPriceZh": "国际首发 $1,999",
    "globalPriceSubZh": "2026 街价普遍溢价至 $2,500–$3,500",
    "globalPriceEn": "$1,999 MSRP",
    "globalPriceSubEn": "2026 street $2,500–$3,500",
    "chinaPriceZh": "5090D 首发 ¥16,499",
    "chinaPriceSubZh": "2026-12 电商行情 ¥26,000–¥34,000",
    "chinaPriceEn": "¥16,499 MSRP (5090D)",
    "chinaPriceSubEn": "Dec 2026 street ¥26K–¥34K",
    "memoryGb": 32,
    "bandwidthGbs": 1792,
    "computeFlops": "3,352 AI TOPS (5090D 2,375 TOPS)",
    "powerW": 575,
    "runtime": "CUDA / llama.cpp / vLLM / ComfyUI",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 243,
        "type": "measured",
        "src": "llama.cpp Q4_K_M · WillItRunAI / Hardware Corner (pp: 7,093 t/s)"
      },
      "qwen4_35b_a3b": {
        "tok": 235,
        "type": "est",
        "src": "按 RTX 5090 实测 Qwen3-30B-A3B 带宽推算"
      },
      "qwen3_32b": {
        "tok": 69.8,
        "type": "measured",
        "src": "llama.cpp Q4_K_M · llm-speed.com (比 4090 快 61%)"
      },
      "qwen3_14b": {
        "tok": 148,
        "type": "est",
        "src": "1,792 GB/s GDDR7 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "32 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 9.8,
      "capacity": 6.8,
      "efficiency": 6,
      "ecosystem": 9.8
    },
    "verdictZh": "32GB 内毫无悬念的速度之王！实测 Qwen3-32B 达 69.8 t/s、Qwen3-30B-A3B 达 243 t/s、Gemma 4 31B 全显存畅跑。注意：国行特供 RTX 5090 D 保留完整 32GB/1,792 GB/s（推理速度几乎无损），仅缩减部分 FP4 AI TOPS，且 2026 年底溢价依然严重。",
    "verdictEn": "Undisputed sub-32GB speed monster: 69.8 tok/s measured on Qwen3-32B (+61% vs 4090) and ~243 tok/s on Qwen3-30B-A3B. China’s 5090 D keeps full 32GB / 1,792 GB/s bandwidth.",
    "prosZh": [
      "1,792 GB/s GDDR7 带宽，单卡 32B 与 Prefill 速度断层第一",
      "32GB 显存完美解决 4090 跑 31B–35B 长上下文爆显存问题",
      "国行 5090 D 保留满血 32GB 显存与 1,792 GB/s 带宽"
    ],
    "prosEn": [
      "1,792 GB/s dominates dense 32B and prompt prefill",
      "32GB fits 31B–35B models with generous context headroom",
      "Full CUDA, native FP4, and ComfyUI support"
    ],
    "consZh": [
      "全球与国内实际成交价均严重高于首发 MSRP",
      "575W 高功耗，且单卡装不下 70B+ 模型"
    ],
    "consEn": [
      "Heavy retail markup over $1,999 / ¥16,499 MSRP",
      "575W draw; 32GB cannot hold 70B+ models"
    ],
    "sourceUrl": "https://llm-speed.com/m/qwen3-32b",
    "peakTops": 3352,
    "peakLabelZh": "3,352 TOPS (5090D: 2,375)",
    "peakLabelEn": "3,352 TOPS (5090D: 2,375)",
    "fp8Tflops": 838,
    "bf16Tflops": 419,
    "repDecode": {
      "tok": 243,
      "type": "measured",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "llama.cpp Q4_K_M · WillItRunAI / Hardware Corner (pp: 7,093 t/s)"
    }
  },
  {
    "id": "nvidia-rtx-5080",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA RTX 5080",
    "config": "16 GB GDDR7 · 360W",
    "formFactorZh": "高端消费级独显（16GB 上限）",
    "formFactorEn": "High-End Consumer GPU (16GB Cap)",
    "priceUsd": 999,
    "globalPriceZh": "国际首发 $999",
    "globalPriceSubZh": "2026 渠道溢价明显 ($1,300–$1,800)",
    "globalPriceEn": "$999 MSRP",
    "globalPriceSubEn": "2026 street $1,300–$1,800",
    "chinaPriceZh": "国行首发 ¥8,299",
    "chinaPriceSubZh": "2026-12 行情 ¥9,500–¥12,500+",
    "chinaPriceEn": "¥8,299 MSRP",
    "chinaPriceSubEn": "Dec 2026 street ¥9.5K–¥12.5K",
    "memoryGb": 16,
    "bandwidthGbs": 960,
    "computeFlops": "1,801 AI TOPS · 960 GB/s",
    "powerW": 360,
    "runtime": "CUDA / llama.cpp / ComfyUI",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足全量装入（部分卸载 CPU 掉速严重）"
      },
      "qwen4_35b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 需重度依赖 n-gram/CPU 卸载"
      },
      "qwen3_32b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足（需 ≥20GB）"
      },
      "qwen3_14b": {
        "tok": 92,
        "type": "est",
        "src": "960 GB/s GDDR7 全显存推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "16 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.7,
      "capacity": 4.5,
      "efficiency": 7.4,
      "ecosystem": 9.7
    },
    "verdictZh": "游戏强卡，但跑本地大模型卡在 16GB 显存非常尴尬：960 GB/s 带宽跑 8B–14B 极快（~92 t/s），却刚好装不下 30B-MoE / 32B 黄金甜点档。如果专买来跑本地 LLM，同预算不如买二手 24GB RTX 4090/3090 或 AMD R9700 32GB。",
    "verdictEn": "Fast 960 GB/s gaming card held back by 16GB VRAM for local LLMs: flies on 14B (~92 t/s) but misses the 30B–35B sweet spot. Buy 24GB/32GB cards if LLM is your priority.",
    "prosZh": [
      "960 GB/s GDDR7 + 原生 FP4，跑 14B 模型与生图视频极快",
      "国行正规售后，360W 功耗比 5090 温和得多"
    ],
    "prosEn": [
      "960 GB/s + FP4 makes 8B–14B and image gen very fast",
      "Manageable 360W power envelope"
    ],
    "consZh": [
      "16GB 显存成最大硬伤，无法全显存装下 30B–35B 热门模型",
      "2026 年渠道溢价较高，AI 显存性价比偏低"
    ],
    "consEn": [
      "16GB VRAM misses 30B–35B models",
      "Poor VRAM-per-dollar with 2026 retail markups"
    ],
    "sourceUrl": "https://www.ithome.com/0/827/998.htm",
    "peakTops": 1801,
    "peakLabelZh": "1,801 TOPS (FP4 稀疏)",
    "peakLabelEn": "1,801 TOPS (FP4 Sparse)",
    "fp8Tflops": 450,
    "bf16Tflops": 225,
    "repDecode": {
      "tok": 92,
      "type": "est",
      "labelZh": "14B 稠密推理",
      "labelEn": "14B Dense Decode",
      "src": "960 GB/s GDDR7 全显存推算"
    }
  },
  {
    "id": "nvidia-rtx-5070-ti",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA RTX 5070 Ti",
    "config": "16 GB GDDR7 · 300W",
    "formFactorZh": "中高端 16GB 甜点独显",
    "formFactorEn": "Mid-High 16GB Sweet-Spot GPU",
    "priceUsd": 749,
    "globalPriceZh": "国际首发 $749",
    "globalPriceSubZh": "2026-12 海外已回落至近首发价",
    "globalPriceEn": "$749 MSRP",
    "globalPriceSubEn": "Back near $749 street (Dec 2026)",
    "chinaPriceZh": "国行首发 ¥6,299",
    "chinaPriceSubZh": "2026-12 最低 ¥7,999（仍溢价 ¥1,700）",
    "chinaPriceEn": "¥6,299 MSRP",
    "chinaPriceSubEn": "Dec 2026 China low ¥7,999",
    "memoryGb": 16,
    "bandwidthGbs": 896,
    "computeFlops": "1,406 AI TOPS · 896 GB/s",
    "powerW": 300,
    "runtime": "CUDA / llama.cpp / ComfyUI",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足全量装入"
      },
      "qwen4_35b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_32b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_14b": {
        "tok": 86,
        "type": "est",
        "src": "896 GB/s GDDR7 推算（Gemma 4 小模型实测 137.7 t/s）"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "16 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.5,
      "capacity": 4.5,
      "efficiency": 8.1,
      "ecosystem": 9.7
    },
    "verdictZh": "16GB 档位比 RTX 5080 更划算的选择：同样 16GB GDDR7 且带宽高达 896 GB/s（达 5080 的 93%！），海外已回归 $749 首发价，国内最低约 ¥7,999。适合 14B 本地助手 + 4K 游戏 + ComfyUI。",
    "verdictEn": "Smarter buy than RTX 5080 in the 16GB tier: 896 GB/s delivers 93% of 5080’s bandwidth and returned to $749 MSRP overseas (¥7,999 in China).",
    "prosZh": [
      "896 GB/s 带宽直逼 RTX 5080，便宜一大截",
      "Gemma 4 轻量版实测达 137.7 t/s，300W 发热可控"
    ],
    "prosEn": [
      "93% of RTX 5080’s bandwidth at a much lower price",
      "Measured 137.7 tok/s on smaller Gemma 4 runs"
    ],
    "consZh": [
      "同样受限于 16GB 显存，跑不了 30B+ 全量显存",
      "国内市场仍有约 ¥1,700 溢价"
    ],
    "consEn": [
      "Same 16GB VRAM ceiling as RTX 5080",
      "Still ~¥1,700 above MSRP in China"
    ],
    "sourceUrl": "https://llamaperf.com/model/gemma-4",
    "peakTops": 1406,
    "peakLabelZh": "1,406 TOPS (FP4 稀疏)",
    "peakLabelEn": "1,406 TOPS (FP4 Sparse)",
    "fp8Tflops": 351,
    "bf16Tflops": 176,
    "repDecode": {
      "tok": 86,
      "type": "est",
      "labelZh": "14B 稠密推理",
      "labelEn": "14B Dense Decode",
      "src": "896 GB/s GDDR7 推算（Gemma 4 小模型实测 137.7 t/s）"
    }
  },
  {
    "id": "nvidia-rtx-5060-ti-16",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Blackwell · FP4/FP8",
    "name": "NVIDIA RTX 5060 Ti (16GB)",
    "config": "16 GB GDDR7 · 180W",
    "formFactorZh": "入门 16GB 低功耗 AI 显卡",
    "formFactorEn": "Entry 16GB Low-Power AI GPU",
    "priceUsd": 429,
    "globalPriceZh": "国际首发 $429",
    "globalPriceSubZh": "2026 实际街价约 $480–$570",
    "globalPriceEn": "$429 MSRP",
    "globalPriceSubEn": "2026 street $480–$570",
    "chinaPriceZh": "国行首发 ¥3,599",
    "chinaPriceSubZh": "2026-12 最低 ¥4,199",
    "chinaPriceEn": "¥3,599 MSRP",
    "chinaPriceSubEn": "Dec 2026 China low ¥4,199",
    "memoryGb": 16,
    "bandwidthGbs": 448,
    "computeFlops": "759 AI TOPS · 180W",
    "powerW": 180,
    "runtime": "CUDA / llama.cpp / Ollama",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足全量装入"
      },
      "qwen4_35b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_32b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_14b": {
        "tok": 44,
        "type": "est",
        "src": "448 GB/s GDDR7 推算（Gemma 4 小模型实测 95.2 t/s）"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "16 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 7.4,
      "capacity": 4.5,
      "efficiency": 9,
      "ecosystem": 9.6
    },
    "verdictZh": "预算 ¥4,000 出头最省电的全新 16GB CUDA 入门卡（仅 180W）。能流畅跑 Qwen3-8B/14B 与 Flux/SD 生图，适合学生党与个人轻度本地 AI（切记一定要买 16GB 版，别买 8GB 版）。",
    "verdictEn": "Best entry-level 180W 16GB CUDA card around $480 / ¥4,199. Smooth on Qwen3-8B/14B and image gen—always choose the 16GB SKU over 8GB.",
    "prosZh": [
      "180W 低功耗，普通 550W 电源直接升级无需换机箱",
      "全新 16GB + 原生 FP4，新手跑 8B–14B 与生图无门槛"
    ],
    "prosEn": [
      "180W drops into any existing PC",
      "Affordable 16GB VRAM + CUDA/FP4 for 8B–14B models"
    ],
    "consZh": [
      "128-bit 位宽仅 448 GB/s，速度只有 5070 Ti 一半",
      "无法装下 30B+ 模型"
    ],
    "consEn": [
      "128-bit / 448 GB/s is half of 5070 Ti’s bandwidth",
      "Cannot hold 30B+ models"
    ],
    "sourceUrl": "https://llamaperf.com/model/gemma-4",
    "peakTops": 759,
    "peakLabelZh": "759 TOPS (FP4 稀疏)",
    "peakLabelEn": "759 TOPS (FP4 Sparse)",
    "fp8Tflops": 190,
    "bf16Tflops": 95,
    "repDecode": {
      "tok": 44,
      "type": "est",
      "labelZh": "14B 稠密推理",
      "labelEn": "14B Dense Decode",
      "src": "448 GB/s GDDR7 推算（Gemma 4 小模型实测 95.2 t/s）"
    }
  },
  {
    "id": "nvidia-rtx-4090",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Ada Lovelace · FP8",
    "name": "NVIDIA RTX 4090 / 4090 D",
    "config": "24 GB GDDR6X · 450W",
    "formFactorZh": "上一代 24GB 守门员（二手主力）",
    "formFactorEn": "Prev-Gen 24GB Workhorse",
    "priceUsd": 1850,
    "globalPriceZh": "原首发 $1,599",
    "globalPriceSubZh": "2026 二手/渠道约 $1,750–$2,100",
    "globalPriceEn": "$1,599 MSRP",
    "globalPriceSubEn": "2026 used $1,750–$2,100",
    "chinaPriceZh": "原国行 ¥12,999",
    "chinaPriceSubZh": "2026-12 二手/渠道 ¥13,500–¥16,000",
    "chinaPriceEn": "¥12,999 MSRP",
    "chinaPriceSubEn": "Dec 2026 used ¥13.5K–¥16K",
    "memoryGb": 24,
    "bandwidthGbs": 1008,
    "computeFlops": "1,321 AI TOPS · 1,008 GB/s",
    "powerW": 450,
    "runtime": "CUDA / llama.cpp / vLLM",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 83.4,
        "type": "measured",
        "src": "llama.cpp Q4_K_M · llamaperf 社区实测 (短上下文可达 130+ t/s)"
      },
      "qwen4_35b_a3b": {
        "tok": 132,
        "type": "est",
        "src": "24GB 需配合 n-gram 卸载；带宽推算"
      },
      "qwen3_32b": {
        "tok": 43.4,
        "type": "measured",
        "src": "llama.cpp Q4_K_M · llm-speed.com (5090 比其快 61%)"
      },
      "qwen3_14b": {
        "tok": 96,
        "type": "est",
        "src": "1,008 GB/s 推算（Gemma 4 小模型实测 149.6 t/s）"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "24 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.8,
      "capacity": 5.8,
      "efficiency": 6.4,
      "ecosystem": 9.7
    },
    "verdictZh": "1,008 GB/s 带宽在 2026 年依然能打（实测 Qwen3-32B 43.4 t/s），24GB 刚好卡进 Qwen3-30B-A3B 与 Qwen3-32B Q4；但面对 2026 年底新出的 31B–35B 长上下文模型已略显局促，二手溢价偏高。",
    "verdictEn": "1,008 GB/s stays strong (43.4 tok/s measured on Qwen3-32B), neatly fitting Qwen3-30B-A3B and Qwen3-32B Q4, though 24GB is tight for 31B–35B at long context.",
    "prosZh": [
      "1,008 GB/s 带宽远胜所有 256 GB/s 迷你主机",
      "24GB 正好跨越 30B-MoE / 32B 门槛，CUDA 驱动最稳"
    ],
    "prosEn": [
      "1,008 GB/s easily beats 256 GB/s mini-PCs",
      "24GB clears the Qwen3 30B/32B Q4 threshold"
    ],
    "consZh": [
      "二手价仍高于当年首发价，需防矿卡/改卡",
      "无原生 Blackwell FP4，24GB 跑 16K+ 上下文吃紧"
    ],
    "consEn": [
      "Used price still sits above original MSRP",
      "Tight KV cache headroom on 31B–35B models"
    ],
    "sourceUrl": "https://llm-speed.com/m/qwen3-32b",
    "peakTops": 1321,
    "peakLabelZh": "1,321 TOPS (FP8 稀疏)",
    "peakLabelEn": "1,321 TOPS (FP8 Sparse)",
    "fp8Tflops": 660,
    "bf16Tflops": 330,
    "repDecode": {
      "tok": 83.4,
      "type": "measured",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "llama.cpp Q4_K_M · llamaperf 社区实测 (短上下文可达 130+ t/s)"
    }
  },
  {
    "id": "nvidia-rtx-3090",
    "brand": "NVIDIA",
    "tier": "consumer",
    "arch": "Ampere · BF16",
    "name": "NVIDIA RTX 3090 (二手神卡)",
    "config": "24 GB GDDR6X · 350W",
    "formFactorZh": "最低价 24GB CUDA 性价比神卡",
    "formFactorEn": "Lowest-Cost 24GB CUDA King (Used)",
    "priceUsd": 820,
    "globalPriceZh": "原首发 $1,499",
    "globalPriceSubZh": "2026 二手价约 $750–$900",
    "globalPriceEn": "$1,499 MSRP",
    "globalPriceSubEn": "2026 used $750–$900",
    "chinaPriceZh": "国内二手 ¥5,500–¥6,800",
    "chinaPriceSubZh": "极客组双卡 48GB 最省钱方案",
    "chinaPriceEn": "¥5,500–¥6,800 (used)",
    "chinaPriceSubEn": "Top budget 2× 48GB DIY pick",
    "memoryGb": 24,
    "bandwidthGbs": 936,
    "computeFlops": "285 TFLOPS FP16 · 936 GB/s",
    "powerW": 350,
    "runtime": "CUDA / llama.cpp / Ollama",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 72,
        "type": "measured",
        "src": "HN / LocalLLaMA 实测 Qwen3-Coder 30B 约 ~70 t/s"
      },
      "qwen4_35b_a3b": {
        "tok": 110,
        "type": "est",
        "src": "936 GB/s + n-gram 卸载推算"
      },
      "qwen3_32b": {
        "tok": 38,
        "type": "est",
        "src": "936 GB/s 带宽推算（略低于 4090）"
      },
      "qwen3_14b": {
        "tok": 85,
        "type": "est",
        "src": "936 GB/s 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "单卡 24GB 不足（需 3–4 卡）"
      }
    },
    "ratings": {
      "speed": 8.3,
      "capacity": 5.8,
      "efficiency": 6.2,
      "ecosystem": 9.2
    },
    "verdictZh": "本地 AI 圈永远的“性价比神卡”：¥6,000 左右就能买到 24GB 显存 + 936 GB/s 带宽 + 完整 CUDA！实测 Qwen3-Coder 30B 约 70 t/s，花 ¥1.2 万组双卡 48GB 几乎是个人玩 70B 成本最低的方案（仅需注意二手成色与无 FP8/FP4）。",
    "verdictEn": "Forever local-AI budget legend: ~$820 used buys 24GB VRAM + 936 GB/s + CUDA, hitting ~70 tok/s on Qwen3-Coder 30B. Two cards give 48GB under $1,700.",
    "prosZh": [
      "每美元 24GB 显存与带宽性价比无敌",
      "实测 936 GB/s 跑 Qwen3 30B/32B 依然飞快，支持 NVLink 双卡"
    ],
    "prosEn": [
      "Unbeatable used 24GB VRAM & 936 GB/s per dollar",
      "Supports dual-card NVLink for 48GB DIY rigs"
    ],
    "consZh": [
      "仅有二手卡，需仔细排查矿卡显存温度与散热垫老化",
      "无原生 FP8/FP4，长上下文 Prefill 慢于 4090/5090"
    ],
    "consEn": [
      "Used market only; watch thermal pads and VRAM wear",
      "No FP8/FP4; slower prompt prefill than Ada/Blackwell"
    ],
    "sourceUrl": "https://hn.nuxt.dev/item/47363754",
    "peakTops": 285,
    "peakLabelZh": "285 TOPS (INT8 稀疏)",
    "peakLabelEn": "285 TOPS (INT8 Sparse)",
    "fp8Tflops": 0,
    "bf16Tflops": 142,
    "repDecode": {
      "tok": 72,
      "type": "measured",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "HN / LocalLLaMA 实测 Qwen3-Coder 30B 约 ~70 t/s"
    }
  },
  {
    "id": "amd-rx-7900-xtx",
    "brand": "AMD",
    "tier": "consumer",
    "arch": "RDNA 3 · FP16",
    "name": "AMD Radeon RX 7900 XTX",
    "config": "24 GB GDDR6 · 355W",
    "formFactorZh": "全新高性价比 24GB A 卡",
    "formFactorEn": "Value 24GB Consumer AMD GPU",
    "priceUsd": 850,
    "globalPriceZh": "原首发 $999",
    "globalPriceSubZh": "2026 街价约 $820–$920",
    "globalPriceEn": "$999 MSRP",
    "globalPriceSubEn": "2026 street ~$850",
    "chinaPriceZh": "原国行 ¥7,999",
    "chinaPriceSubZh": "2026-12 渠道约 ¥6,500–¥7,500",
    "chinaPriceEn": "¥7,999 MSRP",
    "chinaPriceSubEn": "Dec 2026 street ¥6.5K–¥7.5K",
    "memoryGb": 24,
    "bandwidthGbs": 960,
    "computeFlops": "123 TFLOPS FP16 · 960 GB/s",
    "powerW": 355,
    "runtime": "ROCm / Vulkan / llama.cpp",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 120,
        "type": "est",
        "src": "960 GB/s Vulkan/ROCm 推算"
      },
      "qwen4_35b_a3b": {
        "tok": 112,
        "type": "est",
        "src": "960 GB/s + n-gram 卸载推算"
      },
      "qwen3_32b": {
        "tok": 39,
        "type": "est",
        "src": "960 GB/s 带宽推算"
      },
      "qwen3_14b": {
        "tok": 88,
        "type": "est",
        "src": "960 GB/s 推算（Gemma 4 小模型实测 142.8 t/s）"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "24 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 8.3,
      "capacity": 5.8,
      "efficiency": 6.8,
      "ecosystem": 7.8
    },
    "verdictZh": "不想赌二手 RTX 3090 又买不起 4090/5090？7900 XTX 用 ¥7,000 左右提供全新 24GB + 960 GB/s 带宽，实测 Gemma 4 达 142.8 t/s，Linux 下配合 Vulkan / ROCm 跑 llama.cpp 相当稳。",
    "verdictEn": "Prefer brand-new warranty over used RTX 3090? RX 7900 XTX delivers 24GB + 960 GB/s around $850, measuring 142.8 tok/s on Gemma 4 runs under llama.cpp.",
    "prosZh": [
      "约 ¥7,000 即可入手全新 24GB + 960 GB/s 显存带宽",
      "llama.cpp Vulkan 后端开箱即用，实测 Gemma 4 142.8 t/s"
    ],
    "prosEn": [
      "Brand-new 24GB + 960 GB/s around $850",
      "Measured 142.8 tok/s on Gemma 4 via llama.cpp"
    ],
    "consZh": [
      "生图（ComfyUI）与训练工具链生态仍弱于 NVIDIA CUDA",
      "24GB 面对 32B 长上下文略紧"
    ],
    "consEn": [
      "ComfyUI & fine-tuning workflows trail CUDA",
      "24GB tight for long-context 32B models"
    ],
    "sourceUrl": "https://llamaperf.com/model/gemma-4",
    "peakTops": 490,
    "peakLabelZh": "490 TOPS (INT8)",
    "peakLabelEn": "490 TOPS (INT8)",
    "fp8Tflops": 0,
    "bf16Tflops": 123,
    "repDecode": {
      "tok": 120,
      "type": "est",
      "labelZh": "30B MoE 推理",
      "labelEn": "30B MoE Decode",
      "src": "960 GB/s Vulkan/ROCm 推算"
    }
  },
  {
    "id": "amd-rx-9070-xt",
    "brand": "AMD",
    "tier": "consumer",
    "arch": "RDNA 4 · FP8/FP16",
    "name": "AMD Radeon RX 9070 XT",
    "config": "16 GB GDDR6 · 304W",
    "formFactorZh": "RDNA 4 中端主力独显（对标 5070 Ti）",
    "formFactorEn": "RDNA 4 Mainstream GPU (vs. 5070 Ti)",
    "priceUsd": 599,
    "globalPriceZh": "国际首发 $599",
    "globalPriceSubZh": "性价比压制溢价 5070 Ti",
    "globalPriceEn": "$599 MSRP",
    "globalPriceSubEn": "Strong value vs 5070 Ti",
    "chinaPriceZh": "国行首发 ¥4,999",
    "chinaPriceSubZh": "2026-12 行情约 ¥5,199–¥5,799",
    "chinaPriceEn": "¥4,999 MSRP",
    "chinaPriceSubEn": "Dec 2026 street ¥5.2K–¥5.8K",
    "memoryGb": 16,
    "bandwidthGbs": 640,
    "computeFlops": "Navi 48 XTX · 640 GB/s · RDNA 4 AI",
    "powerW": 304,
    "runtime": "ROCm / Vulkan / llama.cpp",
    "benchmarks": {
      "qwen3_30b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足全量装入"
      },
      "qwen4_35b_a3b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_32b": {
        "tok": 0,
        "type": "oom",
        "src": "16GB 显存不足"
      },
      "qwen3_14b": {
        "tok": 62,
        "type": "est",
        "src": "640 GB/s GDDR6 推算"
      },
      "gpt_oss_120b": {
        "tok": 0,
        "type": "oom",
        "src": "16 GB VRAM 不足"
      }
    },
    "ratings": {
      "speed": 7.9,
      "capacity": 4.5,
      "efficiency": 8,
      "ecosystem": 7.7
    },
    "verdictZh": "¥5,000 价位段游戏 + 轻量本地 AI 的高性价比选择（比国内 ¥7,999 的 RTX 5070 Ti 便宜近 ¥2,500）。RDNA 4 新增更强 AI 矩阵单元，跑 8B–14B 模型很顺，但 16GB 上限不适合 30B+。",
    "verdictEn": "High-value $599 / ¥4,999 RDNA 4 GPU undercutting China’s ¥7,999 RTX 5070 Ti. Great for gaming + 8B–14B local AI, though capped at 16GB VRAM.",
    "prosZh": [
      "国行约 ¥5,200 比同档 N 卡便宜两千多元",
      "RDNA 4 新架构大幅强化 AI 矩阵计算与能效"
    ],
    "prosEn": [
      "Significantly cheaper than RTX 5070 Ti in China & globally",
      "Improved RDNA 4 AI accelerators and efficiency"
    ],
    "consZh": [
      "16GB 显存装不下 30B+ 模型",
      "ROCm Windows/Linux 生态仍不如 CUDA 省心"
    ],
    "consEn": [
      "16GB VRAM cap excludes 30B+ models",
      "ROCm ecosystem trails CUDA"
    ],
    "sourceUrl": "https://www.techpowerup.com/news-tags/AIC",
    "peakTops": 1557,
    "peakLabelZh": "1,557 TOPS (INT4 稀疏)",
    "peakLabelEn": "1,557 TOPS (INT4 Sparse)",
    "fp8Tflops": 389,
    "bf16Tflops": 195,
    "repDecode": {
      "tok": 62,
      "type": "est",
      "labelZh": "14B 稠密推理",
      "labelEn": "14B Dense Decode",
      "src": "640 GB/s GDDR6 推算"
    }
  }
];

export const AI_MODELS = [
  {
    "id": "claude-opus-5-6",
    "name": "Claude Opus 5.6",
    "org": "Anthropic",
    "origin": "global",
    "weights": "closed",
    "released": "2026-12-21",
    "aaIndex": 64.8,
    "coding": 96,
    "reasoning": 94,
    "arenaElo": 1452,
    "inputPrice": 4,
    "outputPrice": 20,
    "blendedPrice": 8,
    "context": "1M",
    "paramsZh": "闭源旗舰 · 文本/图像",
    "paramsEn": "Proprietary Flagship · Text/Vision",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "综合智力 #1 · 编程 Agent 冠军",
    "skillBadgeEn": "#1 Intelligence · #1 Coding Agent",
    "verdictZh": "2026 年 12 月 21 日发布即以 64.8 分登顶 Artificial Analysis Intelligence Index v5.1。在真实软件工程编程、复杂多步 Agent 与知识工作全面领先，且 $4/$20 的定价仅为 GPT-6.3 Astra ($8/$40) 的一半。",
    "verdictEn": "Launched Dec 21, 2026 to take #1 overall on Artificial Analysis Intelligence Index v5.1 (64.8). Leads agentic coding at half GPT-6.3 Astra’s token price ($4/$20 vs $8/$40).",
    "prosZh": [
      "AA Index v5.1 总榜第一 (64.8)，领先第二名 3.2 分",
      "价格仅 GPT-6.3 Astra / Fable 5.2 的一半 ($4/$20)",
      "1M 上下文 + 低成本 Prompt Cache"
    ],
    "prosEn": [
      "#1 on AA Intelligence Index v5.1 (64.8)",
      "Half the token price of GPT-6.3 Astra ($4/$20)",
      "1M context window with cheap cache reads"
    ],
    "consZh": [
      "不支持原生音频与视频直入（仅文本+图像）",
      "闭源无法私有化部署"
    ],
    "consEn": [
      "Text + image input only (no native audio/video)",
      "Proprietary API only"
    ],
    "sourceUrl": "https://artificialanalysis.ai/models/claude-opus-5-6"
  },
  {
    "id": "claude-fable-5-2",
    "name": "Claude Fable 5.2",
    "org": "Anthropic",
    "origin": "global",
    "weights": "closed",
    "released": "2026-11",
    "aaIndex": 61.6,
    "coding": 91,
    "reasoning": 93,
    "arenaElo": 1441,
    "inputPrice": 8,
    "outputPrice": 40,
    "blendedPrice": 16,
    "context": "1M",
    "paramsZh": "闭源超旗舰 · 知识工作专精",
    "paramsEn": "Proprietary Ultra · Knowledge Work",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "Arena 知识工作 #1 · 深度分析",
    "skillBadgeEn": "#1 Arena Knowledge · Deep Writing",
    "verdictZh": "AA Index v5.1 总榜第二 (61.6)，同时以 1,441 分位居 Arena 知识工作榜首、ARC-AGI-2 达 93.8%。擅长深度研究、金融/法务长文档综合与高质量写作，但 $8/$40 单价偏高。",
    "verdictEn": "#2 on AA Index v5.1 (61.6) and #1 on Arena Knowledge Work (1,441) with 93.8% ARC-AGI-2. Excels at deep synthesis, though pricey at $8/$40.",
    "prosZh": [
      "Arena 盲测知识工作排名第一 (1,441)",
      "复杂文档综合与长篇写作质感极佳"
    ],
    "prosEn": [
      "#1 on Arena Knowledge Work (1,441)",
      "Top-tier analytical writing & synthesis"
    ],
    "consZh": [
      "$8/$40 处于最高价位档，高频 Agent 账单高昂",
      "编码性价比已被新发布的 Opus 5.6 超越"
    ],
    "consEn": [
      "Expensive $8/$40 pricing tier",
      "Opus 5.6 now beats it on coding at half the price"
    ],
    "sourceUrl": "https://artificialanalysis.ai/models/claude-fable-5-2"
  },
  {
    "id": "gpt-6-3-astra",
    "name": "GPT-6.3 Astra",
    "org": "OpenAI",
    "origin": "global",
    "weights": "closed",
    "released": "2026-12-11",
    "aaIndex": 61.5,
    "coding": 93,
    "reasoning": 97,
    "arenaElo": 1438,
    "inputPrice": 8,
    "outputPrice": 40,
    "blendedPrice": 16,
    "context": "1.05M",
    "paramsZh": "闭源旗舰 · 文本/图/音/视频全模态",
    "paramsEn": "Proprietary Flagship · Omni Multimodal",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "科学推理 #1 · ARC-AGI-2 95.8%",
    "skillBadgeEn": "#1 Science & ARC-AGI-2 · Long Agent",
    "verdictZh": "OpenAI 2026 年 12 月 11 日发布的最新旗舰：AA Index v5.1 达 61.5，ARC-AGI-2 飙至 95.8%、Terminal-Bench-Science 达 78.9% 均列榜首；首次支持原生音视频直入与数小时持久自主 Agent 模式。",
    "verdictEn": "OpenAI’s Dec 11, 2026 flagship: 61.5 AA v5.1, #1 ARC-AGI-2 (95.8%), and 78.9% Terminal-Bench-Science. Adds native audio/video input and Persistent multi-hour agent mode.",
    "prosZh": [
      "ARC-AGI-2 (95.8%) 与科学推理综合第一",
      "支持 128K 单次超长输出与原生音频/视频理解",
      "Persistent 模式适合跨小时自主工程任务"
    ],
    "prosEn": [
      "Leads ARC-AGI-2 (95.8%) and Terminal-Bench-Science (78.9%)",
      "128K max output + native audio/video input",
      "Persistent mode built for multi-hour autonomous tasks"
    ],
    "consZh": [
      "$8/$40 高定价（比 Opus 5.6 贵一倍，比 Gemini 4 Neon 贵 2.7 倍）",
      "闭源 API，国内直连需合规中转"
    ],
    "consEn": [
      "Premium $8/$40 pricing (2× Opus 5.6)",
      "Proprietary API only"
    ],
    "sourceUrl": "https://artificialanalysis.ai/models/gpt-6-3-astra"
  },
  {
    "id": "claude-sonnet-5-6",
    "name": "Claude Sonnet 5.6",
    "org": "Anthropic",
    "origin": "global",
    "weights": "closed",
    "released": "2026-12-21",
    "aaIndex": 59.1,
    "coding": 92,
    "reasoning": 87,
    "arenaElo": 1418,
    "inputPrice": 2,
    "outputPrice": 10,
    "blendedPrice": 4,
    "context": "1M",
    "paramsZh": "闭源高速主力 · 自适应思考",
    "paramsEn": "Proprietary Workhorse · Adaptive Thinking",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "主力开发性价比王 · $2/$10",
    "skillBadgeEn": "Best Daily Coding Workhorse · $2/$10",
    "verdictZh": "与 Opus 5.6 同期发布的高频主力型号，AA Index v5.1 拿到 59.1（并列第四），价格下探至 $2/$10 并自带 1M 上下文与自适应思考，是绝大多数团队日常 IDE 编程与企业工作流的默认选择。",
    "verdictEn": "Scores 59.1 on AA Index v5.1 (tied #4) at $2/$10 per 1M tokens with 1M context and adaptive thinking—the default production choice for daily coding & enterprise agents.",
    "prosZh": [
      "59.1 高分仅售 $2/$10，性价比碾压上一代旗舰",
      "响应快、延迟低，IDE 与自动化流水线首选"
    ],
    "prosEn": [
      "59.1 AA v5.1 score at $2/$10 pricing",
      "Fast latency tailored for high-volume IDE & agent loops"
    ],
    "consZh": [
      "极限难题仍略逊于 Opus 5.6 / GPT-6.3 Astra",
      "闭源不可本地部署"
    ],
    "consEn": [
      "Trails Opus 5.6 on hardest frontier tasks",
      "Closed weights"
    ],
    "sourceUrl": "https://artificialanalysis.ai/models/claude-sonnet-5-6"
  },
  {
    "id": "gemini-4-neon",
    "name": "Gemini 4 Neon",
    "org": "Google DeepMind",
    "origin": "global",
    "weights": "closed",
    "released": "2026-11",
    "aaIndex": 59.1,
    "coding": 89,
    "reasoning": 92,
    "arenaElo": 1426,
    "inputPrice": 3,
    "outputPrice": 15,
    "blendedPrice": 6,
    "context": "1.05M",
    "paramsZh": "闭源全模态 · 文/图/音/视频直入",
    "paramsEn": "Proprietary Omni · Text/Image/Audio/Video",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "全模态视频理解 #1 · 95% 缓存折扣",
    "skillBadgeEn": "#1 Native Video/Audio · 95% Cache Cut",
    "verdictZh": "AA Index v5.1 以 59.1 并列第四，Terminal-Bench-Science 达 70.5%，定价 $3/$15（比 GPT-6.3 Astra 便宜 63%，缓存读取仅 $0.15/1M）。唯一同时原生打通 1M 上下文 + 长视频/音频理解的一线性价比旗舰。",
    "verdictEn": "Tied #4 on AA Index v5.1 (59.1) at $3/$15 (63% cheaper than GPT-6.3 Astra, $0.15 cached input). Unmatched native 1M-context video, audio, image, and document processing.",
    "prosZh": [
      "原生支持长视频、音频、图像与 1.05M 文档混合输入",
      "输入价 $3/1M 且缓存读低至 $0.15/1M（95% 折扣）"
    ],
    "prosEn": [
      "Native text, image, audio & video across 1.05M context",
      "63% cheaper input than GPT-6.3 Astra with 95% cache discount"
    ],
    "consZh": [
      "单次最大输出 65K 少于 Astra 的 128K",
      "闭源模型"
    ],
    "consEn": [
      "65K output cap vs Astra’s 128K",
      "Proprietary"
    ],
    "sourceUrl": "https://vandatateam.com/ai-model-benchmarks/compare/gemini-4-neon-vs-gpt-6-3-astra"
  },
  {
    "id": "gpt-6-1-sol",
    "name": "GPT-6.1 Sol",
    "org": "OpenAI",
    "origin": "global",
    "weights": "closed",
    "released": "2026-10",
    "aaIndex": 52,
    "coding": 85,
    "reasoning": 86,
    "arenaElo": 1395,
    "inputPrice": 2.5,
    "outputPrice": 12.5,
    "blendedPrice": 5,
    "context": "1M",
    "paramsZh": "闭源均衡主力 · 稳定输出",
    "paramsEn": "Proprietary Mid-Tier · Balanced",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "稳健通用主力 · 结构化调用",
    "skillBadgeEn": "Balanced All-Rounder · Tool Calling",
    "verdictZh": "AA Index v5.1 稳定在 52.0，适合已绑定 OpenAI 生态、但预算不想上到 $8/$40 Astra 的生产系统，工具调用与 JSON 结构化稳定性成熟。",
    "verdictEn": "Scores 52.0 on AA Index v5.1—OpenAI’s balanced production workhorse for teams that need strong tool calling without Astra’s $8/$40 bill.",
    "prosZh": [
      "生态工具链与结构化输出稳定成熟",
      "比 Astra 成本降低约 68%"
    ],
    "prosEn": [
      "Battle-tested tool calling & structured output",
      "~68% cheaper than GPT-6.3 Astra"
    ],
    "consZh": [
      "同价位性价比已被 Claude Sonnet 5.6 (59.1 @ $2/$10) 压制"
    ],
    "consEn": [
      "Outscored by Claude Sonnet 5.6 (59.1) at lower price"
    ],
    "sourceUrl": "https://standardcompute.com/best-ai-model/leaderboard/intelligence-index"
  },
  {
    "id": "grok-4-7",
    "name": "Grok 4.7",
    "org": "xAI (SpaceXAI)",
    "origin": "global",
    "weights": "closed",
    "released": "2026-10",
    "aaIndex": 46,
    "coding": 80,
    "reasoning": 82,
    "arenaElo": 1380,
    "inputPrice": 2,
    "outputPrice": 8,
    "blendedPrice": 3.5,
    "context": "500K",
    "paramsZh": "闭源实时搜索 · 低输出单价",
    "paramsEn": "Proprietary · Real-Time X & Fast Output",
    "localVramZh": "仅官方 API / 云端",
    "localVramEn": "API / Cloud Only",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "实时热点检索 · 输出单价低",
    "skillBadgeEn": "Real-Time Search · Low Output Cost",
    "verdictZh": "AA Index v5.1 达 46.0，主打 X 平台实时信息抓取与更低的输出 token 单价（$2/$8），适合舆情监控、新闻聚合与大段生成任务。",
    "verdictEn": "Scores 46.0 on AA Index v5.1 with competitive output pricing ($2/$8) and real-time search integration for news & research workflows.",
    "prosZh": [
      "输出单价较低，适合长文本生成与实时信息检索",
      "提供高速 Fast 推理档位"
    ],
    "prosEn": [
      "Low output token price for long generations",
      "Strong live web / X trend integration"
    ],
    "consZh": [
      "超过 200K 上下文价格翻倍，批处理折扣仅 20%"
    ],
    "consEn": [
      "Price doubles beyond 200K context; limited batch discount"
    ],
    "sourceUrl": "https://artificialanalysis.ai/changelog"
  },
  {
    "id": "glm-5-3",
    "name": "GLM-5.3 / 5.4",
    "org": "智谱 Z.ai · China",
    "origin": "china",
    "weights": "open",
    "released": "2026-09 / 12",
    "aaIndex": 45,
    "coding": 86,
    "reasoning": 82,
    "arenaElo": 1372,
    "inputPrice": 1.4,
    "outputPrice": 4.4,
    "blendedPrice": 2.15,
    "context": "1M",
    "paramsZh": "开源权重 · 744B MoE / 40B 激活",
    "paramsEn": "Open Weights · 744B MoE / 40B Active",
    "localVramZh": "需多卡数据中心（8× H200 / B200）",
    "localVramEn": "Multi-GPU Cluster (8× H200 / B200)",
    "localRunnable": false,
    "license": "Z.ai Open License",
    "skillBadgeZh": "国产开源智力领跑 · 代码逻辑强",
    "skillBadgeEn": "Top CN Open Intelligence · Strong Code",
    "verdictZh": "智谱新一代大参数 MoE 开源推理旗舰（744B / 40B 激活），在 AA Index 拿下 45.0 分，复杂代码调试与中文工程逻辑表现突出；官方 API $1.40/$4.40（Flash 仅 $0.15/$0.50）。",
    "verdictEn": "Zhipu’s 744B MoE (40B active) open-weight reasoning flagship scoring 45.0 on AA Index—praised for sharp code debugging at $1.40/$4.40 API pricing.",
    "prosZh": [
      "开源权重阵营第一梯队智力 (45.0)",
      "代码推理严谨，且提供免登录体验的极低价 Flash 版"
    ],
    "prosEn": [
      "Top-tier open-weight intelligence (45.0)",
      "Sharp code reasoning + ultra-cheap Flash tier"
    ],
    "consZh": [
      "744B 体积庞大需企业级多卡集群自建",
      "非纯 MIT 协议（超百亿美元营收托管商需安全审查）"
    ],
    "consEn": [
      "744B total weights require multi-GPU servers",
      "Custom license clause for very large hosting firms"
    ],
    "sourceUrl": "https://www.secondtalent.com/resources/glm-vs-deepseek/"
  },
  {
    "id": "kimi-k3-1-pro",
    "name": "Kimi K3.1 Pro",
    "org": "月之暗面 Moonshot · China",
    "origin": "china",
    "weights": "open",
    "released": "2026-11-02",
    "aaIndex": 43.1,
    "coding": 90,
    "reasoning": 84,
    "arenaElo": 1388,
    "inputPrice": 1.5,
    "outputPrice": 4.5,
    "blendedPrice": 2.25,
    "context": "1M",
    "paramsZh": "开源权重 · 2.78T 超大 MoE",
    "paramsEn": "Open Weights · 2.78T Sparse MoE",
    "localVramZh": "需企业多机集群（B200 / MI355X）",
    "localVramEn": "Enterprise Multi-Node (B200 / MI355X)",
    "localRunnable": false,
    "license": "Moonshot Open License",
    "skillBadgeZh": "AA v5.1 开源 #1 · 终端运维全榜 #1",
    "skillBadgeEn": "#1 Open AA v5.1 · #1 Terminal-Bench 4.1",
    "verdictZh": "截至 2026 年 12 月 Artificial Analysis v5.1 官方认证的最强开源权重模型（43.1 分），更在 Terminal-Bench 4.1 拿下 68.2%（超越所有闭源模型居全榜第一），AA-LCR 长文本召回高达 86.3%。",
    "verdictEn": "Highest-scoring open-weight model on AA Intelligence Index v5.1 (43.1) as of Dec 2026, ranking #1 overall (including closed models!) on Terminal-Bench 4.1 at 68.2%.",
    "prosZh": [
      "AA v5.1 开源总榜第一 (43.1)",
      "Terminal-Bench 4.1 68.2% 力压所有闭源模型夺冠",
      "1M 超长上下文 AA-LCR 召回率行业顶尖 (86.3%+)"
    ],
    "prosEn": [
      "#1 open-weight model on AA Index v5.1 (43.1)",
      "#1 overall on Terminal-Bench 4.1 (68.2%)",
      "Industry-leading 1M long-context recall (AA-LCR 86.3%)"
    ],
    "consZh": [
      "2.78T 总参数量，个人无法本地跑，需集群或 API 调用"
    ],
    "consEn": [
      "2.78T total parameters require enterprise clusters or API"
    ],
    "sourceUrl": "https://felloai.com/best-open-source-ai-models/"
  },
  {
    "id": "qwen4-max",
    "name": "Qwen4-Max",
    "org": "阿里通义 Alibaba · China",
    "origin": "china",
    "weights": "closed",
    "released": "2026-11",
    "aaIndex": 43,
    "coding": 83,
    "reasoning": 83,
    "arenaElo": 1375,
    "inputPrice": 1.2,
    "outputPrice": 4,
    "blendedPrice": 1.9,
    "context": "1M",
    "paramsZh": "闭源旗舰 API · 中文与多模态",
    "paramsEn": "Proprietary Flagship API · Chinese & Multimodal",
    "localVramZh": "仅官方 API（本地请选 Qwen4-35B）",
    "localVramEn": "API Only (Use Qwen4-35B locally)",
    "localRunnable": false,
    "license": "Proprietary",
    "skillBadgeZh": "LiveBench 2.0 69.3 · 中文全能",
    "skillBadgeEn": "LiveBench 2.0 69.3 · CN All-Rounder",
    "verdictZh": "通义千问 4 代商业旗舰 API，在 LiveBench 2.0 斩获 69.3 高分，中文理解、企业知识库与国内云原生合规接入生态极为完善。",
    "verdictEn": "Alibaba’s commercial Qwen 4 flagship scoring 69.3 on LiveBench 2.0, excelling at Chinese enterprise workflows and multimodal tasks.",
    "prosZh": [
      "LiveBench 2.0 高分 (69.3)，中文综合能力极强",
      "国内云生态接入稳定，无需跨境网络"
    ],
    "prosEn": [
      "Strong LiveBench 2.0 score (69.3) and Chinese fluency",
      "Direct domestic enterprise API availability"
    ],
    "consZh": [
      "商业闭源权重，未公开下载"
    ],
    "consEn": [
      "Proprietary weights only"
    ],
    "sourceUrl": "https://livebench.ai/"
  },
  {
    "id": "deepseek-v4-1-flash",
    "name": "DeepSeek V4.1 Flash (1214)",
    "org": "DeepSeek · China",
    "origin": "china",
    "weights": "open",
    "released": "2026-12-14",
    "aaIndex": 37.7,
    "coding": 84,
    "reasoning": 80,
    "arenaElo": 1364,
    "inputPrice": 0.15,
    "outputPrice": 0.6,
    "blendedPrice": 0.26,
    "context": "1M",
    "paramsZh": "MIT 开源 · 552B MoE / 8–16B 激活",
    "paramsEn": "MIT Open · 552B MoE / 8–16B Active",
    "localVramZh": "多机集群（3× DGX Spark 135 t/s / B200）",
    "localVramEn": "Cluster (3× DGX Spark 135 t/s / B200)",
    "localRunnable": false,
    "license": "MIT",
    "skillBadgeZh": "MIT 开源 #1 · API 智价比之王",
    "skillBadgeEn": "#1 MIT Open · Best API Value ($0.15/$0.60)",
    "verdictZh": "2026 年 12 月 14 日更新的纯 MIT 协议开源标杆：AA Index v5.1 达 37.7（开源总榜第二、纯 MIT 第一），强化了 Computer Use 与 Agent 能力，而单任务成本仅 $0.97（API 低至 $0.15/$0.60），堪称全球最具性价比的商用开源基座。",
    "verdictEn": "Dec 14, 2026 MIT-licensed standout: 37.7 on AA Index v5.1 (#2 open overall, #1 pure MIT) with upgraded Computer Use at an unbeatable $0.15/$0.60 per 1M tokens ($0.97/task).",
    "prosZh": [
      "纯粹 MIT 协议无任何商用/营收限制，企业私有化零法务风险",
      "单任务成本仅 $0.97，比欧美顶级闭源便宜 15–25 倍",
      "552B MoE 仅激活 8–16B，B200/MI355X 私有部署吞吐极高"
    ],
    "prosEn": [
      "Clean MIT license with zero commercial restrictions",
      "Ultra-low $0.97/task API cost—15–25× cheaper than US flagships",
      "Sparse 8–16B active params serve blazingly fast on B200/MI355X"
    ],
    "consZh": [
      "552B 总权重仍需多卡服务器或直接调 API，单张消费级独显装不下"
    ],
    "consEn": [
      "552B total parameters require multi-GPU nodes to self-host"
    ],
    "sourceUrl": "https://felloai.com/best-open-source-ai-models/"
  },
  {
    "id": "mistral-5-flash",
    "name": "Mistral 5 Flash",
    "org": "Mistral AI · Europe",
    "origin": "global",
    "weights": "open",
    "released": "2026-12-17",
    "aaIndex": 36.7,
    "coding": 79,
    "reasoning": 77,
    "arenaElo": 1345,
    "inputPrice": 0.25,
    "outputPrice": 0.75,
    "blendedPrice": 0.38,
    "context": "256K",
    "paramsZh": "开源权重 · 欧美非中系开源 #1",
    "paramsEn": "Open Weights · #1 Non-China Open Model",
    "localVramZh": "多卡工作站 / 单卡 H200 / MI300X",
    "localVramEn": "Single H200 / MI300X or Multi-GPU",
    "localRunnable": false,
    "license": "Apache 2.0",
    "skillBadgeZh": "欧洲最强开源 · 开源总榜 #3",
    "skillBadgeEn": "#1 European Open · #3 Open Overall",
    "verdictZh": "2026 年 12 月 17 日发布即以 36.7 分杀入 AA Index v5.1 开源前三，成为中国以外最强开源权重模型；欧洲多语言、GDPR 合规私有部署与低延迟 API 表现均衡。",
    "verdictEn": "Launched Dec 17, 2026 at 36.7 on AA Index v5.1 (#3 open overall, #1 outside China). Strong multilingual accuracy, fast API throughput, and EU-compliant self-hosting.",
    "prosZh": [
      "非中系最强开源权重 (36.7)，适合出海与欧洲合规项目",
      "推理速度快，API 价格仅 $0.25/$0.75"
    ],
    "prosEn": [
      "#1 open-weight model outside China (36.7)",
      "Fast inference at $0.25/$0.75 per 1M tokens"
    ],
    "consZh": [
      "中文语料深度不如国产头部模型"
    ],
    "consEn": [
      "Chinese nuance trails domestic models"
    ],
    "sourceUrl": "https://felloai.com/best-open-source-ai-models/"
  },
  {
    "id": "amazon-ergo",
    "name": "Amazon Ergo",
    "org": "Amazon · USA",
    "origin": "global",
    "weights": "open",
    "released": "2026-12-01",
    "aaIndex": 34.8,
    "coding": 78,
    "reasoning": 76,
    "arenaElo": 1332,
    "inputPrice": 1,
    "outputPrice": 3,
    "blendedPrice": 1.5,
    "context": "512K",
    "paramsZh": "开源权重 · 美国最强开源模型",
    "paramsEn": "Open Weights · #1 US Open Model",
    "localVramZh": "单卡 H200 / B200 / AWS Bedrock",
    "localVramEn": "Single H200 / B200 / Bedrock",
    "localRunnable": false,
    "license": "Amazon Open License",
    "skillBadgeZh": "美国最强开源 · 97% 缓存折扣",
    "skillBadgeEn": "#1 US Open Weights · 97% Cache Cut",
    "verdictZh": "2026 年 12 月 1 日发布，以 34.8 分成为美国本土最强开源权重模型；API 定价 $1/$3 并提供高达 97% 的超深 Prompt Cache 折扣，极适合 AWS 生态长上下文企业应用。",
    "verdictEn": "Released Dec 1, 2026 as the strongest US-built open-weight model (34.8 AA v5.1), offering $1/$3 API rates and a massive 97% prompt cache discount.",
    "prosZh": [
      "美国最强开源权重 (34.8)，满足北美政府与金融采购合规",
      "97% 缓存折扣大幅拉低多轮 Agent 成本"
    ],
    "prosEn": [
      "Strongest US-built open weights (34.8)",
      "97% prompt caching discount cuts multi-turn agent bills"
    ],
    "consZh": [
      "对超大型第三方托管云有附加许可条款"
    ],
    "consEn": [
      "License includes hosting clause for very large third-party clouds"
    ],
    "sourceUrl": "https://felloai.com/best-open-source-ai-models/"
  },
  {
    "id": "qwen4-35b-a3b",
    "name": "Qwen4-35B-A3B",
    "org": "阿里通义 Alibaba · China",
    "origin": "china",
    "weights": "open",
    "released": "2026-12-03",
    "aaIndex": 31.5,
    "coding": 76,
    "reasoning": 75,
    "arenaElo": 1315,
    "inputPrice": 0.12,
    "outputPrice": 0.4,
    "blendedPrice": 0.19,
    "context": "256K",
    "paramsZh": "消费级本地 MoE · 3B 激活 + 20B 卸载",
    "paramsEn": "Local Multimodal MoE · 3B Active + 20B Offload",
    "localVramZh": "~20 GB（RTX 5090 / R9700 / M5 Max）",
    "localVramEn": "~20 GB (RTX 5090 / R9700 / M5 Max)",
    "localRunnable": true,
    "license": "Qwen Open Weights",
    "skillBadgeZh": "消费级本地首选 · 仅 3B 激活极速",
    "skillBadgeEn": "#1 Local 24GB–32GB MoE · 3B Active",
    "verdictZh": "把 20B n-gram 查表卸载到内存/SSD 的轻量多模态 MoE 架构，让个人电脑用 ~20GB 显存跑出 57B 级能力：M5 Max 实测 130 tok/s、M5 Ultra 204 tok/s，是个人离线部署的当红炸子鸡。",
    "verdictEn": "Offloads 20B n-gram tables to RAM/SSD so ~20GB VRAM runs 57B-class multimodal intelligence at 130–204 tok/s on Mac Studio and 24GB–32GB GPUs.",
    "prosZh": [
      "单张 24GB/32GB 独显或 Mac 即可满速离线运行，零 API 费",
      "仅 3B 激活参数，生成速度远超同智力稠密模型"
    ],
    "prosEn": [
      "Runs locally on 24GB/32GB GPUs or Macs with zero API fees",
      "Only 3B active parameters delivers blazing local speed"
    ],
    "consZh": [
      "绝对智力与 500B+ 云端旗舰仍有明显代差"
    ],
    "consEn": [
      "Trails 500B+ cloud flagships on hardest PhD-level tasks"
    ],
    "sourceUrl": "https://huggingface.co/blog/qwen4"
  },
  {
    "id": "gemma-4-31b",
    "name": "Gemma 4 31B",
    "org": "Google DeepMind",
    "origin": "global",
    "weights": "open",
    "released": "2026-Q2",
    "aaIndex": 30.2,
    "coding": 78,
    "reasoning": 81,
    "arenaElo": 1310,
    "inputPrice": 0.15,
    "outputPrice": 0.45,
    "blendedPrice": 0.22,
    "context": "256K",
    "paramsZh": "Apache 2.0 稠密 · 30.7B 多模态",
    "paramsEn": "Apache 2.0 Dense · 30.7B Multimodal",
    "localVramZh": "~26 GB @ 16K（RTX 5090 / R9700 / 64G Mac）",
    "localVramEn": "~26 GB @ 16K (RTX 5090 / R9700 / 64GB Mac)",
    "localRunnable": true,
    "license": "Apache 2.0",
    "skillBadgeZh": "32GB 本地数学/代码王 · Apache 2.0",
    "skillBadgeEn": "Best Local 32GB Dense · AIME 89.2%",
    "verdictZh": "Apache 2.0 商用零风险的 31B 稠密小钢炮：Codeforces ELO 2150、AIME 2026 达 89.2%，32GB 独显（RTX 5090 / AMD R9700）全量塞入无压力，非常适合离线数学、代码与多模态私有部署。",
    "verdictEn": "Apache 2.0 dense 30.7B powerhouse hitting 2150 Codeforces ELO and 89.2% AIME 2026—fits cleanly inside a single 32GB GPU (RTX 5090 / AMD R9700).",
    "prosZh": [
      "Apache 2.0 许可，AIME 2026 89.2% + Codeforces 2150 同尺寸最强",
      "32GB 单卡可满血跑 16K 上下文"
    ],
    "prosEn": [
      "Permissive Apache 2.0 with 89.2% AIME 2026 & 2150 Codeforces ELO",
      "Fits cleanly in a single 32GB GPU"
    ],
    "consZh": [
      "全激活稠密模型，生成速度不如 3B 激活的 MoE 快"
    ],
    "consEn": [
      "Dense 30.7B generates slower per second than 3B-active MoE"
    ],
    "sourceUrl": "https://willitrunai.com/models/gemma-4-31b"
  },
  {
    "id": "mistral-5-nano",
    "name": "Mistral 5 Nano",
    "org": "Mistral AI · Europe",
    "origin": "global",
    "weights": "open",
    "released": "2026-12-17",
    "aaIndex": 33.3,
    "coding": 75,
    "reasoning": 74,
    "arenaElo": 1320,
    "inputPrice": 0.1,
    "outputPrice": 0.3,
    "blendedPrice": 0.15,
    "context": "128K",
    "paramsZh": "开源轻量 · 64GB 桌面机可本地跑",
    "paramsEn": "Open Compact · Fits 64GB Unified Desktop",
    "localVramZh": "~36–48 GB（64GB Mac / 双卡 24G / 96G 专业卡）",
    "localVramEn": "~36–48 GB (64GB Mac / 2×24GB / 96GB Pro)",
    "localRunnable": true,
    "license": "Apache 2.0",
    "skillBadgeZh": "64GB 本地最高智力 (33.3) · $0.10/$0.30",
    "skillBadgeEn": "Highest Local 64GB Score (33.3) · $0.10/$0.30",
    "verdictZh": "2026 年 12 月 17 日推出的紧凑高智商开源模型：AA Index v5.1 拿到 33.3 分，是 64GB 内存 Mac/工作站本地可跑的最高智力模型之一，云端输出价更是低至全榜最低的 $0.30/1M。",
    "verdictEn": "Dec 17, 2026 compact Apache 2.0 model hitting 33.3 on AA Index v5.1 while fitting on a 64GB Mac—and offering the lowest output API rate on the board ($0.30/1M).",
    "prosZh": [
      "64GB 桌面机即可离线运行，拿到 33.3 高智力分",
      "API 输出价 $0.30/1M 全榜最低"
    ],
    "prosEn": [
      "33.3 AA v5.1 score runnable locally on 64GB desktops",
      "Lowest output API price ($0.30/1M)"
    ],
    "consZh": [
      "单张 24GB/32GB 消费级独显装不下全量权重"
    ],
    "consEn": [
      "Exceeds single 24GB/32GB consumer GPU VRAM"
    ],
    "sourceUrl": "https://artificialanalysis.ai/models/mistral-5-0-nano"
  }
];

// Alias for backwards compatibility
export const OPEN_MODELS = AI_MODELS;

export const EDGE_HARDWARE = [
  {
    "id": "jetson-orin-nano-super",
    "name": "NVIDIA Jetson Orin Nano Super",
    "origin": "NVIDIA · Edge CUDA",
    "priceGlobal": "$249",
    "priceChina": "¥1,899",
    "memorySpecs": "8 GB LPDDR5 · 102 GB/s",
    "aiSpec": "67 INT8 TOPS · 25W",
    "bestForZh": "离线跑 4B–8B 小模型（Qwen3-8B / Gemma 4 E4B）+ 机器人视觉，249 美元无对手。",
    "bestForEn": "Offline 4B–8B models + robotics vision; unbeatable at $249.",
    "sourceUrl": "https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/jetson-orin/nano-super-developer-kit/"
  },
  {
    "id": "esp32-s3-ai-devkit",
    "name": "ESP32-S3 语音终端（小智 AI / 微雪 / 立创）",
    "origin": "乐鑫 · 深圳开源生态",
    "priceGlobal": "$18–$35",
    "priceChina": "¥69–¥149",
    "memorySpecs": "16 MB Flash + 8 MB PSRAM",
    "aiSpec": "端侧唤醒 + Wi-Fi 直连本地主机",
    "bestForZh": "几十块做桌搭语音入口，局域网直连家里跑千问 4 / Qwen3 的主机，零 API 月费。",
    "bestForEn": "Sub-$25 desktop voice front-end streaming over LAN to your home Qwen box.",
    "sourceUrl": "/projects/esp32-s3-devboard.html"
  },
  {
    "id": "rpi5-ai-hat-plus",
    "name": "Raspberry Pi 5 (8GB) + AI HAT+",
    "origin": "Raspberry Pi · Hailo-8",
    "priceGlobal": "$190",
    "priceChina": "¥1,399",
    "memorySpecs": "8 GB LPDDR4X · 34 GB/s",
    "aiSpec": "26 TOPS Hailo-8 · 15W",
    "bestForZh": "低功耗视觉检测与智能家居中枢；若主攻本地 LLM，加 $59 上 Jetson Super 更值。",
    "bestForEn": "Low-power camera CV & home hub; spend $59 more for Jetson Super for LLMs.",
    "sourceUrl": "https://www.raspberrypi.com/products/ai-hat/"
  },
  {
    "id": "m5stack-cores3-ai",
    "name": "M5Stack CoreS3 深圳模块化 AI 套件",
    "origin": "M5Stack · 深圳",
    "priceGlobal": "$59",
    "priceChina": "¥399",
    "memorySpecs": "16 MB Flash + 8 MB PSRAM",
    "aiSpec": "成品外壳 + 触摸屏 + 双麦 + 摄像头",
    "bestForZh": "非硬件背景的软件开发者半小时出成品级 AI 硬件 Demo，免焊锡免 3D 打印。",
    "bestForEn": "Zero-solder polished enclosure with screen, dual mics & camera.",
    "sourceUrl": "https://shop.m5stack.com/"
  },
  {
    "id": "rk3588-edge-sbc",
    "name": "Orange Pi 5 Max / Seeed RK3588",
    "origin": "瑞芯微 · 深圳开源板",
    "priceGlobal": "$169",
    "priceChina": "¥999",
    "memorySpecs": "16 GB LPDDR5 · NVMe",
    "aiSpec": "6 TOPS NPU · 12W",
    "bestForZh": "千元内 16GB 大内存 24 小时低功耗网关，适合 Whisper 语音转写与本地 Agent 调度。",
    "bestForEn": "Affordable 16GB always-on 12W gateway for Whisper ASR & agent routing.",
    "sourceUrl": "http://www.orangepi.org/"
  }
];

export const EDITORIAL_REVIEWS = [
  {
    "id": "review-datacenter-b200-mi355x",
    "kickerZh": "算力卡横评 · PFLOPS / 显存带宽 / 云租价",
    "kickerEn": "COMPUTE · PFLOPS / BANDWIDTH / CLOUD $/HR",
    "titleZh": "B200 (18P)、MI355X (20.1P)、H200、H100 与 H20：算力与单价怎么选？",
    "titleEn": "B200 (18P), MI355X (20.1P), H200, H100 & H20: Real Compute vs. Cloud Cost",
    "takeawayZh": "按 2026-12 实况：AMD MI355X 靠 288GB HBM3e + 20.1P FP4 纸面领跑，但 NVIDIA B200 (18P FP4, 8 TB/s, 云租 $5.50–$8.99/时) 生态更成熟；预算敏感的大显存推理首选 AMD MI325X (256GB, 低至 $2.25/时)；国内本地合规主力则是保留 4 TB/s 带宽的 H20 与昇腾 910B。",
    "takeawayEn": "AMD MI355X leads raw paper specs (288GB, 20.1P FP4), while NVIDIA B200 (18P FP4, $5.50–$8.99/hr) dominates software maturity. MI325X ($2.25/hr, 256GB) is the stealth value pick; mainland China relies on H20 and Ascend 910B.",
    "pkA": "nvidia-b200",
    "pkB": "amd-mi355x"
  },
  {
    "id": "review-consumer-32gb",
    "kickerZh": "消费级 & 工作站独显 · AI TOPS 与国行溢价",
    "kickerEn": "DESKTOP GPUS · AI TOPS & CHINA STREET PRICE",
    "titleZh": "RTX 5090D (2,375 TOPS · ¥2.8万+) vs AMD R9700 (32G · ¥1万) vs 5070 Ti / 9070 XT",
    "titleEn": "RTX 5090 (3,352 TOPS) vs AMD R9700 (32GB) vs 5070 Ti & RX 9070 XT",
    "takeawayZh": "国内 RTX 50 系列 2026 年底普遍大幅溢价（5090D 首发 ¥16,499 实售 ¥26K–34K，5070 Ti 首发 ¥6,299 实售 ¥7,999）。看重 CUDA 峰值算力选 5090/5080；追求全新 32GB 显存性价比看 AMD R9700 ($1,299 / ~¥1万)；16GB 主流档 RX 9070 XT (¥5,200, 1,557 TOPS) 比 5070 Ti 便宜两千多。",
    "takeawayEn": "With China street markups on RTX 50-series, RTX 5090 leads raw desktop CUDA speed, AMD R9700 ($1,299) wins new 32GB value, and RX 9070 XT ($599 / 1,557 TOPS) severely undercuts RTX 5070 Ti.",
    "pkA": "nvidia-rtx-5090",
    "pkB": "amd-radeon-ai-pro-r9700"
  },
  {
    "id": "review-models-dec2026",
    "kickerZh": "大模型格局 · Artificial Analysis v5.1 解读",
    "kickerEn": "AI MODELS · ARTIFICIAL ANALYSIS V5.1 TAKEAWAY",
    "titleZh": "Claude Opus 5.6 (64.8) 领跑闭源，Kimi K3.1 Pro 与 DeepSeek V4.1 扛起开源",
    "titleEn": "Claude Opus 5.6 (64.8) Leads Closed Frontier; Kimi K3.1 Pro & DeepSeek V4.1 Lead Open",
    "takeawayZh": "12 月下旬榜单迎来巨变：Claude Opus 5.6 用 GPT-6.3 Astra 一半的价格 ($4/$20) 拿下 AA v5.1 总榜第一 (64.8)；开源权重与顶级闭源仍有约 18–20 分代差，但 Kimi K3.1 Pro 夺得 Terminal-Bench 4.1 全榜第一，DeepSeek V4.1 Flash 则用 MIT 协议 + $0.15/$0.60 成为企业落地首选。",
    "takeawayEn": "Late Dec 2026 reshaped the leaderboard: Claude Opus 5.6 took #1 overall (64.8) at half GPT-6.3 Astra’s price; among open weights, Kimi K3.1 Pro topped Terminal-Bench 4.1 overall while MIT-licensed DeepSeek V4.1 Flash ($0.15/$0.60) dominates cost-per-task.",
    "pkA": "amd-ai-max-395",
    "pkB": "nvidia-dgx-spark"
  }
];

export const PK_PRESETS = [
  {
    "a": "nvidia-b200",
    "b": "nvidia-h200",
    "labelZh": "B200 vs H200",
    "labelEn": "B200 vs H200"
  },
  {
    "a": "nvidia-b200",
    "b": "amd-mi355x",
    "labelZh": "B200 vs MI355X",
    "labelEn": "B200 vs MI355X"
  },
  {
    "a": "nvidia-h100",
    "b": "amd-mi325x",
    "labelZh": "H100 vs MI325X",
    "labelEn": "H100 vs MI325X"
  },
  {
    "a": "nvidia-rtx-5090",
    "b": "amd-radeon-ai-pro-r9700",
    "labelZh": "5090 vs R9700 (32G)",
    "labelEn": "5090 vs R9700 (32GB)"
  },
  {
    "a": "amd-ai-max-395",
    "b": "nvidia-dgx-spark",
    "labelZh": "AI Max+ 395 vs DGX Spark",
    "labelEn": "AI Max+ 395 vs DGX Spark"
  },
  {
    "a": "nvidia-rtx-5070-ti",
    "b": "amd-rx-9070-xt",
    "labelZh": "5070 Ti vs RX 9070 XT",
    "labelEn": "5070 Ti vs RX 9070 XT"
  }
];
