// Bilingual structured content for AgentPCB (zh-CN + en)

export const LOCALES = {
  zh: {
    lang: 'zh-CN',
    prefix: '',
    altLang: 'en',
    altLabel: 'EN',
    siteName: 'AgentPCB',
    siteTagline: 'AI 算力芯片与大模型独立评测榜',
    siteDesc: 'AgentPCB Lab 独立评测平台：算力榜与模型榜严格分栏。完整对比 NVIDIA B200/H200/H100/H20/RTX 5090–5060 Ti 与 AMD MI355X/MI325X/R9700/9070 XT 的 PFLOPS/TOPS 算力及国际/国内双轨价；同时参考 Artificial Analysis v5.1 横评 Claude Opus 5.6、GPT-6.3 Astra、Gemini 4 Neon、Kimi K3.1 Pro 与 DeepSeek V4.1。',
    nav: [
      { label: '01 算力芯片榜', href: '/#compute-index', match: '/#compute-index' },
      { label: '02 大模型榜', href: '/#model-index', match: '/#model-index' },
      { label: '两两对比', href: '/#compare', match: '/#compare' },
      { label: '边缘开发板', href: '/#edge-index', match: '/#edge-index' },
      { label: '社区与口径', href: '/#community', match: '/#community' },
      { label: '硬件文档', href: '/docs/', match: '/docs' },
    ],
    ui: {
      menuLabel: '导航菜单',
      docsNavLabel: '文档目录',
      tocTitle: '本页目录',
      copy: '复制',
      copied: '已复制',
      prev: '上一页',
      next: '下一页',
      toggleTheme: '切换浅色/深色主题',
      githubLabel: 'GitHub 仓库',
      footerDesc: '独立、透明的 AI 算力芯片与大模型双轨排行榜：算力榜看 PFLOPS/TOPS、显存带宽与国际/国内双轨价；模型榜参考 Artificial Analysis v5.1 与 Arena 横评全球顶尖闭源与开源模型。',
      footerBuilt: 'AgentPCB Lab · 独立数据 · 社区共建',
      footerCols: [
        {
          title: '核心榜单',
          links: [
            { label: '01 AI 算力芯片排行榜', href: '/#compute-index' },
            { label: '02 全球大模型能力榜', href: '/#model-index' },
            { label: '硬件两两 PK 对比', href: '/#compare' },
            { label: '边缘 AI & 深圳开源板', href: '/#edge-index' },
          ],
        },
        {
          title: '开源硬件文档',
          links: [
            { label: 'AgentPCB 架构介绍', href: '/docs/' },
            { label: 'ESP32-S3 规则包', href: '/rules/esp32-s3.html' },
            { label: 'ESP32-S3 开发板', href: '/projects/esp32-s3-devboard.html' },
            { label: 'KiCad 集成', href: '/tools/kicad-integration.html' },
          ],
        },
        {
          title: '项目与社区',
          links: [
            { label: '公开路线图', href: '/roadmap.html' },
            { label: '构建日志', href: '/blog/' },
            { label: 'GitHub', href: 'https://github.com/agentpcb/agentpcb', external: true },
          ],
        },
      ],
    },
    sidebar: [
      {
        title: '开始',
        items: [
          { label: '架构介绍', href: '/docs/' },
          { label: '公开路线图', href: '/roadmap.html' },
        ],
      },
      {
        title: '核心层',
        items: [
          { label: 'AgentPCB 工具', href: '/tools/' },
          { label: 'KiCad 集成', href: '/tools/kicad-integration.html' },
          { label: 'AgentPCB 规则', href: '/rules/' },
          { label: 'ESP32-S3 规则', href: '/rules/esp32-s3.html' },
          { label: '验证模块', href: '/blocks/' },
        ],
      },
      {
        title: '参考与日志',
        items: [
          { label: '项目总览', href: '/projects/' },
          { label: 'ESP32-S3 开发板', href: '/projects/esp32-s3-devboard.html' },
          { label: '构建日志', href: '/blog/' },
          { label: '为什么我要做 AgentPCB', href: '/blog/why-agentpcb.html' },
        ],
      },
    ],
    home: {
      eyebrow: 'OPEN INFRASTRUCTURE / REV 0.1',
      title: '面向 AI 硬件智能体的基础设施',
      subtitle: '用 AI 构建、审查与验证 PCB 设计——从机器可读规则，到经过硬件验证的可复用模块。所有决策留在原生工程文件中，每一条“已验证”都指向真实证据。',
      primaryCta: { label: '开始阅读文档', href: '/docs/' },
      secondaryCta: { label: '探索 ESP32-S3 参考板', href: '/projects/esp32-s3-devboard.html' },
      specs: [
        { label: '首个参考目标', value: 'ESP32-S3 / KiCad' },
        { label: '事实来源', value: '原生 .kicad_sch / .kicad_pcb' },
        { label: '验证标准', value: '以可审计证据为前提' },
      ],
      plateCaptionLeft: 'REF-001 · ESP32-S3 DEVBOARD',
      plateCaptionRight: '4-Layer · USB-C · KiCad Native',
      plateAlt: '深绿色阻焊层与沉金走线的 ESP32-S3 参考开发板工业微距摄影',

      pillarsEyebrow: 'THREE CORE LAYERS',
      pillarsHeading: '为硬件智能体补齐缺失的三层基础',
      pillarsLead: '生成原理图只是第一步。真正让智能体能安全参与硬件工程的，是精确操作工具、显式规则与附带验证证据的模块。',
      pillars: [
        {
          num: '01 / TOOLS',
          title: 'AgentPCB 工具',
          desc: '让编码智能体检查原理图、理解连接关系，并产出可审查设计变更的实用接口。确定性输出，原生文件归属 KiCad。',
          meta: '输出：项目图谱 · 结构化查询 · 最小补丁差异',
          cta: '探索工具',
          href: '/tools/',
        },
        {
          num: '02 / RULES',
          title: 'AgentPCB 规则',
          desc: '机器可读的电气、布局与制造约束；首个完整目标是 ESP32-S3。明确声明适用范围、前提假设、严重级别与修复路径。',
          meta: '首个规则包：电源 · 复位 · 启动 · USB · 射频',
          cta: '阅读规则',
          href: '/rules/',
        },
        {
          num: '03 / BLOCKS',
          title: '验证模块',
          desc: '携带明确假设、验证证据与可追溯来源的可复用电路模块。证据公开前绝不轻易标注为“已通过硬件测试”。',
          meta: '证据阶梯：已定义 → 已审查 → 已测试 → 经现场验证',
          cta: '浏览模块',
          href: '/blocks/',
        },
      ],

      loopEyebrow: 'THE CONTROL LOOP',
      loopHeading: '从设计意图到真实硬件的闭环',
      loopLead: '点击每一步，查看智能体与工程师如何在原生 KiCad 文件上协同完成一次可审计迭代。',
      loopLabels: {
        input: '输入工件',
        action: '智能体 / 规则动作',
        output: '可审查输出',
      },
      loopSteps: [
        {
          num: '01',
          name: '描述',
          short: '智能体接收设计意图',
          input: '自然语言需求 + 目标 MCU（ESP32-S3）、供电方式（USB-C 5V→3.3V）与外设约束',
          action: '拆解功能域与关键风险点，将模糊需求映射到明确接口和电路边界',
          output: '结构化规格清单（电源域、引脚分配、启动路径与射频边界）',
        },
        {
          num: '02',
          name: '约束',
          short: '规则让决策清晰可见',
          input: 'ESP32-S3 机器可读规则包（YAML）+ 项目器件型号与叠层假设',
          action: '加载电源去耦、CHIP_PU 复位、启动配置引脚、原生 USB 差分对与天线禁布区规则',
          output: '可执行检查清单与显式工程前提假设（含未覆盖项提示）',
        },
        {
          num: '03',
          name: '构建',
          short: '工具在 KiCad 中工作',
          input: '原生 .kicad_pro + .kicad_sch + .kicad_pcb 工程文件',
          action: '构建规范化项目图谱，执行连通性查询、规则运行并生成小步补丁提议',
          output: '可像代码一样逐行审阅的原生工程 diff，不引入私有格式',
        },
        {
          num: '04',
          name: '验证',
          short: '用证据闭合反馈回路',
          input: 'ERC / DRC / 制造检查报告 + 打样板台架上电实测记录',
          action: '将每一条检查结果与实测数据关联到对应电路模块和项目版本',
          output: '可追溯的证据报告；仅当达到对应等级时升级为“验证模块”',
        },
      ],

      wbEyebrow: 'INSPECTABLE SPECIFICATION',
      wbHeading: '机器可读规则与 KiCad 审查视图',
      wbLead: '每条规则都同时面向智能体与人类工程师：精确到具体符号、引脚、网络与封装，并如实标注当前规范与证据状态。',
      wbBarTitle: 'kicad-graph :: esp32-s3-devboard.kicad_sch',
      wbPaneLeft: '规则定义 (YAML)',
      wbPaneRight: '结构化审查目标与诊断示例',
      wbStatusLabels: { spec: '规范', check: '自动检查', evidence: '硬件证据' },
      wbRules: [
        {
          tab: '使能与复位',
          file: 'rules/esp32s3/en-reset-network.yaml',
          yaml: `id: esp32s3.en-reset-network\nscope: schematic\nseverity: error\nchecks: [pullup_present, capacitance_in_range]\nevidence: [matched_symbols, measured_values, connected_nets]\nremediation: Add 10k pull-up and RC delay on CHIP_PU`,
          findings: [
            { target: 'NET: CHIP_PU · U1.3', kind: 'CHECK / FLOATING', message: '确认 CHIP_PU / 使能网络未悬空，存在明确上拉电阻与延时电容，满足上电复位时序。' },
            { target: 'AUTO-RESET · Q1 / Q2', kind: 'AUDIT / EXPLICIT', message: '若使用自动复位电路，需显式声明其与 DTR/RTS 及 GPIO0 的耦合路径，便于复审。' },
          ],
          status: { spec: '草案', check: '规划中', evidence: '待补充' },
        },
        {
          tab: '电源与去耦',
          file: 'rules/esp32s3/power-decoupling.yaml',
          yaml: `id: esp32s3.power-decoupling\nscope: schematic\nseverity: error\nchecks: [rail_source_declared, local_decoupling, bulk_cap]\nevidence: [power_rails, regulator_budget, pin_caps]\nassumptions: peak_rf_tx_current_declared`,
          findings: [
            { target: 'RAIL: +3V3 · U2 (LDO)', kind: 'CHECK / BUDGET', message: '识别全部必要电源域及其来源，标记未声明稳压器持续/峰值电流与散热假设的设计。' },
            { target: 'PINS: VDD3P3 / VDD3P3_RTC', kind: 'CHECK / DECOUPLING', message: '核查电源引脚附近的本地去耦电容、大容量电容配置与电源网络命名一致性。' },
          ],
          status: { spec: '草案', check: '规划中', evidence: '待补充' },
        },
        {
          tab: '启动配置',
          file: 'rules/esp32s3/boot-strapping.yaml',
          yaml: `id: esp32s3.boot-strapping\nscope: schematic\nseverity: warning\nchecks: [strapping_loads, download_mode_path]\nevidence: [gpio0_net, gpio45_net, gpio46_net, attached_pulls]\nremediation: Document intended boot & flash entry`,
          findings: [
            { target: 'PINS: GPIO0 / GPIO3 / GPIO45 / GPIO46', kind: 'CHECK / LOADS', message: '枚举全部启动配置引脚及其外接负载，标记可能改变上电采样电平的外部上拉/下拉或外设。' },
            { target: 'MODE: USB / UART DOWNLOAD', kind: 'AUDIT / PATH', message: '明确记录进入下载模式的预期路径（按键组合或自动控制电路）。' },
          ],
          status: { spec: '草案', check: '规划中', evidence: '待补充' },
        },
        {
          tab: '原生 USB',
          file: 'rules/esp32s3/native-usb-diffpair.yaml',
          yaml: `id: esp32s3.native-usb-diffpair\nscope: schematic+pcb\nseverity: error\nchecks: [diffpair_naming, esd_protection, stub_symmetry]\nevidence: [usb_dp_net, usb_dm_net, esd_part, track_skew]\ntarget_impedance: 90_ohm_differential`,
          findings: [
            { target: 'PAIR: USB_D+ / USB_D- · J1 → U1', kind: 'CHECK / CONTINUITY', message: '从 MCU 到 USB-C 连接器全链路追踪 D+ 与 D−，检查差分对命名、ESD 防护与阻抗设计意图。' },
            { target: 'PCB: ROUTING GEOMETRY', kind: 'CHECK / LAYOUT', message: '标记分支走线（stub）、非预期过孔与明显不对称布线，输出可定位到板层对象的诊断。' },
          ],
          status: { spec: '草案', check: '规划中', evidence: '待补充' },
        },
        {
          tab: '射频与天线',
          file: 'rules/esp32s3/rf-antenna-keepout.yaml',
          yaml: `id: esp32s3.rf-antenna-keepout\nscope: pcb\nseverity: error\nchecks: [antenna_type_declared, keepout_clear, board_edge]\nevidence: [module_variant, copper_keepout_zone, rf_review_flag]\nreview_gate: mandatory_on_reference_deviation`,
          findings: [
            { target: 'ZONE: ANT_KEEPOUT · F.Cu / B.Cu', kind: 'CHECK / KEEPOUT', message: '区分模组板载天线、外置连接器与离散射频设计，显式声明天线净空区与板边位置假设。' },
            { target: 'GATE: RF LAYOUT CHANGE', kind: 'POLICY / REVIEW', message: '一旦偏离参考布局或叠层，强制触发专项射频工程审查，避免静默失配。' },
          ],
          status: { spec: '草案', check: '规划中', evidence: '待补充' },
        },
      ],

      focusEyebrow: 'CURRENT FOCUS / 001',
      focusHeading: '打通 ESP32-S3 全流程',
      focusLead: '把一块常见开发板做成完整、可审计的参考设计：电源、复位、原生 USB、启动、去耦、射频约束与制造检查。不做花哨概念板，只把整条链路打通、写透、测实。',
      focusPhases: [
        { label: '01 规格定义', current: true },
        { label: '02 规则提取', current: true },
        { label: '03 原理图', current: false },
        { label: '04 PCB 布局', current: false },
        { label: '05 打样制造', current: false },
        { label: '06 上电调试', current: false },
      ],
      focusLinks: [
        { title: 'ESP32-S3 规则包', sub: '电源、使能复位、启动引脚、原生 USB 与射频规范', href: '/rules/esp32-s3.html' },
        { title: 'ESP32-S3 开发板项目', sub: '目标能力、完成标准与当前推进阶段', href: '/projects/esp32-s3-devboard.html' },
        { title: '公开路线图', sub: '以验证证据进展为主线的三阶段计划', href: '/roadmap.html' },
        { title: '构建日志 001', sub: '为什么我要做 AgentPCB——关于硬件反馈回路的思考', href: '/blog/why-agentpcb.html' },
      ],

      principlesEyebrow: 'DESIGN PRINCIPLES',
      principlesHeading: '围绕可信硬件工程确立的三条底线',
      principles: [
        {
          title: '智能体可读',
          desc: '使用结构化输入输出（项目图谱、YAML 规则、对象级定位），而不是靠截图猜测与黑盒幻觉。',
        },
        {
          title: '工程师可审查',
          desc: '每个决定都保留在工程师熟悉的原生 KiCad 文件中，变更小到可以像代码 PR 一样逐行审查。',
        },
        {
          title: '以证据为基础',
          desc: '“已验证”不是营销标签，必须指向对应 ERC/DRC 检查、显式前提假设与真实台架实测依据。',
        },
      ],

      closingHeading: '先了解整体架构，再查看第一个工作中的集成',
      closingLead: '从三层核心模型出发，直接跟进 KiCad 集成方案与 ESP32-S3 规则包。',
      closingPrimary: { label: '阅读架构文档', href: '/docs/' },
      closingSecondary: { label: 'KiCad 集成方案', href: '/tools/kicad-integration.html' },
    },
  },

  en: {
    lang: 'en',
    prefix: '/en',
    altLang: 'zh',
    altLabel: '中文',
    siteName: 'AgentPCB',
    siteTagline: 'AI Compute Silicon & Global Model Benchmarks',
    siteDesc: 'Separated AI Compute Hardware & Global AI Model Leaderboard: compare NVIDIA B200/H200/H100/H20/RTX 5090–5060 Ti and AMD MI355X/MI325X/R9700/9070 XT PFLOPS, TOPS & dual USD/CNY pricing alongside Artificial Analysis v5.1 frontier & open-weight model rankings.',
    nav: [
      { label: '01 Compute Index', href: '/en/#compute-index', match: '/en/#compute-index' },
      { label: '02 Model Index', href: '/en/#model-index', match: '/en/#model-index' },
      { label: 'Compare', href: '/en/#compare', match: '/en/#compare' },
      { label: 'Edge Kits', href: '/en/#edge-index', match: '/en/#edge-index' },
      { label: 'Methodology', href: '/en/#community', match: '/en/#community' },
      { label: 'Docs', href: '/en/docs/', match: '/en/docs' },
    ],
    ui: {
      menuLabel: 'Navigation menu',
      docsNavLabel: 'Documentation menu',
      tocTitle: 'On this page',
      copy: 'Copy',
      copied: 'Copied',
      prev: 'Previous',
      next: 'Next',
      toggleTheme: 'Toggle light and dark theme',
      githubLabel: 'GitHub Repository',
      footerDesc: 'Independent dual-track benchmarks for AI compute silicon (PFLOPS/TOPS, bandwidth & USD/CNY pricing) and global frontier + open-weight AI models (Artificial Analysis v5.1 & Arena).',
      footerBuilt: 'AgentPCB Lab · Open Data · Community Driven',
      footerCols: [
        {
          title: 'Leaderboards',
          links: [
            { label: '01 AI Compute Silicon Index', href: '/en/#compute-index' },
            { label: '02 Global AI Model Index', href: '/en/#model-index' },
            { label: 'Hardware PK Compare', href: '/en/#compare' },
            { label: 'Edge AI & Maker Kits', href: '/en/#edge-index' },
          ],
        },
        {
          title: 'Hardware Docs',
          links: [
            { label: 'AgentPCB Overview', href: '/en/docs/' },
            { label: 'ESP32-S3 Rules', href: '/en/rules/esp32-s3.html' },
            { label: 'ESP32-S3 DevBoard', href: '/en/projects/esp32-s3-devboard.html' },
            { label: 'KiCad Integration', href: '/en/tools/kicad-integration.html' },
          ],
        },
        {
          title: 'Project',
          links: [
            { label: 'Public Roadmap', href: '/en/roadmap.html' },
            { label: 'Build Log', href: '/en/blog/' },
            { label: 'GitHub', href: 'https://github.com/agentpcb/agentpcb', external: true },
          ],
        },
      ],
    },
    sidebar: [
      {
        title: 'Start',
        items: [
          { label: 'Introduction', href: '/en/docs/' },
          { label: 'Public Roadmap', href: '/en/roadmap.html' },
        ],
      },
      {
        title: 'Core Layers',
        items: [
          { label: 'AgentPCB Tools', href: '/en/tools/' },
          { label: 'KiCad Integration', href: '/en/tools/kicad-integration.html' },
          { label: 'AgentPCB Rules', href: '/en/rules/' },
          { label: 'ESP32-S3 Rules', href: '/en/rules/esp32-s3.html' },
          { label: 'Verified Blocks', href: '/en/blocks/' },
        ],
      },
      {
        title: 'Reference & Log',
        items: [
          { label: 'Projects', href: '/en/projects/' },
          { label: 'ESP32-S3 DevBoard', href: '/en/projects/esp32-s3-devboard.html' },
          { label: 'Build Log', href: '/en/blog/' },
          { label: "Why I'm Building AgentPCB", href: '/en/blog/why-agentpcb.html' },
        ],
      },
    ],
    home: {
      eyebrow: 'OPEN INFRASTRUCTURE / REV 0.1',
      title: 'Infrastructure for AI Hardware Agents',
      subtitle: 'Build, review, and verify PCB designs with AI — from machine-readable rules to hardware-verified building blocks. Every decision stays inspectable in native engineering files.',
      primaryCta: { label: 'Read the Docs', href: '/en/docs/' },
      secondaryCta: { label: 'Explore ESP32-S3', href: '/en/projects/esp32-s3-devboard.html' },
      specs: [
        { label: 'First Target', value: 'ESP32-S3 / KiCad' },
        { label: 'Source of Truth', value: 'Native .kicad_sch / .kicad_pcb' },
        { label: 'Verification Bar', value: 'Evidence-backed provenance' },
      ],
      plateCaptionLeft: 'REF-001 · ESP32-S3 DEVBOARD',
      plateCaptionRight: '4-Layer · USB-C · KiCad Native',
      plateAlt: 'Studio macro photograph of an emerald solder-mask ESP32-S3 reference PCB with brushed gold traces on archival drafting paper',

      pillarsEyebrow: 'THREE CORE LAYERS',
      pillarsHeading: 'The missing infrastructure for hardware agents',
      pillarsLead: 'Generation is only one step. Making AI genuinely useful in hardware engineering requires deterministic tools, explicit rules, and blocks that travel with real evidence.',
      pillars: [
        {
          num: '01 / TOOLS',
          title: 'AgentPCB Tools',
          desc: 'Practical interfaces that let coding agents inspect schematics, reason about connectivity, and produce reviewable design changes inside KiCad.',
          meta: 'Outputs: Project graph · Structured queries · Minimal diffs',
          cta: 'Explore tools',
          href: '/en/tools/',
        },
        {
          num: '02 / RULES',
          title: 'AgentPCB Rules',
          desc: 'Machine-readable electrical, layout, and manufacturing constraints—with ESP32-S3 as the first complete target. Scope, assumptions, and remediation stay explicit.',
          meta: 'First pack: Power · Reset · Boot · Native USB · RF',
          cta: 'Read the rules',
          href: '/en/rules/',
        },
        {
          num: '03 / BLOCKS',
          title: 'Verified Blocks',
          desc: 'Reusable circuit blocks with explicit assumptions, validation evidence, and provenance you can inspect. Nothing is labeled tested before evidence is published.',
          meta: 'Ladder: Specified → Reviewed → Tested → Field-proven',
          cta: 'Browse blocks',
          href: '/en/blocks/',
        },
      ],

      loopEyebrow: 'THE CONTROL LOOP',
      loopHeading: 'From design intent to real hardware',
      loopLead: 'Select each stage to inspect how agents and electrical engineers collaborate on native KiCad files inside an auditable loop.',
      loopLabels: {
        input: 'Input Artifact',
        action: 'Agent & Rule Operation',
        output: 'Reviewable Output',
      },
      loopSteps: [
        {
          num: '01',
          name: 'Describe',
          short: 'Agent receives design intent',
          input: 'Hardware requirements + target MCU (ESP32-S3), USB-C 5V→3.3V power budget, and peripheral constraints',
          action: 'Decomposes functional domains and critical failure surfaces into explicit circuit interfaces',
          output: 'Structured board spec covering power rails, pin assignments, boot path, and RF boundaries',
        },
        {
          num: '02',
          name: 'Constrain',
          short: 'Rules make decisions explicit',
          input: 'Machine-readable ESP32-S3 rule pack (YAML) + part variant and stack-up assumptions',
          action: 'Evaluates decoupling, CHIP_PU reset timing, strapping loads, USB differential routing, and antenna keep-out',
          output: 'Executable checklist with explicit engineering assumptions and declared review scope',
        },
        {
          num: '03',
          name: 'Build',
          short: 'Tools operate on KiCad',
          input: 'Native .kicad_pro + .kicad_sch + .kicad_pcb project files',
          action: 'Constructs a normalized project graph, runs deterministic queries, and proposes narrow schematic/PCB edits',
          output: 'Small, inspectable native file diffs—KiCad always stays the single source of truth',
        },
        {
          num: '04',
          name: 'Verify',
          short: 'Evidence closes the loop',
          input: 'ERC / DRC / manufacturing findings + physical bench bring-up measurements',
          action: 'Attaches exact check outputs and bench test logs to the project revision and candidate blocks',
          output: 'Traceable evidence report; blocks are promoted only at the validation level they earned',
        },
      ],

      wbEyebrow: 'INSPECTABLE SPECIFICATION',
      wbHeading: 'Machine-readable rules & KiCad audit view',
      wbLead: 'Every rule serves both agents and engineers: pinpoint exact symbols, pins, nets, and footprints while keeping specification and hardware evidence status transparent.',
      wbBarTitle: 'kicad-graph :: esp32-s3-devboard.kicad_sch',
      wbPaneLeft: 'Rule Specification (YAML)',
      wbPaneRight: 'Structured Audit Targets & Findings',
      wbStatusLabels: { spec: 'Spec', check: 'Auto Check', evidence: 'HW Evidence' },
      wbRules: [
        {
          tab: 'Reset',
          file: 'rules/esp32s3/en-reset-network.yaml',
          yaml: `id: esp32s3.en-reset-network\nscope: schematic\nseverity: error\nchecks: [pullup_present, capacitance_in_range]\nevidence: [matched_symbols, measured_values, connected_nets]\nremediation: Add 10k pull-up and RC delay on CHIP_PU`,
          findings: [
            { target: 'NET: CHIP_PU · U1.3', kind: 'CHECK / FLOATING', message: 'Confirm the CHIP_PU / enable net is never floating and defines intentional power-on RC reset behavior.' },
            { target: 'AUTO-RESET · Q1 / Q2', kind: 'AUDIT / EXPLICIT', message: 'Make auto-reset transistor circuitry explicit when used so DTR/RTS interactions can be audited.' },
          ],
          status: { spec: 'Draft', check: 'Planned', evidence: 'Pending' },
        },
        {
          tab: 'Power',
          file: 'rules/esp32s3/power-decoupling.yaml',
          yaml: `id: esp32s3.power-decoupling\nscope: schematic\nseverity: error\nchecks: [rail_source_declared, local_decoupling, bulk_cap]\nevidence: [power_rails, regulator_budget, pin_caps]\nassumptions: peak_rf_tx_current_declared`,
          findings: [
            { target: 'RAIL: +3V3 · U2 (LDO)', kind: 'CHECK / BUDGET', message: 'Identify every required supply domain and flag undeclared regulator current or thermal assumptions.' },
            { target: 'PINS: VDD3P3 / VDD3P3_RTC', kind: 'CHECK / DECOUPLING', message: 'Verify local decoupling at supply pins, bulk capacitance, and consistent rail naming.' },
          ],
          status: { spec: 'Draft', check: 'Planned', evidence: 'Pending' },
        },
        {
          tab: 'Boot',
          file: 'rules/esp32s3/boot-strapping.yaml',
          yaml: `id: esp32s3.boot-strapping\nscope: schematic\nseverity: warning\nchecks: [strapping_loads, download_mode_path]\nevidence: [gpio0_net, gpio45_net, gpio46_net, attached_pulls]\nremediation: Document intended boot & flash entry`,
          findings: [
            { target: 'PINS: GPIO0 / GPIO3 / GPIO45 / GPIO46', kind: 'CHECK / LOADS', message: 'Identify all strapping pins and flag external pulls or peripherals that can alter sampled boot levels.' },
            { target: 'MODE: USB / UART DOWNLOAD', kind: 'AUDIT / PATH', message: 'Record the intended download-mode entry path explicitly in schematic notes and tests.' },
          ],
          status: { spec: 'Draft', check: 'Planned', evidence: 'Pending' },
        },
        {
          tab: 'Native USB',
          file: 'rules/esp32s3/native-usb-diffpair.yaml',
          yaml: `id: esp32s3.native-usb-diffpair\nscope: schematic+pcb\nseverity: error\nchecks: [diffpair_naming, esd_protection, stub_symmetry]\nevidence: [usb_dp_net, usb_dm_net, esd_part, track_skew]\ntarget_impedance: 90_ohm_differential`,
          findings: [
            { target: 'PAIR: USB_D+ / USB_D- · J1 → U1', kind: 'CHECK / CONTINUITY', message: 'Trace D+ and D− from MCU to USB-C connector, checking pair naming, ESD protection, and impedance intent.' },
            { target: 'PCB: ROUTING GEOMETRY', kind: 'CHECK / LAYOUT', message: 'Flag stubs, unexpected vias, and asymmetric differential traces with board-level object coordinates.' },
          ],
          status: { spec: 'Draft', check: 'Planned', evidence: 'Pending' },
        },
        {
          tab: 'RF & Antenna',
          file: 'rules/esp32s3/rf-antenna-keepout.yaml',
          yaml: `id: esp32s3.rf-antenna-keepout\nscope: pcb\nseverity: error\nchecks: [antenna_type_declared, keepout_clear, board_edge]\nevidence: [module_variant, copper_keepout_zone, rf_review_flag]\nreview_gate: mandatory_on_reference_deviation`,
          findings: [
            { target: 'ZONE: ANT_KEEPOUT · F.Cu / B.Cu', kind: 'CHECK / KEEPOUT', message: 'Distinguish module, external, and discrete RF layouts; declare antenna keep-out and board-edge assumptions.' },
            { target: 'GATE: RF LAYOUT CHANGE', kind: 'POLICY / REVIEW', message: 'Require dedicated RF engineering review whenever the reference layout or stack-up changes.' },
          ],
          status: { spec: 'Draft', check: 'Planned', evidence: 'Pending' },
        },
      ],

      focusEyebrow: 'FOCUS / 001',
      focusHeading: 'ESP32-S3, end to end',
      focusLead: 'We are turning one common development board into a complete, auditable reference: power, reset, native USB, boot strapping, decoupling, RF constraints, and fabrication checks.',
      focusPhases: [
        { label: '01 Specification', current: true },
        { label: '02 Rule Capture', current: true },
        { label: '03 Schematic', current: false },
        { label: '04 PCB Layout', current: false },
        { label: '05 Fabrication', current: false },
        { label: '06 Bring-up', current: false },
      ],
      focusLinks: [
        { title: 'ESP32-S3 Rules', sub: 'Power, enable/reset, strapping pins, native USB, and RF checks', href: '/en/rules/esp32-s3.html' },
        { title: 'ESP32-S3 DevBoard Project', sub: 'Target capabilities, definition of done, and current state', href: '/en/projects/esp32-s3-devboard.html' },
        { title: 'Public Roadmap', sub: 'Three-phase plan guided by real validation evidence', href: '/en/roadmap.html' },
        { title: 'Build Log 001', sub: "Why I'm Building AgentPCB — closing the hardware feedback loop", href: '/en/blog/why-agentpcb.html' },
      ],

      principlesEyebrow: 'DESIGN PRINCIPLES',
      principlesHeading: 'Three commitments for trustworthy hardware AI',
      principles: [
        {
          title: 'Readable by agents',
          desc: 'Structured inputs and outputs—project graphs, YAML rules, and object-level diagnostics—never screenshots and guesswork.',
        },
        {
          title: 'Reviewable by humans',
          desc: 'Every decision stays inspectable inside native KiCad files, with small diffs engineers can audit like code.',
        },
        {
          title: 'Grounded in evidence',
          desc: 'A “verified” label always points to the exact checks, declared assumptions, and bench measurements behind it.',
        },
      ],

      closingHeading: 'Start with the architecture, then inspect the first integration',
      closingLead: 'Review the three-layer model, the KiCad adapter design, and the ESP32-S3 rule specification.',
      closingPrimary: { label: 'Read the Docs', href: '/en/docs/' },
      closingSecondary: { label: 'KiCad Integration', href: '/en/tools/kicad-integration.html' },
    },
  },
};

export const PAGES = {
  zh: [
    {
      outPath: 'docs/index.html',
      url: '/docs/',
      altUrl: '/en/docs/',
      kicker: 'DOCUMENTATION · OVERVIEW',
      title: '介绍',
      metaTitle: '介绍 | AgentPCB',
      description: 'AgentPCB 是面向 AI 硬件智能体的开放基础设施层，提供工具、规则与带证据的验证模块。',
      lead: 'AgentPCB 是面向 AI 硬件智能体的开放基础设施层。它为智能体提供处理 PCB 设计所需的工具、规则和经过验证的电路知识，同时确保工程决策清晰、可审查。',
      toc: [
        { id: 'three-layers', label: '三个核心层' },
        { id: 'agent-loop', label: '典型智能体闭环' },
        { id: 'what-it-is-not', label: 'AgentPCB 不是什么' },
        { id: 'start-here', label: '从这里开始' },
      ],
      prev: null,
      next: { label: 'AgentPCB 工具', href: '/tools/' },
      body: `
        <div class="callout">
          <span class="callout-title">当前焦点</span>
          <p>首个参考平台是用 <strong>KiCad</strong> 设计的 <strong>ESP32-S3 开发板</strong>。重点不是做出一块新奇的板子，而是让从需求到制造的整条路径都可审计。</p>
        </div>

        <h2 id="three-layers">三个核心层</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>层</th><th>职责</th><th>输出</th></tr>
            </thead>
            <tbody>
              <tr><td>工具</td><td>读取和修改 EDA 项目</td><td>结构化项目数据与补丁</td></tr>
              <tr><td>规则</td><td>表达设计约束</td><td>可解释的检查与发现</td></tr>
              <tr><td>验证模块</td><td>封装经过验证的电路</td><td>带证据的可复用模块</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="agent-loop">典型智能体闭环</h2>
        <div class="code-block">
          <div class="code-block-head"><span>text · workflow</span><button type="button" class="copy-btn" data-copy-code data-copied-label="已复制">复制</button></div>
          <pre><code>设计意图
↓
读取项目 → 应用规则 → 提议变更 → 验证 → 人工审查
↑                                      ↓
└────────────── 证据与反馈 ────────────┘</code></pre>
        </div>

        <h2 id="what-it-is-not">AgentPCB 不是什么</h2>
        <ul>
          <li>不替代 KiCad，也不替代电子工程师。</li>
          <li>不在缺少明确证据时把设计称为“已验证”。</li>
          <li>不隐藏生成的变更；原生项目始终是事实来源。</li>
        </ul>

        <h2 id="start-here">从这里开始</h2>
        <ul>
          <li>阅读 <a href="/tools/kicad-integration.html">KiCad 集成</a>，了解原生工程文件如何转换为规范化图谱。</li>
          <li>查看 <a href="/rules/esp32-s3.html">ESP32-S3 规则</a>，了解首个完整规则包的覆盖范围。</li>
          <li>跟进 <a href="/projects/esp32-s3-devboard.html">ESP32-S3 开发板</a> 参考项目的推进状态。</li>
        </ul>
      `,
    },
    {
      outPath: 'tools/index.html',
      url: '/tools/',
      altUrl: '/en/tools/',
      kicker: 'LAYER 01 · TOOLS',
      title: 'AgentPCB 工具',
      metaTitle: 'AgentPCB 工具 | AgentPCB',
      description: 'AI 智能体与原生 EDA 工程文件之间的确定性桥梁：项目清单、原理图查询、规则运行器与补丁提议。',
      lead: '工具是 AI 智能体与原生工程文件之间的桥梁。每个工具都应提供边界清晰的操作、确定性的输出和有用的诊断，并让所有变更易于审查。',
      toc: [
        { id: 'initial-surface', label: '首批工具能力' },
        { id: 'integrations', label: '集成' },
      ],
      prev: { label: '架构介绍', href: '/docs/' },
      next: { label: 'KiCad 集成', href: '/tools/kicad-integration.html' },
      body: `
        <h2 id="initial-surface">首批工具能力</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>能力</th><th>状态</th><th>用途</th></tr>
            </thead>
            <tbody>
              <tr><td>项目清单</td><td><span class="status-tag">规划中</span></td><td>枚举图纸、符号、封装、网络与板层</td></tr>
              <tr><td>原理图查询</td><td><span class="status-tag is-active">设计中</span></td><td>回答具体的连接与器件问题</td></tr>
              <tr><td>规则运行器</td><td><span class="status-tag is-active">设计中</span></td><td>针对项目执行结构化检查</td></tr>
              <tr><td>补丁提议</td><td><span class="status-tag">规划中</span></td><td>生成小而可审查的项目变更</td></tr>
              <tr><td>证据报告</td><td><span class="status-tag">规划中</span></td><td>记录输入、发现与验证结果</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="integrations">集成</h2>
        <a class="index-card" href="/tools/kicad-integration.html">
          <div>
            <span class="index-card-title">KiCad 集成</span>
            <span class="index-card-desc">把原生 .kicad_pro / .kicad_sch / .kicad_pcb 视为可检查工程数据，输出结构化诊断与最小补丁差异。</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'tools/kicad-integration.html',
      url: '/tools/kicad-integration.html',
      altUrl: '/en/tools/kicad-integration.html',
      kicker: 'TOOLS · KICAD ADAPTER',
      title: 'KiCad 集成',
      metaTitle: 'KiCad 集成 | AgentPCB',
      description: 'AgentPCB 如何读取原生 KiCad 项目文件、构建规范化设计图谱并生成可审查的最小差异补丁。',
      lead: 'KiCad 集成把项目文件视为可检查的工程数据。智能体读取原生文件，构建规范化设计视图，再返回检查结果或供工程师审查的最小补丁。',
      toc: [
        { id: 'workflow', label: '工作流程' },
        { id: 'design-goals', label: '设计目标' },
        { id: 'first-milestone', label: '第一个里程碑' },
      ],
      prev: { label: 'AgentPCB 工具', href: '/tools/' },
      next: { label: 'AgentPCB 规则', href: '/rules/' },
      body: `
        <h2 id="workflow">工作流程</h2>
        <div class="code-block">
          <div class="code-block-head"><span>text · kicad pipeline</span><button type="button" class="copy-btn" data-copy-code data-copied-label="已复制">复制</button></div>
          <pre><code>.kicad_pro + .kicad_sch + .kicad_pcb
↓
规范化项目图谱
↓
规则 / 查询 / 变更
↓
报告 + 可审查文件差异</code></pre>
        </div>

        <h2 id="design-goals">设计目标</h2>
        <h3>确定性检查</h3>
        <p>同一项目版本和规则集应产生相同结果。输出需要定位到具体符号、引脚、网络、封装或电路板对象。</p>
        <h3>小步变更</h3>
        <p>生成的修改应足够小，能像普通工程差异一样被审查。大范围重写容易生成，却难以建立信任。</p>
        <h3>原生文件归属</h3>
        <p>KiCad 始终是事实来源。使用检查能力不应要求转换到专有设计格式。</p>

        <h2 id="first-milestone">第一个里程碑</h2>
        <p>初版适配器围绕 <a href="/projects/esp32-s3-devboard.html">ESP32-S3 开发板</a> 提供项目与图纸清单、电源网络查询、符号封装一致性检查，以及 <a href="/rules/esp32-s3.html">ESP32-S3 规则集</a> 的结构化输出。</p>
      `,
    },
    {
      outPath: 'rules/index.html',
      url: '/rules/',
      altUrl: '/en/rules/',
      kicker: 'LAYER 02 · RULES',
      title: 'AgentPCB 规则',
      metaTitle: 'AgentPCB 规则 | AgentPCB',
      description: '把工程意图转化为智能体可执行、人类可审计的结构化规则定义。',
      lead: '规则把工程意图变成智能体可执行、人类可审计的检查。有效规则不只有“通过/失败”，还会说明范围、假设、证据、严重级别和修复方法。',
      toc: [
        { id: 'rule-anatomy', label: '规则结构' },
        { id: 'first-rule-pack', label: '首个规则包' },
      ],
      prev: { label: 'KiCad 集成', href: '/tools/kicad-integration.html' },
      next: { label: 'ESP32-S3 规则', href: '/rules/esp32-s3.html' },
      body: `
        <h2 id="rule-anatomy">规则结构</h2>
        <div class="code-block">
          <div class="code-block-head"><span>yaml · rule schema example</span><button type="button" class="copy-btn" data-copy-code data-copied-label="已复制">复制</button></div>
          <pre><code>id: esp32s3.en-reset-network
scope: schematic
severity: error
checks: [pullup_present, capacitance_in_range]
evidence: [matched_symbols, measured_values, connected_nets]</code></pre>
        </div>

        <h2 id="first-rule-pack">首个规则包</h2>
        <a class="index-card" href="/rules/esp32-s3.html">
          <div>
            <span class="index-card-title">ESP32-S3 规则</span>
            <span class="index-card-desc">覆盖电源、使能复位、启动配置、原生 USB 与射频天线的实用设计审查规范。</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'rules/esp32-s3.html',
      url: '/rules/esp32-s3.html',
      altUrl: '/en/rules/esp32-s3.html',
      kicker: 'RULES · ESP32-S3 PACK',
      title: 'ESP32-S3 规则',
      metaTitle: 'ESP32-S3 规则 | AgentPCB',
      description: '覆盖电源、使能与复位、启动配置、原生 USB 及射频天线的 ESP32-S3 工程设计检查规范。',
      lead: '首个规则包覆盖实用 ESP32-S3 电路板所需的设计检查。它是一份持续完善的工程规范，不代表认证。',
      toc: [
        { id: 'coverage', label: '覆盖范围' },
        { id: 'rule-status', label: '规则状态' },
      ],
      prev: { label: 'AgentPCB 规则', href: '/rules/' },
      next: { label: '验证模块', href: '/blocks/' },
      body: `
        <div class="callout callout-warn">
          <span class="callout-title">仍需工程审查</span>
          <p>器件数值与约束必须依据项目使用的具体 ESP32-S3 型号、模组或芯片方案、外设、叠层以及 Espressif 官方文档逐项核对。</p>
        </div>

        <h2 id="coverage">覆盖范围</h2>
        <h3>电源</h3>
        <ul>
          <li>识别每个必要电源域及其来源。</li>
          <li>检查相关电源引脚附近的本地去耦。</li>
          <li>标记未声明的稳压器电流与散热假设。</li>
          <li>检查大容量电容和电源网络命名一致性。</li>
        </ul>

        <h3>使能与复位</h3>
        <ul>
          <li>确保 <code>CHIP_PU</code> / 使能网络未悬空。</li>
          <li>说明复位网络及其上电行为。</li>
          <li>使用自动复位电路时明确其连接方式。</li>
        </ul>

        <h3>启动配置</h3>
        <ul>
          <li>识别启动配置引脚及其全部负载。</li>
          <li>标记可能改变采样电平的外部上拉、下拉或外设。</li>
          <li>记录进入下载模式的预期路径。</li>
        </ul>

        <h3>原生 USB</h3>
        <ul>
          <li>从 MCU 到连接器追踪 D+ 与 D−。</li>
          <li>检查差分对命名、连通性、防护与阻抗设计意图。</li>
          <li>标记支路、非预期过孔和不对称走线。</li>
        </ul>

        <h3>射频与天线</h3>
        <ul>
          <li>区分模组天线、外置天线和离散射频设计。</li>
          <li>声明天线禁布区和板边假设。</li>
          <li>修改参考布局时要求专项射频审查。</li>
        </ul>

        <h2 id="rule-status">规则状态</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>区域</th><th>规范</th><th>自动检查</th><th>硬件证据</th></tr>
            </thead>
            <tbody>
              <tr><td>电源</td><td><span class="status-tag is-draft">草案</span></td><td><span class="status-tag">规划中</span></td><td>待补充</td></tr>
              <tr><td>复位</td><td><span class="status-tag is-draft">草案</span></td><td><span class="status-tag">规划中</span></td><td>待补充</td></tr>
              <tr><td>启动</td><td><span class="status-tag is-draft">草案</span></td><td><span class="status-tag">规划中</span></td><td>待补充</td></tr>
              <tr><td>USB</td><td><span class="status-tag is-draft">草案</span></td><td><span class="status-tag">规划中</span></td><td>待补充</td></tr>
              <tr><td>射频</td><td><span class="status-tag is-draft">草案</span></td><td><span class="status-tag">规划中</span></td><td>待补充</td></tr>
            </tbody>
          </table>
        </div>
      `,
    },
    {
      outPath: 'blocks/index.html',
      url: '/blocks/',
      altUrl: '/en/blocks/',
      kicker: 'LAYER 03 · VERIFIED BLOCKS',
      title: '验证模块',
      metaTitle: '验证模块 | AgentPCB',
      description: '附带明确设计假设、可追溯来源与分级硬件验证证据的可复用电路单元。',
      lead: '验证模块是可复用的电路单元，其设计假设和验证证据会随模块一同交付，而不是一段来源不明的原理图。',
      toc: [
        { id: 'evidence-levels', label: '证据等级' },
        { id: 'initial-candidates', label: '首批候选' },
      ],
      prev: { label: 'ESP32-S3 规则', href: '/rules/esp32-s3.html' },
      next: { label: '项目总览', href: '/projects/' },
      body: `
        <h2 id="evidence-levels">证据等级</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>等级</th><th>含义</th></tr>
            </thead>
            <tbody>
              <tr><td>已定义</td><td>接口、约束和预期行为已有文档</td></tr>
              <tr><td>已审查</td><td>原理图与布局通过声明的审查清单</td></tr>
              <tr><td>已测试</td><td>实物完成声明的台架测试</td></tr>
              <tr><td>经现场验证</td><td>在明确条件下积累了可追踪的使用记录</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="initial-candidates">首批候选</h2>
        <ul>
          <li>ESP32-S3 电源与去耦</li>
          <li>带防护的 USB-C 设备端输入</li>
          <li>使能、启动与自动复位网络</li>
        </ul>

        <div class="callout">
          <span class="callout-title">证据底线</span>
          <p>在对应证据公开前，任何模块都不会标注为“已通过硬件测试”。</p>
        </div>
      `,
    },
    {
      outPath: 'projects/index.html',
      url: '/projects/',
      altUrl: '/en/projects/',
      kicker: 'REFERENCE HARDWARE',
      title: '项目',
      metaTitle: '项目 | AgentPCB',
      description: '把 AgentPCB 工具与规则落到具体、可审查参考硬件上的实践项目。',
      lead: '项目把 AgentPCB 的工具和规则落到具体、可审查的硬件上。',
      toc: [{ id: 'active-reference', label: '当前参考项目' }],
      prev: { label: '验证模块', href: '/blocks/' },
      next: { label: 'ESP32-S3 开发板', href: '/projects/esp32-s3-devboard.html' },
      body: `
        <h2 id="active-reference">当前参考项目</h2>
        <a class="index-card" href="/projects/esp32-s3-devboard.html">
          <div>
            <span class="index-card-title">ESP32-S3 开发板</span>
            <span class="index-card-desc">一块紧凑的参考开发板，用于开发 KiCad 集成、首个规则包以及验证模块的证据模型。</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'projects/esp32-s3-devboard.html',
      url: '/projects/esp32-s3-devboard.html',
      altUrl: '/en/projects/esp32-s3-devboard.html',
      kicker: 'PROJECT · REF-001',
      title: 'ESP32-S3 开发板',
      metaTitle: 'ESP32-S3 开发板 | AgentPCB',
      description: 'AgentPCB 首个用 KiCad 设计的 ESP32-S3 参考开发板：目标能力、完成标准与当前阶段。',
      lead: 'AgentPCB 的首个参考项目是一块用 KiCad 设计的 ESP32-S3 开发板。它刻意选择熟悉的形态，真正的价值在于让每项假设、规则、变更和验证过程都清晰可见。',
      toc: [
        { id: 'target-capabilities', label: '目标能力' },
        { id: 'definition-of-done', label: '完成标准' },
        { id: 'current-phase', label: '当前阶段' },
      ],
      prev: { label: '项目总览', href: '/projects/' },
      next: { label: '公开路线图', href: '/roadmap.html' },
      body: `
        <h2 id="target-capabilities">目标能力</h2>
        <ul>
          <li>ESP32-S3 计算核心</li>
          <li>USB-C 供电与原生 USB 数据</li>
          <li>稳定的 3.3 V 电源域</li>
          <li>启动与复位控制</li>
          <li>调试与扩展接口</li>
          <li>可审查的射频与天线约束</li>
        </ul>

        <h2 id="definition-of-done">完成标准</h2>
        <ul>
          <li>原生 KiCad 项目完整且可复现。</li>
          <li>随项目版本发布 ESP32-S3 规则检查结果。</li>
          <li>ERC、DRC 与制造检查通过，或附带明确豁免。</li>
          <li>记录上电调试步骤和台架结果。</li>
          <li>只有达到对应证据等级的部分才会升级为验证模块。</li>
        </ul>

        <h2 id="current-phase">当前阶段</h2>
        <div class="callout">
          <span class="callout-title">推进进度</span>
          <p><strong>规格定义 → 规则提取</strong> → 原理图 → 布局 → 制造 → 上电调试</p>
          <p>项目目前处于规格定义与规则提取阶段。</p>
        </div>
      `,
    },
    {
      outPath: 'roadmap.html',
      url: '/roadmap.html',
      altUrl: '/en/roadmap.html',
      kicker: 'PUBLIC ROADMAP',
      title: '路线图',
      metaTitle: '路线图 | AgentPCB',
      description: '以验证证据进展为主线的 AgentPCB 公开路线图。',
      lead: '路线图以证据进展为主线，而不是堆积功能数量。',
      toc: [
        { id: 'now', label: '现在 — 打好基础' },
        { id: 'next', label: '下一步 — 第一块板' },
        { id: 'later', label: '之后 — 扩展复用' },
        { id: 'north-star', label: '长期目标' },
      ],
      prev: { label: 'ESP32-S3 开发板', href: '/projects/esp32-s3-devboard.html' },
      next: { label: '构建日志', href: '/blog/' },
      body: `
        <h2 id="now">现在 — 打好基础</h2>
        <ul>
          <li>定义 ESP32-S3 参考架构</li>
          <li>编写首个机器可读规则包</li>
          <li>构建 KiCad 项目清单与查询接口</li>
          <li>发布官网与构建日志</li>
        </ul>

        <h2 id="next">下一步 — 第一块板</h2>
        <ul>
          <li>完成原理图与 PCB 布局</li>
          <li>执行结构化 ERC、DRC 与制造审查</li>
          <li>打样并记录上电调试</li>
          <li>按实际证据等级发布首批验证模块</li>
        </ul>

        <h2 id="later">之后 — 扩展复用</h2>
        <ul>
          <li>稳定公开规则格式</li>
          <li>加入补丁提议与更完整的证据报告</li>
          <li>将规则包扩展到 ESP32-S3 之外</li>
          <li>支持外部贡献与独立验证</li>
        </ul>

        <h2 id="north-star">长期目标</h2>
        <p>AI 智能体应能从硬件需求出发，在原生工程工具中安全工作，解释每项重要决策，并通过真实验证结果持续改进。</p>
      `,
    },
    {
      outPath: 'blog/index.html',
      url: '/blog/',
      altUrl: '/en/blog/',
      kicker: 'BUILD LOG',
      title: '构建日志',
      metaTitle: '构建日志 | AgentPCB',
      description: '记录构建 AI 辅助硬件设计开放基础设施过程中的关键思考与进展。',
      lead: '记录构建 AI 辅助硬件设计开放基础设施过程中的关键思考与进展。',
      toc: [{ id: 'latest', label: '最新文章' }],
      prev: { label: '公开路线图', href: '/roadmap.html' },
      next: { label: '为什么我要做 AgentPCB', href: '/blog/why-agentpcb.html' },
      body: `
        <h2 id="latest">最新文章</h2>
        <a class="index-card" href="/blog/why-agentpcb.html">
          <div>
            <span class="index-card-title">为什么我要做 AgentPCB</span>
            <span class="index-card-desc">构建日志 001 · 硬件智能体需要的不只是聊天界面，还需要精确工具、明确规则，以及从生成文件走向实测硬件的可信路径。</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'blog/why-agentpcb.html',
      url: '/blog/why-agentpcb.html',
      altUrl: '/en/blog/why-agentpcb.html',
      kicker: '构建日志 001 · 阅读约 6 分钟',
      title: '为什么我要做 AgentPCB',
      metaTitle: '为什么我要做 AgentPCB | AgentPCB',
      description: '为什么 AI 硬件智能体需要工具、规则和验证模块三层基础设施，以及为什么从 ESP32-S3 开始。',
      lead: 'AI 可以写代码、运行测试，并在几秒内完成一次反馈循环。硬件不同：一张看起来合理的原理图仍可能藏着错误，而发现它的代价可能是一批打样板和数天延误。',
      toc: [
        { id: 'missing-infra', label: '缺失的基础设施' },
        { id: 'why-esp32-s3', label: '为什么从 ESP32-S3 开始' },
        { id: 'build-in-public', label: '开放构建' },
      ],
      prev: { label: '构建日志', href: '/blog/' },
      next: null,
      body: `
        <p>这正是我构建 AgentPCB 的原因。</p>

        <h2 id="missing-infra">缺失的基础设施</h2>
        <p>一个真正有用的 AI 硬件智能体至少需要三样东西：</p>
        <ul>
          <li><strong>工具</strong>：操作原生 EDA 项目并返回精确、结构化的结果。</li>
          <li><strong>规则</strong>：把工程约束变成可重复、可解释的检查。</li>
          <li><strong>验证模块</strong>：让电路假设与真实世界的证据一起流转。</li>
        </ul>
        <p>生成只是其中一步。更重要的问题是：设计能否被检查、质疑、复现，并最终获得信任。</p>

        <h2 id="why-esp32-s3">为什么从 ESP32-S3 开始</h2>
        <p>ESP32-S3 足够复杂，能暴露电源、启动配置、USB、射频和布局中的真实问题；同时又足够常见，便于将设计选择与成熟工程实践比较。</p>
        <p>目标是打通完整的垂直切片：一个 KiCad 项目、一套实用规则包，以及一条有文档记录的制造与上电调试路径。</p>

        <h2 id="build-in-public">开放构建</h2>
        <p>AgentPCB 会通过具体产物成长，而不是依赖承诺。规则会写清适用范围，工具会返回可审查的结果，“已验证”意味着证据可见、假设明确。</p>
        <p>第一个有用的里程碑很简单：让智能体充分理解一个 ESP32-S3 KiCad 项目，能够发现真实问题，并清楚解释原因。</p>
        <p>工作就从这里开始。</p>
      `,
    },
  ],

  en: [
    {
      outPath: 'en/docs/index.html',
      url: '/en/docs/',
      altUrl: '/docs/',
      kicker: 'DOCUMENTATION · OVERVIEW',
      title: 'Introduction',
      metaTitle: 'Introduction | AgentPCB',
      description: 'AgentPCB is an open infrastructure layer giving AI hardware agents deterministic tools, explicit rules, and evidence-backed circuit blocks.',
      lead: 'AgentPCB is an open infrastructure layer for AI hardware agents. It gives an agent the tools, rules, and verified circuit knowledge needed to work on PCB designs without hiding engineering decisions behind a black box.',
      toc: [
        { id: 'the-model', label: 'The model' },
        { id: 'agent-loop', label: 'A typical agent loop' },
        { id: 'what-it-is-not', label: 'What AgentPCB is not' },
        { id: 'start-here', label: 'Start here' },
      ],
      prev: null,
      next: { label: 'AgentPCB Tools', href: '/en/tools/' },
      body: `
        <div class="callout">
          <span class="callout-title">Current Focus</span>
          <p>The first reference platform is an <strong>ESP32-S3 development board in KiCad</strong>. Its purpose is to make the entire path from requirements to fabrication auditable.</p>
        </div>

        <h2 id="the-model">The model</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>Layer</th><th>Responsibility</th><th>Output</th></tr>
            </thead>
            <tbody>
              <tr><td>Tools</td><td>Read and change EDA projects</td><td>Structured project data and patches</td></tr>
              <tr><td>Rules</td><td>Express design constraints</td><td>Explainable checks and findings</td></tr>
              <tr><td>Verified Blocks</td><td>Package proven circuits</td><td>Reusable blocks with evidence</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="agent-loop">A typical agent loop</h2>
        <div class="code-block">
          <div class="code-block-head"><span>text · workflow</span><button type="button" class="copy-btn" data-copy-code data-copied-label="Copied">Copy</button></div>
          <pre><code>design intent
↓
read project → apply rules → propose change → validate → human review
↑                                                    ↓
└──────────────────── evidence &amp; feedback ───────────┘</code></pre>
        </div>

        <h2 id="what-it-is-not">What AgentPCB is not</h2>
        <ul>
          <li>It is not a replacement for KiCad or an electrical engineer.</li>
          <li>It does not call a design “verified” without declaring the evidence.</li>
          <li>It does not hide generated changes; the native project remains the source of truth.</li>
        </ul>

        <h2 id="start-here">Start here</h2>
        <ul>
          <li>Read the <a href="/en/tools/kicad-integration.html">KiCad integration</a>.</li>
          <li>Review the <a href="/en/rules/esp32-s3.html">ESP32-S3 rules</a>.</li>
          <li>Follow the <a href="/en/projects/esp32-s3-devboard.html">ESP32-S3 DevBoard</a> reference project.</li>
        </ul>
      `,
    },
    {
      outPath: 'en/tools/index.html',
      url: '/en/tools/',
      altUrl: '/tools/',
      kicker: 'LAYER 01 · TOOLS',
      title: 'AgentPCB Tools',
      metaTitle: 'AgentPCB Tools | AgentPCB',
      description: 'Narrow, deterministic interfaces bridging AI hardware agents and native EDA project files.',
      lead: 'Tools are the bridge between an AI agent and native engineering artifacts. Each tool should expose narrow operations with deterministic outputs, useful diagnostics, and changes that remain easy to review.',
      toc: [
        { id: 'initial-surface', label: 'Initial tool surface' },
        { id: 'integration', label: 'Integration' },
      ],
      prev: { label: 'Introduction', href: '/en/docs/' },
      next: { label: 'KiCad Integration', href: '/en/tools/kicad-integration.html' },
      body: `
        <h2 id="initial-surface">Initial tool surface</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>Capability</th><th>Status</th><th>Purpose</th></tr>
            </thead>
            <tbody>
              <tr><td>Project inventory</td><td><span class="status-tag">Planned</span></td><td>Enumerate sheets, symbols, footprints, nets, and board layers</td></tr>
              <tr><td>Schematic query</td><td><span class="status-tag is-active">In design</span></td><td>Answer targeted connectivity and component questions</td></tr>
              <tr><td>Rule runner</td><td><span class="status-tag is-active">In design</span></td><td>Evaluate structured checks against the project</td></tr>
              <tr><td>Patch proposal</td><td><span class="status-tag">Planned</span></td><td>Produce small, inspectable project changes</td></tr>
              <tr><td>Evidence report</td><td><span class="status-tag">Planned</span></td><td>Record inputs, findings, and validation results</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="integration">Integration</h2>
        <a class="index-card" href="/en/tools/kicad-integration.html">
          <div>
            <span class="index-card-title">KiCad Integration</span>
            <span class="index-card-desc">Read native .kicad_pro / .kicad_sch / .kicad_pcb files as normalized engineering data and emit minimal diffs.</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'en/tools/kicad-integration.html',
      url: '/en/tools/kicad-integration.html',
      altUrl: '/tools/kicad-integration.html',
      kicker: 'TOOLS · KICAD ADAPTER',
      title: 'KiCad Integration',
      metaTitle: 'KiCad Integration | AgentPCB',
      description: 'How AgentPCB reads native KiCad projects, constructs a normalized graph, and outputs minimal reviewable diffs.',
      lead: 'The KiCad integration treats project files as inspectable engineering data. The agent reads native artifacts, builds a normalized view of the design, and returns findings or a minimal patch for review.',
      toc: [
        { id: 'proposed-flow', label: 'Proposed flow' },
        { id: 'design-goals', label: 'Design goals' },
        { id: 'first-milestone', label: 'First milestone' },
      ],
      prev: { label: 'AgentPCB Tools', href: '/en/tools/' },
      next: { label: 'AgentPCB Rules', href: '/en/rules/' },
      body: `
        <h2 id="proposed-flow">Proposed flow</h2>
        <div class="code-block">
          <div class="code-block-head"><span>text · kicad pipeline</span><button type="button" class="copy-btn" data-copy-code data-copied-label="Copied">Copy</button></div>
          <pre><code>.kicad_pro + .kicad_sch + .kicad_pcb
↓
normalized project graph
↓
rules / queries / changes
↓
report + reviewable file diff</code></pre>
        </div>

        <h2 id="design-goals">Design goals</h2>
        <h3>Deterministic inspection</h3>
        <p>The same project revision and rule set should produce the same findings. Output identifies the exact symbol, pin, net, footprint, or board object involved.</p>
        <h3>Small edits</h3>
        <p>Generated changes should be narrow enough to review as a normal engineering diff. Large rewrites make authorship easy and trust difficult.</p>
        <h3>Native ownership</h3>
        <p>KiCad stays the source of truth. AgentPCB does not require a proprietary format to use its checks.</p>

        <h2 id="first-milestone">First milestone</h2>
        <p>The initial adapter focuses on the <a href="/en/projects/esp32-s3-devboard.html">ESP32-S3 DevBoard</a>: project and sheet inventory, power-rail queries, symbol-to-footprint consistency checks, and structured <a href="/en/rules/esp32-s3.html">ESP32-S3 rule output</a>.</p>
      `,
    },
    {
      outPath: 'en/rules/index.html',
      url: '/en/rules/',
      altUrl: '/rules/',
      kicker: 'LAYER 02 · RULES',
      title: 'AgentPCB Rules',
      metaTitle: 'AgentPCB Rules | AgentPCB',
      description: 'Machine-readable engineering rules naming scope, assumptions, evidence, severity, and remediation.',
      lead: 'Rules translate engineering intent into checks an agent can execute and a human can audit. A useful rule names its scope, assumptions, evidence, severity, and remediation—not only pass or fail.',
      toc: [
        { id: 'rule-anatomy', label: 'Rule anatomy' },
        { id: 'first-rule-pack', label: 'First rule pack' },
      ],
      prev: { label: 'KiCad Integration', href: '/en/tools/kicad-integration.html' },
      next: { label: 'ESP32-S3 Rules', href: '/en/rules/esp32-s3.html' },
      body: `
        <h2 id="rule-anatomy">Rule anatomy</h2>
        <div class="code-block">
          <div class="code-block-head"><span>yaml · rule schema example</span><button type="button" class="copy-btn" data-copy-code data-copied-label="Copied">Copy</button></div>
          <pre><code>id: esp32s3.en-reset-network
scope: schematic
severity: error
checks: [pullup_present, capacitance_in_range]
evidence: [matched_symbols, measured_values, connected_nets]</code></pre>
        </div>

        <h2 id="first-rule-pack">First rule pack</h2>
        <a class="index-card" href="/en/rules/esp32-s3.html">
          <div>
            <span class="index-card-title">ESP32-S3 Rules</span>
            <span class="index-card-desc">Practical engineering checks covering power rails, enable/reset, strapping pins, native USB, and RF layout.</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'en/rules/esp32-s3.html',
      url: '/en/rules/esp32-s3.html',
      altUrl: '/rules/esp32-s3.html',
      kicker: 'RULES · ESP32-S3 PACK',
      title: 'ESP32-S3 Rules',
      metaTitle: 'ESP32-S3 Rules | AgentPCB',
      description: 'Working design specification for ESP32-S3 boards covering power, reset, boot strapping, native USB, and RF.',
      lead: 'This first rule pack captures the checks needed for a practical ESP32-S3 board. It is a working specification, not a certification claim.',
      toc: [
        { id: 'coverage', label: 'Coverage' },
        { id: 'rule-status', label: 'Rule status' },
      ],
      prev: { label: 'AgentPCB Rules', href: '/en/rules/' },
      next: { label: 'Verified Blocks', href: '/en/blocks/' },
      body: `
        <div class="callout callout-warn">
          <span class="callout-title">Engineering Review Required</span>
          <p>Values and constraints must be checked against the exact ESP32-S3 variant, module or chip implementation, peripherals, stack-up, and Espressif documentation used by the project.</p>
        </div>

        <h2 id="coverage">Coverage</h2>
        <h3>Power</h3>
        <ul>
          <li>Identify every required supply domain and its source.</li>
          <li>Verify local decoupling at the relevant supply pins.</li>
          <li>Flag undeclared regulator current or thermal assumptions.</li>
          <li>Check bulk capacitance and rail naming consistency.</li>
        </ul>

        <h3>Enable and reset</h3>
        <ul>
          <li>Confirm the <code>CHIP_PU</code> / enable net is not floating.</li>
          <li>Describe the reset network and intended power-on behavior.</li>
          <li>Make auto-reset circuitry explicit when used.</li>
        </ul>

        <h3>Boot configuration</h3>
        <ul>
          <li>Identify strapping pins and every attached load.</li>
          <li>Flag pulls or peripherals that can change sampled levels.</li>
          <li>Record the intended download-mode entry path.</li>
        </ul>

        <h3>Native USB</h3>
        <ul>
          <li>Trace D+ and D− from MCU to connector.</li>
          <li>Check pair naming, continuity, protection, and impedance intent.</li>
          <li>Flag stubs, unexpected vias, and asymmetric routing.</li>
        </ul>

        <h3>RF and antenna</h3>
        <ul>
          <li>Distinguish module, external, and discrete RF layouts.</li>
          <li>Declare antenna keep-out and board-edge assumptions.</li>
          <li>Require RF-specific review when the reference layout changes.</li>
        </ul>

        <h2 id="rule-status">Rule status</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>Area</th><th>Specification</th><th>Automated check</th><th>Hardware evidence</th></tr>
            </thead>
            <tbody>
              <tr><td>Power</td><td><span class="status-tag is-draft">Draft</span></td><td><span class="status-tag">Planned</span></td><td>Pending</td></tr>
              <tr><td>Reset</td><td><span class="status-tag is-draft">Draft</span></td><td><span class="status-tag">Planned</span></td><td>Pending</td></tr>
              <tr><td>Boot</td><td><span class="status-tag is-draft">Draft</span></td><td><span class="status-tag">Planned</span></td><td>Pending</td></tr>
              <tr><td>USB</td><td><span class="status-tag is-draft">Draft</span></td><td><span class="status-tag">Planned</span></td><td>Pending</td></tr>
              <tr><td>RF</td><td><span class="status-tag is-draft">Draft</span></td><td><span class="status-tag">Planned</span></td><td>Pending</td></tr>
            </tbody>
          </table>
        </div>
      `,
    },
    {
      outPath: 'en/blocks/index.html',
      url: '/en/blocks/',
      altUrl: '/blocks/',
      kicker: 'LAYER 03 · VERIFIED BLOCKS',
      title: 'Verified Blocks',
      metaTitle: 'Verified Blocks | AgentPCB',
      description: 'Reusable circuit units carrying explicit design assumptions and graded hardware validation evidence.',
      lead: 'A Verified Block is a reusable circuit unit whose assumptions and evidence travel with the design—not an unexplained schematic fragment.',
      toc: [
        { id: 'evidence-levels', label: 'Evidence levels' },
        { id: 'initial-candidates', label: 'Initial candidates' },
      ],
      prev: { label: 'ESP32-S3 Rules', href: '/en/rules/esp32-s3.html' },
      next: { label: 'Projects', href: '/en/projects/' },
      body: `
        <h2 id="evidence-levels">Evidence levels</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead>
              <tr><th>Level</th><th>Meaning</th></tr>
            </thead>
            <tbody>
              <tr><td>Specified</td><td>Interface, constraints, and intended behavior are documented</td></tr>
              <tr><td>Reviewed</td><td>Schematic and layout passed the declared review checklist</td></tr>
              <tr><td>Tested</td><td>A physical build completed the declared bench tests</td></tr>
              <tr><td>Field-proven</td><td>The block accumulated tracked use under stated conditions</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="initial-candidates">Initial candidates</h2>
        <ul>
          <li>ESP32-S3 power and decoupling</li>
          <li>USB-C device input with protection</li>
          <li>Enable, boot, and auto-reset network</li>
        </ul>

        <div class="callout">
          <span class="callout-title">Evidence Bar</span>
          <p>No block is labeled hardware-tested until the corresponding evidence is published.</p>
        </div>
      `,
    },
    {
      outPath: 'en/projects/index.html',
      url: '/en/projects/',
      altUrl: '/projects/',
      kicker: 'REFERENCE HARDWARE',
      title: 'Projects',
      metaTitle: 'Projects | AgentPCB',
      description: 'Concrete, reviewable hardware projects putting AgentPCB tools and rules into practice.',
      lead: "Projects turn AgentPCB's tools and rules into concrete, reviewable hardware.",
      toc: [{ id: 'active-reference', label: 'Active reference' }],
      prev: { label: 'Verified Blocks', href: '/en/blocks/' },
      next: { label: 'ESP32-S3 DevBoard', href: '/en/projects/esp32-s3-devboard.html' },
      body: `
        <h2 id="active-reference">Active reference</h2>
        <a class="index-card" href="/en/projects/esp32-s3-devboard.html">
          <div>
            <span class="index-card-title">ESP32-S3 DevBoard</span>
            <span class="index-card-desc">A compact reference board used to develop the KiCad integration, the first rule pack, and the Verified Blocks evidence model.</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'en/projects/esp32-s3-devboard.html',
      url: '/en/projects/esp32-s3-devboard.html',
      altUrl: '/projects/esp32-s3-devboard.html',
      kicker: 'PROJECT · REF-001',
      title: 'ESP32-S3 DevBoard',
      metaTitle: 'ESP32-S3 DevBoard | AgentPCB',
      description: 'First AgentPCB reference board designed in KiCad with auditable assumptions, rules, and bring-up steps.',
      lead: 'The first AgentPCB reference project is an ESP32-S3 development board designed in KiCad. The value is in making every assumption, rule, change, and validation step visible.',
      toc: [
        { id: 'target-capabilities', label: 'Target capabilities' },
        { id: 'definition-of-done', label: 'Definition of done' },
        { id: 'current-state', label: 'Current state' },
      ],
      prev: { label: 'Projects', href: '/en/projects/' },
      next: { label: 'Public Roadmap', href: '/en/roadmap.html' },
      body: `
        <h2 id="target-capabilities">Target capabilities</h2>
        <ul>
          <li>ESP32-S3 compute core</li>
          <li>USB-C power and native USB data</li>
          <li>Stable 3.3 V power domain</li>
          <li>Boot and reset controls</li>
          <li>Debug and expansion access</li>
          <li>Reviewable RF and antenna constraints</li>
        </ul>

        <h2 id="definition-of-done">Definition of done</h2>
        <ul>
          <li>Native KiCad project is complete and reproducible.</li>
          <li>ESP32-S3 findings are published with the project revision.</li>
          <li>ERC, DRC, and manufacturing checks pass or carry explicit waivers.</li>
          <li>Bring-up steps and bench results are recorded.</li>
          <li>Reusable portions are promoted only at the evidence level they earned.</li>
        </ul>

        <h2 id="current-state">Current state</h2>
        <div class="callout">
          <span class="callout-title">Active Phase</span>
          <p><strong>Specification → rule capture</strong> → schematic → layout → fabrication → bring-up</p>
          <p>The project is currently in the specification and rule-capture phase.</p>
        </div>
      `,
    },
    {
      outPath: 'en/roadmap.html',
      url: '/en/roadmap.html',
      altUrl: '/roadmap.html',
      kicker: 'PUBLIC ROADMAP',
      title: 'Roadmap',
      metaTitle: 'Roadmap | AgentPCB',
      description: 'Evidence-driven public roadmap for AgentPCB tools, rule packs, and reference hardware.',
      lead: 'The roadmap follows evidence, not feature count.',
      toc: [
        { id: 'now', label: 'Now — Foundation' },
        { id: 'next', label: 'Next — First board' },
        { id: 'later', label: 'Later — Reuse' },
        { id: 'north-star', label: 'North star' },
      ],
      prev: { label: 'ESP32-S3 DevBoard', href: '/en/projects/esp32-s3-devboard.html' },
      next: { label: 'Build Log', href: '/en/blog/' },
      body: `
        <h2 id="now">Now — Foundation</h2>
        <ul>
          <li>Define the ESP32-S3 reference architecture</li>
          <li>Specify the first machine-readable rule pack</li>
          <li>Build the KiCad project inventory and query interface</li>
          <li>Publish the website and build log</li>
        </ul>

        <h2 id="next">Next — First board</h2>
        <ul>
          <li>Complete schematic and PCB layout</li>
          <li>Run structured ERC, DRC, and manufacturing reviews</li>
          <li>Fabricate and document bring-up</li>
          <li>Publish initial Verified Blocks at their earned evidence level</li>
        </ul>

        <h2 id="later">Later — Reuse</h2>
        <ul>
          <li>Stabilize a public rule schema</li>
          <li>Add patch proposals and richer evidence reports</li>
          <li>Expand rule packs beyond ESP32-S3</li>
          <li>Enable external contributions and independent verification</li>
        </ul>

        <h2 id="north-star">North star</h2>
        <p>An AI agent should be able to take a hardware requirement, work safely inside native engineering tools, explain every important decision, and improve through real validation results.</p>
      `,
    },
    {
      outPath: 'en/blog/index.html',
      url: '/en/blog/',
      altUrl: '/blog/',
      kicker: 'BUILD LOG',
      title: 'Build Log',
      metaTitle: 'Build Log | AgentPCB',
      description: 'Short engineering notes from building open infrastructure for AI-assisted hardware design.',
      lead: 'Short notes from building open infrastructure for AI-assisted hardware design.',
      toc: [{ id: 'latest', label: 'Latest' }],
      prev: { label: 'Public Roadmap', href: '/en/roadmap.html' },
      next: { label: "Why I'm Building AgentPCB", href: '/en/blog/why-agentpcb.html' },
      body: `
        <h2 id="latest">Latest</h2>
        <a class="index-card" href="/en/blog/why-agentpcb.html">
          <div>
            <span class="index-card-title">Why I'm Building AgentPCB</span>
            <span class="index-card-desc">BUILD LOG 001 · Hardware agents need more than a chat interface. They need precise tools, explicit rules, and a credible path to measured hardware.</span>
          </div>
          <span class="index-card-arrow">→</span>
        </a>
      `,
    },
    {
      outPath: 'en/blog/why-agentpcb.html',
      url: '/en/blog/why-agentpcb.html',
      altUrl: '/blog/why-agentpcb.html',
      kicker: 'BUILD LOG 001 · 6 MIN READ',
      title: "Why I'm Building AgentPCB",
      metaTitle: "Why I'm Building AgentPCB | AgentPCB",
      description: 'Why hardware agents need tools, rules, and verified blocks—and why ESP32-S3 is the first vertical slice.',
      lead: 'AI can write code, run tests, and iterate inside a feedback loop measured in seconds. Hardware is different. A plausible schematic can still contain a quiet error, and the cost of finding it may be a fabricated board and days of delay.',
      toc: [
        { id: 'missing-infra', label: 'The missing infrastructure' },
        { id: 'why-esp32-s3', label: 'Why start with ESP32-S3' },
        { id: 'build-in-public', label: 'Build in public' },
      ],
      prev: { label: 'Build Log', href: '/en/blog/' },
      next: null,
      body: `
        <p>That gap is why I am building AgentPCB.</p>

        <h2 id="missing-infra">The missing infrastructure</h2>
        <p>An AI hardware agent needs three things:</p>
        <ul>
          <li><strong>Tools</strong> that operate on native EDA projects and return precise, structured results.</li>
          <li><strong>Rules</strong> that turn engineering constraints into repeatable, explainable checks.</li>
          <li><strong>Verified Blocks</strong> that carry assumptions and real-world evidence with them.</li>
        </ul>
        <p>Generation is only one step. The more important question is whether a design can be inspected, challenged, reproduced, and eventually trusted.</p>

        <h2 id="why-esp32-s3">Why start with ESP32-S3</h2>
        <p>The ESP32-S3 is complex enough to expose real problems—power, boot configuration, USB, RF, and layout—but familiar enough to compare decisions with established practice.</p>
        <p>The goal is a complete vertical slice: one KiCad project, one practical rule pack, and one documented path through fabrication and bring-up.</p>

        <h2 id="build-in-public">Build in public</h2>
        <p>AgentPCB will grow through concrete artifacts rather than promises. Rules show their scope. Tools return reviewable output. “Verified” means the evidence is available and the assumptions are named.</p>
        <p>The first milestone is simple: help an agent understand an ESP32-S3 KiCad project well enough to find real issues and explain them clearly.</p>
      `,
    },
  ],
};
