import { useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts'

const navigationItems = [
  { id: 'home', label: '首页', icon: HomeIcon },
  { id: 'knowledge', label: '知识库', icon: LibraryIcon },
  { id: 'input', label: '设计输入', icon: PenIcon },
  { id: 'topology', label: '拓扑生成', icon: TopologyIcon },
  { id: 'compare', label: '对比分析', icon: ChartIcon },
  { id: 'benchmark', label: '竞品分析', icon: GlobeIcon },
  { id: 'review', label: '方案评审', icon: ClipboardIcon },
  { id: 'digital', label: '数字电源', icon: ChipIcon },
]

const integrationTags = ['LLM', 'Agent', 'MATLAB', 'Simulink Toolkit']
const flowSteps = [
  { id: '01', title: '知识库构建', subtitle: '构建领域知识库与约束规则' },
  { id: '02', title: '需求输入', subtitle: '输入总体指标和设计约束' },
  { id: '03', title: '拓扑生成', subtitle: 'AI生成架构与拓扑方案' },
  { id: '04', title: '对比分析', subtitle: '多维度性能对比分析' },
  { id: '05', title: '竞品分析', subtitle: '国内外技术路线对标' },
  { id: '06', title: '方案评审', subtitle: 'AI协同与专家联合评审' },
  { id: '07', title: '数字电源', subtitle: '自动生成行为级仿真模型' },
]
const architectureCards = [
  {
    id: 'llm',
    eyebrow: '核心AI引擎',
    title: 'LLM推理',
    subtitle: 'DeepSeek 推理编排',
    gradient: 'from-[#5268ff] to-[#5f83ff]',
    glow: 'shadow-[0_18px_45px_rgba(82,104,255,0.34)]',
  },
  {
    id: 'gnn',
    eyebrow: '图网络推演',
    title: 'GNN推演',
    subtitle: '拓扑神经网络',
    gradient: 'from-[#2a9be8] to-[#36c3da]',
    glow: 'shadow-[0_18px_45px_rgba(54,195,218,0.28)]',
  },
  {
    id: 'rag',
    eyebrow: '知识增强检索',
    title: 'RAG检索',
    subtitle: '向量知识库',
    gradient: 'from-[#22bfa8] to-[#42d78f]',
    glow: 'shadow-[0_18px_45px_rgba(66,215,143,0.25)]',
  },
]
const architectureStats = [
  { value: '70+', label: '成熟型号数据', icon: StackedCardsIcon },
  { value: '100+', label: '拓扑约束规则', icon: NoteBoardIcon },
  { value: '3种', label: '拓扑方案生成', icon: SyncBadgeIcon },
  { value: '12维度', label: '对比分析指标', icon: MultiBarIcon },
]
const moduleDescriptions = {
  knowledge: '知识库模块内容待接入，后续可在这里挂载知识图谱、约束规则和向量检索能力。',
  input: '设计输入页面框架待接入，后续可在这里承载指标录入、约束配置与任务定义表单。',
  topology: '拓扑生成模块待接入，后续可在这里展示候选架构、推理过程与结果解释。',
  compare: '对比分析模块待接入，后续可在这里承载多方案对比、评分与指标拆解。',
  benchmark: '竞品分析模块待接入，后续可在这里汇总国内外路线、器件与系统特征。',
  review: '方案评审模块待接入，后续可在这里接入 AI 评审意见与专家协同闭环。',
  digital: '数字电源模块待接入，后续可在这里承载控制策略生成与模型导出能力。',
}

const taskTypeOptions = ['深空探测', '月球探测', '地球观测', '通信卫星', '载人航天']
const orbitTypeOptions = ['大椭圆同步轨道', '太阳同步轨道', '地球同步轨道', '深空探测']
const emcLevelOptions = ['A级', 'B级', 'C级']
const busQualityOptions = ['高品质 - 低纹波', '高稳定 - 低噪声', '标准品质']
const batteryTypeOptions = ['锂离子电池', '镍氢电池', '银锌电池']
const protectionLevelOptions = ['Class A - 宇航级防护', 'Class B - 工业级防护', 'Class C - 标准防护']
const mpptChoiceOptions = [
  { id: true, label: '启用 MPPT' },
  { id: false, label: '不启用' },
]
const topologyModeOptions = [
  {
    id: 'manual',
    label: '模式 1：手动选定',
    description: '手动选定候选拓扑，固定架构开展设计',
  },
  {
    id: 'auto',
    label: '模式 2：自动匹配',
    description: '不预设候选拓扑，由软件依据任务约束自动生成最优方案',
  },
]
const topologyCandidates = [
  { id: 'S3R', label: 'S3R', subtitle: '顺序开关分流调节' },
  { id: 'S4R', label: 'S4R', subtitle: '串联分流调节' },
  { id: 'S3R-MPPT', label: 'S3R+MPPT', subtitle: 'S3R + 最大功率跟踪' },
  { id: 'S4R-MPPT', label: 'S4R+MPPT', subtitle: 'S4R + 最大功率跟踪' },
]
const defaultInputForm = {
  taskName: '深空探测器电源系统',
  taskType: '深空探测',
  orbitType: '大椭圆同步轨道',
  orbitHeight: '500',
  orbitInclination: '97.4',
  sunlightPeriod: '96',
  eclipseDuration: '35',
  envelopeLength: '2000',
  envelopeWidth: '2000',
  envelopeHeight: '2000',
  serviceLife: '5',
  busVoltage: '42',
  busPower: '3000',
  weightLimit: '200',
  emcLevel: 'B级',
  needPyroBus: false,
  busQuality: '高品质 - 低纹波',
  mpptEnabled: true,
  topologyMode: 'auto',
  batteryType: '锂离子电池',
  batteryCapacity: '120',
  batteryCycleLife: '1000',
  batteryDod: '80',
  batterySize: '280 × 220 × 180',
  batteryTemperature: '-20 ~ 45',
  solarEfficiency: '30',
  solarArea: '18',
  solarWeight: '50',
  solarBaseFrequency: '0.1',
  solarDeployable: true,
  solarStowedLength: '2000',
  solarStowedWidth: '1000',
  solarStowedThickness: '300',
  solarDeployedLength: '6000',
  solarPanelWidth: '1500',
  solarSubstrateThickness: '25',
  protectionLevel: 'Class A - 宇航级防护',
  regulationDesignLife: '15',
}

const topologyPlanSourceMap = {
  s3r: 'S3R',
  s4r: 'S4R',
  's3r-mppt': 'S3R-MPPT',
}

function loadDesignInputDraft() {
  try {
    const raw = window.localStorage.getItem('design-input-draft')
    if (!raw) {
      return {
        form: defaultInputForm,
        selectedTopologies: ['S3R', 'S4R', 'S3R-MPPT', 'S4R-MPPT'],
      }
    }

    const parsed = JSON.parse(raw)
    return {
      form: { ...defaultInputForm, ...(parsed?.form ?? {}) },
      selectedTopologies: Array.isArray(parsed?.selectedTopologies)
        ? parsed.selectedTopologies
        : ['S3R', 'S4R', 'S3R-MPPT', 'S4R-MPPT'],
    }
  } catch {
    return {
      form: defaultInputForm,
      selectedTopologies: ['S3R', 'S4R', 'S3R-MPPT', 'S4R-MPPT'],
    }
  }
}

function getInitialTopologyPlanId(draft) {
  if (draft?.selectedTopologies?.includes('S3R-MPPT')) {
    return 's3r-mppt'
  }
  if (draft?.selectedTopologies?.includes('S4R')) {
    return 's4r'
  }
  return 's3r'
}

function getAvailableTopologyPlansFromDraft(draft) {
  const selectedSet = new Set(draft?.selectedTopologies ?? [])
  const filtered = topologyPlans.filter((plan) => {
    const sourceId = topologyPlanSourceMap[plan.id]
    return !sourceId || selectedSet.size === 0 || selectedSet.has(sourceId)
  })
  return filtered.length > 0 ? filtered : topologyPlans
}

function buildTopologyComponentSections(form, plan) {
  const busVoltage = Number(form.busVoltage || 42)
  const busPower = Number(form.busPower || 3000)
  const batteryCapacity = Number(form.batteryCapacity || 120)
  const designLife = Number(form.regulationDesignLife || 15)
  const estimatedChannelCount = Math.max(12, Math.round(busPower / 250))
  const relayCount = Math.max(8, Math.round(busPower / 400))
  const batteryGroups = Math.max(1, Math.round(batteryCapacity / 60))

  return [
    {
      title: '一、电源变换及能量组件',
      rows: [
        {
          index: '1',
          name: '核同位素电源',
          quantity: '1 套',
          parameters: [
            `额定输出功率：${Math.max(300, Math.round(busPower * 0.2))}W`,
            `输出电压：${busVoltage}V`,
            '连续供电能力：24h/天',
            `设计寿命：${designLife} 年`,
            '重量：48kg',
          ],
          remark: '深空任务基础能源单元',
        },
        {
          index: '2',
          name: '锂离子储能电池组',
          quantity: `${batteryGroups} 组`,
          parameters: [
            `额定容量：${batteryCapacity}Ah`,
            `额定电压：${busVoltage}V`,
            `DOD限制：${form.batteryDod}%`,
            `循环寿命：${form.batteryCycleLife} 次`,
            `工作温度：${form.batteryTemperature}`,
          ],
          remark: '阴影期储能与母线缓冲',
        },
        {
          index: '3',
          name: '分流调节器',
          quantity: plan?.id === 's4r' ? '2 台' : '1 台',
          parameters: [
            `调节方式：${plan?.id === 's4r' ? '全调节' : '半调节'}`,
            '控制频率：20kHz',
            `单路承载：${Math.max(8, Math.round(busPower / 300))}A`,
            '峰值效率：96%',
            '重量：12kg',
          ],
          remark: '太阳阵主功率调节',
        },
        {
          index: '4',
          name: '降压变换器',
          quantity: `${Math.max(2, Math.round(busPower / 1200))} 台`,
          parameters: [
            `输入电压：${busVoltage}V`,
            '输出电压：12V / 5V',
            '峰值效率：95%',
            `单台功率：${Math.round(busPower / Math.max(2, Math.round(busPower / 1200)))}W`,
            '重量：3.2kg',
          ],
          remark: '为低压载荷供电',
        },
        {
          index: '5',
          name: '升降压双向变换器',
          quantity: `${form.mpptEnabled ? 4 : 2} 台`,
          parameters: [
            `双向电流：${Math.max(10, Math.round(busPower / 300))}A`,
            '能量双向流动：支持',
            `支撑母线：${busVoltage}V`,
            '峰值效率：94%',
            '重量：4.5kg',
          ],
          remark: '电池与母线之间能量交换',
        },
      ],
    },
    {
      title: '二、驱动及配电组件',
      rows: [
        {
          index: '6',
          name: '配电母线',
          quantity: '1 套',
          parameters: [
            `母线电压：${busVoltage}V`,
            `母线功率：${busPower}W`,
            `额定电流：${Math.max(50, Math.round(busPower / busVoltage))}A`,
            '压降：<3%',
            '导线束：低阻抗',
          ],
          remark: '系统级能量传输主干',
        },
        {
          index: '7',
          name: '主配电控制单元',
          quantity: '1 套',
          parameters: [
            `负载通道：${estimatedChannelCount} 路`,
            '母线保护：过流/短路/过压',
            '遥测刷新：10Hz',
            '输入隔离：1kV',
            '重量：8.5kg',
          ],
          remark: '集中控制配电切换',
        },
        {
          index: '8',
          name: '驱动及保护模块',
          quantity: `${relayCount} 组`,
          parameters: [
            '动作时间：<5ms',
            '熔断等级：可重置',
            `峰值承流：${Math.max(20, Math.round(busPower / 150))}A`,
            `EMC等级：${form.emcLevel}`,
            '尺寸：96 × 48 × 22 mm',
          ],
          remark: '负载保护与隔离',
        },
      ],
    },
    {
      title: '三、观测及控制组件',
      rows: [
        {
          index: '9',
          name: '母线电压电流采样单元',
          quantity: '4 套',
          parameters: [
            '电压精度：±0.2%',
            '电流精度：±0.5%',
            '采样频率：20kHz',
            '隔离等级：1kV',
            '功耗：2.5W',
          ],
          remark: '用于闭环调节与健康监测',
        },
        {
          index: '10',
          name: '姿态工况感知接口',
          quantity: '2 套',
          parameters: [
            '姿态输入：四元数/角速度',
            '更新时间：1Hz',
            '接口协议：CAN-FD',
            '容错机制：双通道校验',
            '功耗：1W',
          ],
          remark: '供发电侧功率预测与工况判定',
        },
        {
          index: '11',
          name: '热控/遥测接口板',
          quantity: '2 块',
          parameters: [
            '温度采样点：32 路',
            '遥测字长：16 bit',
            '通信速率：1Mbps',
            'EMI滤波：内置',
            '尺寸：160 × 100 × 24 mm',
          ],
          remark: '支持热控联动与整机状态上报',
        },
      ],
    },
  ]
}

function getBenchmarkDimensionArray(profile) {
  return benchmarkDimensionDefs.map((dimension) => ({
    label: dimension.label,
    value: Number(profile.dimensions[dimension.key] ?? 0),
  }))
}

function getComparisonBadge(diff) {
  if (diff <= -15) {
    return { label: '明显落后', className: 'bg-red-50 text-red-600' }
  }
  if (diff <= -5) {
    return { label: '略逊', className: 'bg-orange-50 text-orange-600' }
  }
  if (diff < 5) {
    return { label: '持平', className: 'bg-slate-100 text-slate-500' }
  }
  if (diff < 15) {
    return { label: '略优', className: 'bg-green-50 text-green-600' }
  }
  return { label: '明显领先', className: 'bg-green-100 text-green-700' }
}

const topologyGenerationMethods = [
  {
    id: 'llm',
    title: '纯大模型推理',
    description:
      '直接调用LLM大模型推理生成，适合探索性设计，创新方案更强，生成速度快但需要人工复核。',
    summaryPrefix: '[纯大模型推理]',
    icon: BrainModelIcon,
    tags: [
      { label: '速度快', className: 'border-cyan-400/30 bg-cyan-400/12 text-cyan-300' },
      { label: '创新强', className: 'border-amber-400/30 bg-amber-400/12 text-amber-300' },
    ],
  },
  {
    id: 'knowledge',
    title: '基于知识库生成',
    description:
      '基于领域知识库约束规则与成熟型号经验生成，方案可追溯、合规性强，但创新性相对稳定。',
    summaryPrefix: '[知识库生成]',
    icon: KnowledgeCoreIcon,
    tags: [
      { label: '可追溯', className: 'border-emerald-400/30 bg-emerald-400/12 text-emerald-300' },
      { label: '合规强', className: 'border-indigo-400/30 bg-indigo-400/12 text-indigo-300' },
    ],
  },
  {
    id: 'hybrid',
    title: '知识库+大模型协同',
    description:
      '先检索知识库获取约束规则和相似案例，再注入LLM上下文协同推理，兼顾合规性与创新性，推荐模式。',
    summaryPrefix: '[知识库+LLM协同]',
    icon: FusionOrbitIcon,
    tags: [
      { label: '推荐', className: 'border-fuchsia-400/30 bg-fuchsia-400/12 text-fuchsia-300' },
      { label: '高耦合', className: 'border-emerald-400/30 bg-emerald-400/12 text-emerald-300' },
    ],
  },
]

const topologyPlans = [
  {
    id: 's3r',
    tabLabel: 'S3R 半调节单母线低压集中配电方案',
    title: 'S3R 半调节单母线低压集中配电方案',
    badge: 'S3R',
    overview:
      '采用S3R顺序开关分流调节拓扑，半调节母线、单母线直流体制。太阳电池阵通过分流开关接地分流，母线电压由分流开关占空比控制。光照期稳压，阴影期蓄电池放电电压自然下降，结构简单、技术成熟，适用于中小功率任务。',
    metrics: [
      { label: '效率', value: '91%', valueClass: 'text-cyan-300' },
      { label: '重量', value: '95kg', valueClass: 'text-emerald-300' },
      { label: '可靠性', value: '98%', valueClass: 'text-amber-300' },
      { label: '综合评分', value: '77', valueClass: 'text-fuchsia-300' },
    ],
    dimensions: [
      { label: '功率密度', value: 65.0, barClass: 'bg-[linear-gradient(90deg,#4f7cff,#60a5fa)]' },
      { label: '能耗损耗', value: 70.0, barClass: 'bg-[linear-gradient(90deg,#22c55e,#34d399)]' },
      { label: '重量', value: 85.0, barClass: 'bg-[linear-gradient(90deg,#f59e0b,#fbbf24)]' },
      { label: '体积', value: 83.0, barClass: 'bg-[linear-gradient(90deg,#f97316,#fb923c)]' },
      { label: '可靠性', value: 88.0, barClass: 'bg-[linear-gradient(90deg,#10b981,#2dd4bf)]' },
      { label: '环境适应性', value: 65.0, barClass: 'bg-[linear-gradient(90deg,#14b8a6,#2dd4bf)]' },
      { label: '安全性', value: 82.0, barClass: 'bg-[linear-gradient(90deg,#f43f5e,#e11d48)]' },
      { label: '可维护性', value: 85.0, barClass: 'bg-[linear-gradient(90deg,#a855f7,#c084fc)]' },
      { label: '成本', value: 83.0, barClass: 'bg-[linear-gradient(90deg,#38bdf8,#22d3ee)]' },
      { label: '冗余容错', value: 68.0, barClass: 'bg-[linear-gradient(90deg,#6366f1,#8b5cf6)]' },
      { label: '寿命耐久', value: 63.0, barClass: 'bg-[linear-gradient(90deg,#ec4899,#f43f5e)]' },
      { label: '电磁兼容', value: 86.0, barClass: 'bg-[linear-gradient(90deg,#8b5cf6,#7c3aed)]' },
    ],
    score: 77.0,
    features: [
      ['控制拓扑', 'S3R'],
      ['母线数量', '单母线'],
      ['电压体制', '直流母线'],
      ['能量传递', '直接传递(DET)'],
      ['母线调节', '半调节'],
      ['电压等级', '低压(28V)'],
      ['太阳翼', '半刚性'],
      ['配电形式', '集中配电'],
      ['供电端', '核电源 + 蓄电池'],
      ['冗余构型', '冷备份'],
    ],
  },
  {
    id: 's4r',
    tabLabel: 'S4R 全调节单母线低压集中配电方案',
    title: 'S4R 全调节单母线低压集中配电方案',
    badge: 'S4R',
    overview:
      '采用S4R串联分流调节架构，通过串联功率级与分流支路协同工作实现全调节母线控制，母线品质更高，适合对电压稳定性要求较高的载荷任务。',
    metrics: [
      { label: '效率', value: '94%', valueClass: 'text-cyan-300' },
      { label: '重量', value: '102kg', valueClass: 'text-emerald-300' },
      { label: '可靠性', value: '96%', valueClass: 'text-amber-300' },
      { label: '综合评分', value: '81', valueClass: 'text-fuchsia-300' },
    ],
    dimensions: [
      { label: '功率密度', value: 72.0, barClass: 'bg-[linear-gradient(90deg,#4f7cff,#60a5fa)]' },
      { label: '能耗损耗', value: 76.0, barClass: 'bg-[linear-gradient(90deg,#22c55e,#34d399)]' },
      { label: '重量', value: 79.0, barClass: 'bg-[linear-gradient(90deg,#f59e0b,#fbbf24)]' },
      { label: '体积', value: 78.0, barClass: 'bg-[linear-gradient(90deg,#f97316,#fb923c)]' },
      { label: '可靠性', value: 84.0, barClass: 'bg-[linear-gradient(90deg,#10b981,#2dd4bf)]' },
      { label: '环境适应性', value: 68.0, barClass: 'bg-[linear-gradient(90deg,#14b8a6,#2dd4bf)]' },
      { label: '安全性', value: 87.0, barClass: 'bg-[linear-gradient(90deg,#f43f5e,#e11d48)]' },
      { label: '可维护性', value: 82.0, barClass: 'bg-[linear-gradient(90deg,#a855f7,#c084fc)]' },
      { label: '成本', value: 74.0, barClass: 'bg-[linear-gradient(90deg,#38bdf8,#22d3ee)]' },
      { label: '冗余容错', value: 80.0, barClass: 'bg-[linear-gradient(90deg,#6366f1,#8b5cf6)]' },
      { label: '寿命耐久', value: 79.0, barClass: 'bg-[linear-gradient(90deg,#ec4899,#f43f5e)]' },
      { label: '电磁兼容', value: 90.0, barClass: 'bg-[linear-gradient(90deg,#8b5cf6,#7c3aed)]' },
    ],
    score: 81.0,
    features: [
      ['控制拓扑', 'S4R'],
      ['母线数量', '单母线'],
      ['电压体制', '稳压母线'],
      ['能量传递', '串联调节'],
      ['母线调节', '全调节'],
      ['电压等级', '低压(28V)'],
      ['太阳翼', '柔性展开翼'],
      ['配电形式', '集中配电'],
      ['供电端', '太阳翼 + 蓄电池'],
      ['冗余构型', '热备份'],
    ],
  },
  {
    id: 's3r-mppt',
    tabLabel: 'S3R+MPPT 全调节单母线低压集中配电方案',
    title: 'S3R+MPPT 全调节单母线低压集中配电方案',
    badge: 'S3R+MPPT',
    overview:
      '采用S3R与MPPT协同控制，将太阳电池阵工作点维持在高效率区间，通过最大功率点跟踪提升能量利用率，适合工况波动较大的轨道任务。',
    metrics: [
      { label: '效率', value: '93%', valueClass: 'text-cyan-300' },
      { label: '重量', value: '99kg', valueClass: 'text-emerald-300' },
      { label: '可靠性', value: '97%', valueClass: 'text-amber-300' },
      { label: '综合评分', value: '84', valueClass: 'text-fuchsia-300' },
    ],
    dimensions: [
      { label: '功率密度', value: 80.0, barClass: 'bg-[linear-gradient(90deg,#4f7cff,#60a5fa)]' },
      { label: '能耗损耗', value: 86.0, barClass: 'bg-[linear-gradient(90deg,#22c55e,#34d399)]' },
      { label: '重量', value: 81.0, barClass: 'bg-[linear-gradient(90deg,#f59e0b,#fbbf24)]' },
      { label: '体积', value: 79.0, barClass: 'bg-[linear-gradient(90deg,#f97316,#fb923c)]' },
      { label: '可靠性', value: 86.0, barClass: 'bg-[linear-gradient(90deg,#10b981,#2dd4bf)]' },
      { label: '环境适应性', value: 74.0, barClass: 'bg-[linear-gradient(90deg,#14b8a6,#2dd4bf)]' },
      { label: '安全性', value: 84.0, barClass: 'bg-[linear-gradient(90deg,#f43f5e,#e11d48)]' },
      { label: '可维护性', value: 80.0, barClass: 'bg-[linear-gradient(90deg,#a855f7,#c084fc)]' },
      { label: '成本', value: 76.0, barClass: 'bg-[linear-gradient(90deg,#38bdf8,#22d3ee)]' },
      { label: '冗余容错', value: 82.0, barClass: 'bg-[linear-gradient(90deg,#6366f1,#8b5cf6)]' },
      { label: '寿命耐久', value: 81.0, barClass: 'bg-[linear-gradient(90deg,#ec4899,#f43f5e)]' },
      { label: '电磁兼容', value: 88.0, barClass: 'bg-[linear-gradient(90deg,#8b5cf6,#7c3aed)]' },
    ],
    score: 84.0,
    features: [
      ['控制拓扑', 'S3R + MPPT'],
      ['母线数量', '单母线'],
      ['电压体制', '直流稳压母线'],
      ['能量传递', 'DET + MPPT'],
      ['母线调节', '全调节'],
      ['电压等级', '低压(28V)'],
      ['太阳翼', '半刚性'],
      ['配电形式', '集中配电'],
      ['供电端', '太阳翼 + 蓄电池'],
      ['冗余构型', '热备份'],
    ],
  },
]

const topologyComponentSections = [
  {
    title: '一、电源变换及能量组件',
    rows: [
      {
        index: '1',
        name: '太阳电池阵分流支路',
        quantity: '24 路',
        parameters: [
          '额定功率：600W',
          '变换效率：96%',
          '热功耗：42W',
          '重量：30kg',
          '尺寸：274 × 188 × 92 mm',
        ],
        remark: '与S3R顺序分流开关一一对应',
      },
      {
        index: '2',
        name: '蓄电池组',
        quantity: '2 组',
        parameters: [
          '额定容量：120Ah',
          '额定电压：28V',
          'DOD限制：80%',
          '循环寿命：1000 次',
          '工作温度：-20 ~ 45℃',
        ],
        remark: '阴影期供电与母线缓冲',
      },
      {
        index: '3',
        name: '主功率调节器',
        quantity: '1 套',
        parameters: [
          '稳压范围：26 ~ 32V',
          '控制频率：20kHz',
          '峰值效率：97%',
          '热设计裕量：15%',
          '尺寸：320 × 210 × 110 mm',
        ],
        remark: '负责母线电压主稳压控制',
      },
    ],
  },
  {
    title: '二、配电及保护组件',
    rows: [
      {
        index: '4',
        name: '主配电控制单元',
        quantity: '1 台',
        parameters: [
          '负载通道：18 路',
          '最大单路电流：12A',
          '母线保护：过流/短路/过压',
          '遥测刷新：10Hz',
          '重量：8.5kg',
        ],
        remark: '集中配电控制与保护切换',
      },
      {
        index: '5',
        name: '熔断/保护模块',
        quantity: '8 组',
        parameters: [
          '动作时间：<5ms',
          '熔断等级：可重置',
          '峰值承流：30A',
          'EMC等级：Class A',
          '尺寸：96 × 48 × 22 mm',
        ],
        remark: '满足负载支路隔离要求',
      },
      {
        index: '6',
        name: '继电器/隔离开关',
        quantity: '12 只',
        parameters: [
          '触点寿命：100000 次',
          '导通电阻：<15mΩ',
          '耐压等级：100V',
          '驱动功耗：1.2W',
          '重量：0.35kg/只',
        ],
        remark: '用于负载热备切换与检修隔离',
      },
    ],
  },
  {
    title: '三、观测及控制组件',
    rows: [
      {
        index: '7',
        name: '母线电压电流采样单元',
        quantity: '4 套',
        parameters: [
          '电压精度：±0.2%',
          '电流精度：±0.5%',
          '采样频率：20kHz',
          '隔离等级：1kV',
          '功耗：2.5W',
        ],
        remark: '用于闭环调节与健康监测',
      },
      {
        index: '8',
        name: '姿态工况感知接口',
        quantity: '2 套',
        parameters: [
          '姿态输入：四元数/角速度',
          '更新时间：1Hz',
          '接口协议：CAN-FD',
          '容错机制：双通道校验',
          '功耗：1W',
        ],
        remark: '供发电侧功率预测与工况判定',
      },
      {
        index: '9',
        name: '热控/遥测接口板',
        quantity: '2 块',
        parameters: [
          '温度采样点：32 路',
          '遥测字长：16 bit',
          '通信速率：1Mbps',
          'EMI滤波：内置',
          '尺寸：160 × 100 × 24 mm',
        ],
        remark: '支持热控联动与整机状态上报',
      },
    ],
  },
]

const benchmarkDimensionDefs = [
  { key: 'powerDensity', label: '功率密度' },
  { key: 'energyEfficiency', label: '能耗效率' },
  { key: 'reliability', label: '可靠性' },
  { key: 'environment', label: '环境适应性' },
  { key: 'safety', label: '安全性' },
  { key: 'maintainability', label: '可维护性' },
  { key: 'redundancy', label: '冗余容错' },
  { key: 'endurance', label: '寿命耐久' },
  { key: 'emc', label: '电磁兼容' },
  { key: 'cost', label: '成本' },
  { key: 'maturity', label: '技术成熟度' },
  { key: 'innovation', label: '创新能力' },
]

const projectBenchmarkProfile = {
  id: 'project',
  name: '本项目方案',
  score: 75.6,
  description:
    '基于当前航天电源拓扑生成结果形成的综合方案集合，兼顾低压母线稳定性、成本控制与中小功率任务适配性。',
  tags: ['S3R半调节母线', 'S4R全调节母线', 'S3R+MPPT协同', '知识库+LLM设计'],
  schemes: [
    '方案A: S3R 半调节单母线低压集中配电方案',
    '方案B: S4R 全调节单母线低压集中配电方案',
    '方案C: S3R+MPPT 全调节单母线低压集中配电方案',
  ],
  dimensions: {
    powerDensity: 75,
    energyEfficiency: 82,
    reliability: 76,
    environment: 81,
    safety: 76,
    maintainability: 68,
    redundancy: 68,
    endurance: 75,
    emc: 73,
    cost: 63,
    maturity: 79,
    innovation: 84,
  },
}

const benchmarkInstitutionProfiles = [
  {
    id: 'nasa',
    name: 'NASA',
    category: 'international',
    country: '美国',
    score: 89.7,
    dotClass: 'bg-amber-400',
    color: '#f59e0b',
    description: '在深空探测、载人航天与核电源应用方面长期保持领先，注重高可靠性与多冗余设计。',
    tags: ['核同位素电源', '深空任务', '多母线冗余'],
    dimensions: {
      powerDensity: 88,
      energyEfficiency: 86,
      reliability: 95,
      environment: 92,
      safety: 93,
      maintainability: 84,
      redundancy: 94,
      endurance: 96,
      emc: 88,
      cost: 52,
      maturity: 97,
      innovation: 95,
    },
  },
  {
    id: 'jpl',
    name: 'JPL',
    category: 'international',
    country: '美国',
    score: 88.2,
    dotClass: 'bg-orange-400',
    color: '#fb923c',
    description: '专注行星探测器与深空平台，强调任务环境适应性、电源冗余容错和系统级验证。',
    tags: ['深空平台', '高环境适应', '系统级验证'],
    dimensions: {
      powerDensity: 86,
      energyEfficiency: 84,
      reliability: 94,
      environment: 94,
      safety: 91,
      maintainability: 82,
      redundancy: 92,
      endurance: 95,
      emc: 86,
      cost: 50,
      maturity: 95,
      innovation: 93,
    },
  },
  {
    id: 'spacex',
    name: 'SpaceX',
    category: 'international',
    country: '美国',
    score: 84.9,
    dotClass: 'bg-amber-500',
    color: '#f59e0b',
    description: '偏重商业化与批量制造能力，采用更多工程化、成本友好的供配电架构与器件策略。',
    tags: ['商用COTS器件', '低成本迭代', '批产能力强'],
    dimensions: {
      powerDensity: 84,
      energyEfficiency: 83,
      reliability: 86,
      environment: 78,
      safety: 84,
      maintainability: 85,
      redundancy: 80,
      endurance: 79,
      emc: 80,
      cost: 79,
      maturity: 88,
      innovation: 91,
    },
  },
  {
    id: 'esa',
    name: 'ESA',
    category: 'international',
    country: '欧洲',
    score: 85.7,
    dotClass: 'bg-amber-400',
    color: '#22c55e',
    description: '擅长高可靠卫星平台和长寿命空间任务，电源系统注重标准化、稳健性与兼容性。',
    tags: ['长寿命平台', '标准化接口', '高可靠'],
    dimensions: {
      powerDensity: 82,
      energyEfficiency: 84,
      reliability: 89,
      environment: 88,
      safety: 88,
      maintainability: 80,
      redundancy: 87,
      endurance: 90,
      emc: 89,
      cost: 61,
      maturity: 91,
      innovation: 82,
    },
  },
  {
    id: 'roscosmos',
    name: 'Roscosmos',
    category: 'international',
    country: '俄罗斯',
    score: 78.1,
    dotClass: 'bg-amber-400',
    color: '#ef4444',
    description: '延续传统宇航器电源技术路线，在耐久性和结构稳健性方面有积累，但器件更新速度较慢。',
    tags: ['传统架构', '结构稳健', '寿命导向'],
    dimensions: {
      powerDensity: 68,
      energyEfficiency: 71,
      reliability: 83,
      environment: 86,
      safety: 80,
      maintainability: 70,
      redundancy: 79,
      endurance: 88,
      emc: 75,
      cost: 66,
      maturity: 84,
      innovation: 62,
    },
  },
  {
    id: 'dlr',
    name: 'DLR',
    category: 'international',
    country: '德国',
    score: 82.5,
    dotClass: 'bg-amber-400',
    color: '#10b981',
    description: '在科研卫星与实验平台电源设计中强调效率、模块化和环境试验完备性。',
    tags: ['模块化设计', '高试验覆盖', '效率优化'],
    dimensions: {
      powerDensity: 79,
      energyEfficiency: 82,
      reliability: 85,
      environment: 84,
      safety: 86,
      maintainability: 81,
      redundancy: 78,
      endurance: 82,
      emc: 84,
      cost: 67,
      maturity: 87,
      innovation: 79,
    },
  },
  {
    id: 'jaxa',
    name: 'JAXA',
    category: 'international',
    country: '日本',
    score: 82.3,
    dotClass: 'bg-amber-400',
    color: '#8b5cf6',
    description: '偏重精密卫星与深空小型任务，强调轻量化、电磁兼容和系统稳定运行。',
    tags: ['轻量化', '精密卫星', '高EMC'],
    dimensions: {
      powerDensity: 80,
      energyEfficiency: 81,
      reliability: 86,
      environment: 83,
      safety: 84,
      maintainability: 78,
      redundancy: 76,
      endurance: 84,
      emc: 90,
      cost: 65,
      maturity: 86,
      innovation: 80,
    },
  },
  {
    id: 'isro',
    name: 'ISRO',
    category: 'international',
    country: '印度',
    score: 75.2,
    dotClass: 'bg-amber-400',
    color: '#14b8a6',
    description: '更强调任务可用性与成本平衡，在资源受限环境下形成务实型电源系统方案。',
    tags: ['成本平衡', '务实方案', '任务可用'],
    dimensions: {
      powerDensity: 70,
      energyEfficiency: 73,
      reliability: 78,
      environment: 75,
      safety: 76,
      maintainability: 72,
      redundancy: 70,
      endurance: 77,
      emc: 72,
      cost: 82,
      maturity: 76,
      innovation: 69,
    },
  },
  {
    id: 'cetc18',
    name: '电科18所',
    category: 'domestic',
    country: '中国',
    score: 83.8,
    dotClass: 'bg-green-400',
    color: '#22c55e',
    description: '在航天电源器件与配电产品方面具备较强积累，擅长母线调节、配电保护和国产化替代。',
    tags: ['国产化器件', '母线调节', '配电保护'],
    dimensions: {
      powerDensity: 78,
      energyEfficiency: 80,
      reliability: 84,
      environment: 79,
      safety: 82,
      maintainability: 77,
      redundancy: 75,
      endurance: 80,
      emc: 83,
      cost: 76,
      maturity: 88,
      innovation: 78,
    },
  },
  {
    id: 'institute502',
    name: '502所',
    category: 'domestic',
    country: '中国',
    score: 82.5,
    dotClass: 'bg-green-400',
    color: '#0ea5e9',
    description: '偏重星载控制与平台总线协同，强调整星约束耦合下的电源系统集成能力。',
    tags: ['平台总线协同', '系统集成', '可靠性验证'],
    dimensions: {
      powerDensity: 77,
      energyEfficiency: 79,
      reliability: 85,
      environment: 80,
      safety: 83,
      maintainability: 76,
      redundancy: 77,
      endurance: 82,
      emc: 81,
      cost: 74,
      maturity: 86,
      innovation: 77,
    },
  },
  {
    id: 'institute513',
    name: '513所',
    category: 'domestic',
    country: '中国',
    score: 79.2,
    dotClass: 'bg-green-400',
    color: '#8b5cf6',
    description: '在专项电源与单机配套方面具有经验，技术路线更重视工程可实现性和任务适配性。',
    tags: ['专项电源', '任务适配', '工程实现'],
    dimensions: {
      powerDensity: 74,
      energyEfficiency: 76,
      reliability: 79,
      environment: 77,
      safety: 78,
      maintainability: 75,
      redundancy: 73,
      endurance: 78,
      emc: 76,
      cost: 77,
      maturity: 81,
      innovation: 72,
    },
  },
]

const reviewCandidate = {
  id: 'review-s3r',
  badge: 'S3R顺序分流调节',
  title: 'S3R 半调节单母线低压集中配电方案',
  meta: '综合评分：77.0 | 预估成本：95万元 | 预估重量：95kg',
  score: '77.0',
  cost: '95万元',
  weight: '95kg',
  status: '评审通过',
}

const DIGITAL_LIBRARY_KEY = 'digital-power-library'
const DIGITAL_REVIEW_STATUS_KEY = 'digital-review-completed'

function loadDigitalPowerLibrary() {
  try {
    const raw = window.localStorage.getItem(DIGITAL_LIBRARY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveDigitalPowerLibrary(list) {
  window.localStorage.setItem(DIGITAL_LIBRARY_KEY, JSON.stringify(list))
  window.dispatchEvent(new Event('digital-power-library-updated'))
}

function loadDigitalReviewCompleted() {
  try {
    return window.localStorage.getItem(DIGITAL_REVIEW_STATUS_KEY) === 'true'
  } catch {
    return false
  }
}

function saveDigitalReviewCompleted(value) {
  window.localStorage.setItem(DIGITAL_REVIEW_STATUS_KEY, value ? 'true' : 'false')
  window.dispatchEvent(new Event('digital-power-library-updated'))
}

function buildDigitalTopologyFromReviewCandidate() {
  return {
    id: reviewCandidate.id,
    badge: 'S3R',
    name: reviewCandidate.title,
    score: reviewCandidate.score,
    cost: reviewCandidate.cost,
    weight: reviewCandidate.weight,
    status: reviewCandidate.status,
  }
}

const aiReviewMetrics = [
  { label: '技术可行性', score: 88 },
  { label: '可靠性', score: 92 },
  { label: '经济性', score: 85 },
  { label: '合规性', score: 95 },
  { label: '可实现性', score: 87 },
]

export default function App() {
  const [activeItem, setActiveItem] = useState('home')
  const [currentTime, setCurrentTime] = useState(() => formatShanghaiTime(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(formatShanghaiTime(new Date()))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const activeLabel = useMemo(
    () => navigationItems.find((item) => item.id === activeItem)?.label ?? '首页',
    [activeItem],
  )

  if (activeItem === 'home') {
    return <LandingPage setActiveItem={setActiveItem} />
  }

  return (
    <WorkspaceShell
      activeItem={activeItem}
      activeLabel={activeLabel}
      currentTime={currentTime}
      setActiveItem={setActiveItem}
    />
  )
}

function LandingPage({ setActiveItem }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#0d1330_0%,#22357e_46%,#1a2657_100%)] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(108,123,255,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(43,190,227,0.08),transparent_22%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-grid bg-[size:44px_44px]" />
      </div>

      <header className="relative z-10 border-b border-[#1a2449] bg-[#0f152b]/98 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.015)]">
        <div className="mx-auto flex max-w-[1620px] items-center justify-between px-6 py-4 lg:px-10">
          <button
            type="button"
            onClick={() => setActiveItem('home')}
            className="flex items-center gap-4 text-left"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-[linear-gradient(135deg,#53b5ff_0%,#4f8eff_100%)] shadow-[0_10px_22px_rgba(79,102,255,0.26)]">
              <SparkIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-[1.45rem] font-semibold tracking-tight text-white">
                电源智能设计平台
              </span>
              <span className="mt-1 block text-[0.88rem] text-slate-400">Space Power Design Platform</span>
            </span>
          </button>

          <nav className="flex items-center gap-8 text-[1rem] font-medium text-slate-300">
            <button
              type="button"
              onClick={() => setActiveItem('knowledge')}
              className="transition hover:text-white"
            >
              知识库
            </button>
            <button
              type="button"
              onClick={() => setActiveItem('input')}
              className="transition hover:text-white"
            >
              设计
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 py-8 lg:py-10">
        <div className="mx-auto w-full max-w-none">
          <section className="px-3 pt-10 pb-28 text-center sm:px-5 lg:px-6">
            <h1
              className="mx-auto max-w-5xl text-[2.55rem] font-semibold tracking-tight text-white sm:text-[3.45rem] lg:text-[4.05rem]"
              style={{ textShadow: '0 0 28px rgba(111, 135, 255, 0.34)' }}
            >
              空间科学电源拓扑智能设计
            </h1>
            <p className="mx-auto mt-5 max-w-4xl text-[1.02rem] leading-8 text-slate-200/76 lg:text-[1.1rem]">
              基于AI智能体的航天电源系统设计平台，从总体性能指标到电源系统拓扑智能设计，
              数字电源智能生成
            </p>
            <button
              type="button"
              onClick={() => setActiveItem('input')}
              className="mt-20 inline-flex items-center justify-center rounded-[24px] bg-[linear-gradient(135deg,#4e64ff_0%,#33d0ff_100%)] px-20 py-[26px] text-[1.45rem] font-semibold text-white shadow-[0_0_38px_rgba(78,123,255,0.5)] transition duration-200 hover:translate-y-[-2px] hover:shadow-[0_0_52px_rgba(78,123,255,0.7)]"
            >
              开始设计
            </button>
          </section>

          <section className="mt-36 px-3 sm:px-5 lg:px-6">
            <h2 className="text-center text-[2rem] font-semibold tracking-tight text-white">设计流程</h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-7 md:grid-cols-4 sm:grid-cols-2">
              {flowSteps.map((step, index) => (
                <article
                  key={step.id}
                  className="group rounded-[14px] bg-[linear-gradient(180deg,rgba(29,39,80,0.88),rgba(24,32,66,0.92))] px-4 py-5 shadow-[inset_0_0_0_1px_rgba(26,37,84,0.55),0_14px_28px_rgba(6,10,32,0.14)] transition duration-200 hover:bg-[linear-gradient(180deg,rgba(33,44,92,0.94),rgba(26,35,74,0.96))]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#5470ff_0%,#7286ff_100%)] text-[1rem] font-semibold text-white shadow-[0_8px_18px_rgba(85,109,255,0.28)]">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-[1.08rem] font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-6 text-slate-300/70">{step.subtitle}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-16 px-3 sm:px-5 lg:px-6">
            <div className="bg-[linear-gradient(180deg,rgba(28,40,87,0.62),rgba(22,31,69,0.72))] px-6 py-8 shadow-[inset_0_0_0_1px_rgba(24,35,82,0.52)] backdrop-blur-xl sm:px-8 lg:px-10">
              <h2 className="text-center text-[2rem] font-semibold tracking-tight text-white">技术架构</h2>
              <p className="mt-4 text-center text-[1rem] font-medium text-[#aebaf7]">核心AI引擎</p>

              <div className="mt-7 grid gap-4 lg:grid-cols-3">
                {architectureCards.map((card) => (
                  <article key={card.id} className={['rounded-[14px] transition duration-200 hover:translate-y-[-2px]', card.glow].join(' ')}>
                    <div
                      className={[
                        'h-full rounded-[14px] bg-gradient-to-r px-6 py-7',
                        card.gradient,
                      ].join(' ')}
                    >
                      <h3 className="text-[1.45rem] font-semibold text-white">{card.title}</h3>
                      <p className="mt-2 text-[0.94rem] text-white/82">{card.subtitle}</p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="mt-8 text-center text-[1rem] font-medium text-[#d0a5ff]">应用支撑层</p>

              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                <article className="rounded-[14px] bg-[linear-gradient(135deg,#a523ff_0%,#c347ff_100%)] px-6 py-6 shadow-[0_16px_30px_rgba(165,35,255,0.22)]">
                  <h3 className="text-[1.3rem] font-semibold text-white">规则引擎</h3>
                  <p className="mt-2 text-sm text-white/82">约束/评审/校核</p>
                </article>
                <article className="rounded-[14px] bg-[linear-gradient(135deg,#26b93c_0%,#35c44f_100%)] px-6 py-6 shadow-[0_16px_30px_rgba(38,185,60,0.2)]">
                  <h3 className="text-[1.3rem] font-semibold text-white">MCP协议</h3>
                  <p className="mt-2 text-sm text-white/82">模型可插拔协议</p>
                </article>
                <article className="rounded-[14px] bg-[linear-gradient(135deg,#ff6b00_0%,#ff8a14_100%)] px-6 py-6 shadow-[0_16px_30px_rgba(255,107,0,0.2)]">
                  <h3 className="text-[1.3rem] font-semibold text-white">自动建模</h3>
                  <p className="mt-2 text-sm text-white/82">行为级仿真建模</p>
                </article>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {architectureStats.map((item) => {
                  const Icon = item.icon

                  return (
                    <article
                      key={item.value}
                      className="rounded-[14px] bg-[linear-gradient(180deg,rgba(28,39,82,0.88),rgba(22,31,66,0.92))] px-6 py-6 shadow-[inset_0_0_0_1px_rgba(24,35,82,0.55),0_16px_30px_rgba(6,10,32,0.14)]"
                    >
                      <span className="flex h-12 w-12 items-center justify-center">
                        <Icon className="h-9 w-9" />
                      </span>
                      <p className="mt-5 text-[1.8rem] font-semibold tracking-tight text-white">{item.value}</p>
                      <p className="mt-2 text-[0.92rem] text-slate-300/82">{item.label}</p>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>

          <footer className="px-4 py-8 text-center text-[0.95rem] leading-8 text-slate-300/72 sm:px-6">
            <p>空间科学电源拓扑架构与数字单机智能设计平台</p>
            <p>基于AI智能体的航天电源系统设计平台</p>
          </footer>
        </div>
      </main>
    </div>
  )
}

function WorkspaceShell({ activeItem, activeLabel, currentTime, setActiveItem }) {
  return (
    <div className="min-h-screen bg-[#eef3f8] text-slate-900">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[336px_minmax(0,1fr)]">
        <aside className="relative overflow-hidden border-b border-[#232c49] bg-[linear-gradient(180deg,#151b30_0%,#111729_100%)] text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,120,255,0.15),transparent_30%),linear-gradient(180deg,transparent,rgba(7,11,22,0.18))]" />
            <div className="absolute inset-y-0 right-0 w-px bg-white/6" />
          </div>

          <div className="relative flex h-full flex-col px-2 py-4 sm:px-3 lg:px-4 lg:py-5">
            <div className="flex items-center justify-between border-b border-white/8 px-3 pb-5">
              <div>
                <h1 className="text-[1.9rem] font-semibold tracking-tight text-white">
                  电源智能设计
                </h1>
                <p className="mt-2 text-[10px] tracking-[0.22em] text-slate-400">
                  AEROSPACE POWER DESIGN
                </p>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/6 hover:text-white"
                aria-label="折叠导航"
              >
                <DoubleChevronIcon className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-5 space-y-2 px-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const active = item.id === activeItem

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveItem(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'group relative flex w-full items-center gap-3 rounded-[14px] px-4 py-[14px] text-left text-[1.02rem] font-medium transition-all duration-200',
                      active
                        ? 'bg-[#4f66ff] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_24px_rgba(73,96,255,0.28)]'
                        : 'text-slate-200/82 hover:bg-white/6 hover:text-white',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'flex h-8 w-8 items-center justify-center rounded-lg transition',
                        active
                          ? 'bg-white/14 text-white'
                          : 'text-slate-400 group-hover:bg-white/6 group-hover:text-slate-100',
                      ].join(' ')}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="tracking-[0.01em]">{item.label}</span>
                  </button>
                )
              })}
            </nav>

            <div className="mt-auto px-2 pt-6">
              <div className="rounded-[18px] border border-white/8 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5a72ff]/18 text-[#b8c4ff]">
                    <PulseIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">接口能力预留</p>
                    <p className="mt-1 text-xs text-slate-400">支持后续接入多智能体与仿真链路</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {integrationTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/8 bg-white/6 px-3 py-1 text-xs text-slate-200/92"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f4f7fb]">
          <header className="sticky top-0 z-10 border-b border-slate-200/90 bg-white/98 px-5 py-[18px] shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[1.5rem] font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">
                {'空间科学电源拓扑架构与数字单机智能设计平台'}
              </h2>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-full bg-[#eef2ff] px-3 py-1 text-[11px] font-medium tracking-[0.12em] text-[#5368ff] lg:inline-flex">
                  {activeLabel}
                </div>
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-[0_8px_18px_rgba(15,23,42,0.05)]">
                  <div className="text-right leading-tight">
                    <p className="text-[0.95rem] font-semibold text-slate-800">{currentTime.time}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{currentTime.date}</p>
                  </div>
                  <button
                    type="button"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:text-slate-700"
                    aria-label="通知"
                  >
                    <BellIcon className="h-5 w-5" />
                    <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ff3b57] px-1 text-[10px] font-semibold leading-none text-white">
                      3
                    </span>
                  </button>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#6077ff_0%,#4f66ff_100%)] text-sm font-semibold text-white">
                    航
                  </div>
                </div>
              </div>
            </div>
          </header>

          {activeItem === 'input' ? (
            <DesignInputView setActiveItem={setActiveItem} />
          ) : activeItem === 'topology' ? (
            <TopologyGenerationView setActiveItem={setActiveItem} />
          ) : activeItem === 'compare' ? (
            <CompareAnalysisView setActiveItem={setActiveItem} />
          ) : activeItem === 'benchmark' ? (
            <BenchmarkAnalysisView setActiveItem={setActiveItem} />
          ) : activeItem === 'review' ? (
            <ReviewAnalysisView setActiveItem={setActiveItem} />
          ) : activeItem === 'digital' ? (
            <DigitalPowerView setActiveItem={setActiveItem} />
          ) : (
            <PlaceholderView activeItem={activeItem} activeLabel={activeLabel} />
          )}
        </main>
      </div>
    </div>
  )
}

function DesignInputView({ setActiveItem }) {
  const [form, setForm] = useState(defaultInputForm)
  const [selectedTopologies, setSelectedTopologies] = useState([
    'S3R',
    'S4R',
    'S3R-MPPT',
    'S4R-MPPT',
  ])
  const [saveLabel, setSaveLabel] = useState('未保存')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('design-input-draft')
      if (!raw) return

      const parsed = JSON.parse(raw)
      if (parsed?.form) {
        setForm((prev) => ({ ...prev, ...parsed.form }))
      }
      if (Array.isArray(parsed?.selectedTopologies)) {
        setSelectedTopologies(parsed.selectedTopologies)
      }
      setSaveLabel('已恢复草稿')
    } catch {
      setSaveLabel('草稿读取失败')
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(
      'design-input-draft',
      JSON.stringify({ form, selectedTopologies }),
    )
  }, [form, selectedTopologies])

  const updateField = (key) => (event) => {
    const { type, checked, value } = event.target
    setForm((prev) => ({ ...prev, [key]: type === 'checkbox' ? checked : value }))
  }

  const saveDraft = () => {
    window.localStorage.setItem(
      'design-input-draft',
      JSON.stringify({ form, selectedTopologies }),
    )
    window.dispatchEvent(new Event('design-input-draft-updated'))
    setSaveLabel(`草稿已保存 ${formatSaveTime(new Date())}`)
  }

  const toggleTopologyCandidate = (candidate) => {
    setSelectedTopologies((prev) =>
      prev.includes(candidate) ? prev.filter((item) => item !== candidate) : [...prev, candidate],
    )
  }

  return (
    <section className="flex-1 bg-[linear-gradient(180deg,#f6f8fc_0%,#edf2f8_100%)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1540px] space-y-6">
        <div className="px-1 pt-1">
          <p className="text-xs font-semibold tracking-[0.34em] text-cyan-700/75">DESIGN INPUT</p>
          <h3 className="mt-3 text-[2.5rem] font-semibold tracking-tight text-slate-900">设计需求输入</h3>
          <p className="mt-2 max-w-3xl text-[1rem] leading-7 text-slate-500">
            输入总体技术指标和电源分系统各子系统设计约束。
          </p>
        </div>

        <SectionCard title="任务标识" description="任务基本信息与分类">
          <div className="grid gap-5 lg:grid-cols-3">
            <TextField
              label="任务名称"
              value={form.taskName}
              onChange={updateField('taskName')}
              placeholder="例如：深空探测器电源系统"
            />
            <SelectField
              label="任务类型"
              value={form.taskType}
              onChange={updateField('taskType')}
              options={taskTypeOptions}
            />
            <SelectField
              label="轨道类型"
              value={form.orbitType}
              onChange={updateField('orbitType')}
              options={orbitTypeOptions}
            />
          </div>
        </SectionCard>

        <SectionCard title="电源分系统设计约束" description="轨道参数、包络和环境约束">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <TextField label="轨道高度 (km)" value={form.orbitHeight} onChange={updateField('orbitHeight')} />
            <TextField label="轨道倾角 (°)" value={form.orbitInclination} onChange={updateField('orbitInclination')} />
            <TextField label="光照周期 (min)" value={form.sunlightPeriod} onChange={updateField('sunlightPeriod')} />
            <TextField label="地影时长 (min)" value={form.eclipseDuration} onChange={updateField('eclipseDuration')} />
          </div>
        </SectionCard>

        <SectionCard title="总体技术要求" description="系统级性能指标与接口约束">
          <div className="grid gap-5 xl:grid-cols-4">
            <div className="xl:col-span-3">
              <div className="grid gap-5 md:grid-cols-3">
                <TextField label="最大包络-长 (mm)" value={form.envelopeLength} onChange={updateField('envelopeLength')} />
                <TextField label="最大包络-宽 (mm)" value={form.envelopeWidth} onChange={updateField('envelopeWidth')} />
                <TextField label="最大包络-高 (mm)" value={form.envelopeHeight} onChange={updateField('envelopeHeight')} />
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
              <TextField label="在轨寿命 (年)" value={form.serviceLife} onChange={updateField('serviceLife')} />
              <TextField label="重量约束 (kg)" value={form.weightLimit} onChange={updateField('weightLimit')} />
            </div>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_1fr_1.8fr]">
            <TextField label="母线电压 (V)" value={form.busVoltage} onChange={updateField('busVoltage')} />
            <TextField label="母线功率 (W)" value={form.busPower} onChange={updateField('busPower')} />
            <SelectField
              label="电磁兼容性等级 (EMC)"
              value={form.emcLevel}
              onChange={updateField('emcLevel')}
              options={emcLevelOptions}
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.6fr_1.6fr]">
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-[0_8px_18px_rgba(15,23,42,0.06)]">
              <span className="text-sm font-medium text-slate-700">需要火工品母线</span>
              <button
                type="button"
                role="switch"
                aria-checked={form.needPyroBus}
                onClick={() => setForm((prev) => ({ ...prev, needPyroBus: !prev.needPyroBus }))}
                className={[
                  'relative flex-none overflow-hidden h-7 w-14 rounded-full border shadow-[inset_0_0_0_1px_rgba(15,23,42,0.05)] transition',
                  form.needPyroBus ? 'border-cyan-300 bg-cyan-500/85' : 'border-slate-200 bg-white',
                ].join(' ')}
              >
                <span
                  className={[
                    'absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-[0_4px_10px_rgba(15,23,42,0.14)] transition',
                    form.needPyroBus ? 'translate-x-7' : 'translate-x-0',
                  ].join(' ')}
                />
              </button>
            </label>

            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-[0_8px_18px_rgba(15,23,42,0.06)]">
              <div className="mb-3 text-sm font-medium text-slate-700">母线品质要求</div>
              <div className="grid gap-3 md:grid-cols-3">
                {busQualityOptions.map((option) => (
                  <label
                    key={option}
                    className={[
                      'flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition shadow-[0_6px_14px_rgba(15,23,42,0.05)]',
                      form.busQuality === option
                        ? 'border-cyan-400/60 bg-cyan-50 text-cyan-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="busQuality"
                      className="accent-cyan-400"
                      checked={form.busQuality === option}
                      onChange={() => setForm((prev) => ({ ...prev, busQuality: option }))}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-[0_8px_18px_rgba(15,23,42,0.06)]">
              <div className="mb-3 text-sm font-medium text-slate-700">说明</div>
              <p className="text-sm leading-7 text-slate-500">
                用于约束整体电源系统设计边界、接口兼容性与关键器件选型范围。
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="发电子系统参数" description="太阳电池翼及发电相关参数">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <TextField label="转换效率 (%)" value={form.solarEfficiency} onChange={updateField('solarEfficiency')} />
            <TextField label="面积 (m²)" value={form.solarArea} onChange={updateField('solarArea')} />
            <TextField label="重量 (kg)" value={form.solarWeight} onChange={updateField('solarWeight')} />
            <TextField label="基频 (Hz)" value={form.solarBaseFrequency} onChange={updateField('solarBaseFrequency')} />
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-cyan-500"
              checked={form.solarDeployable}
              onChange={updateField('solarDeployable')}
            />
            <span>在轨可展收</span>
          </label>

          <div className="mt-6 grid gap-5 xl:grid-cols-2">
            <div className="rounded-[24px] border border-amber-100 bg-[linear-gradient(180deg,#fffef8_0%,#ffffff_100%)] p-5 shadow-[0_10px_22px_rgba(15,23,42,0.05)]">
              <div className="mb-4">
                <h5 className="text-[1.05rem] font-semibold text-amber-700">收拢锁紧状态</h5>
                <p className="mt-1 text-sm text-slate-500">收拢后外形尺寸</p>
              </div>
              <div className="grid gap-4">
                <TextField label="收拢后长度 (mm)" value={form.solarStowedLength} onChange={updateField('solarStowedLength')} />
                <TextField label="收拢后宽度 (mm)" value={form.solarStowedWidth} onChange={updateField('solarStowedWidth')} />
                <TextField label="收拢后厚度 (mm)" value={form.solarStowedThickness} onChange={updateField('solarStowedThickness')} />
              </div>
            </div>

            <div className="rounded-[24px] border border-emerald-100 bg-[linear-gradient(180deg,#f8fff8_0%,#ffffff_100%)] p-5 shadow-[0_10px_22px_rgba(15,23,42,0.05)]">
              <div className="mb-4">
                <h5 className="text-[1.05rem] font-semibold text-emerald-700">完全展开工作状态</h5>
                <p className="mt-1 text-sm text-slate-500">展开后工作外形尺寸</p>
              </div>
              <div className="grid gap-4">
                <TextField label="展开总长 (mm)" value={form.solarDeployedLength} onChange={updateField('solarDeployedLength')} />
                <TextField label="单片宽度 (mm)" value={form.solarPanelWidth} onChange={updateField('solarPanelWidth')} />
                <TextField label="基板厚度 (mm)" value={form.solarSubstrateThickness} onChange={updateField('solarSubstrateThickness')} />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="功率调节子系统参数" description="MPPT设置、候选拓扑选型、设计模式">
          <div className="grid gap-5 lg:grid-cols-2">
            <SelectField
              label="防护等级"
              value={form.protectionLevel}
              onChange={updateField('protectionLevel')}
              options={protectionLevelOptions}
            />
            <TextField
              label="设计寿命 (年)"
              value={form.regulationDesignLife}
              onChange={updateField('regulationDesignLife')}
            />
          </div>

          <div className="mt-6 rounded-[24px] border border-violet-100 bg-[linear-gradient(180deg,#fcfbff_0%,#ffffff_100%)] p-5 shadow-[0_10px_22px_rgba(15,23,42,0.05)]">
            <div className="mb-4">
              <h5 className="text-[1.05rem] font-semibold text-violet-700">MPPT 最大功率跟踪</h5>
            </div>
            <div className="flex flex-wrap gap-4">
              {mpptChoiceOptions.map((option) => {
                const selected = form.mpptEnabled === option.id
                return (
                  <button
                    key={String(option.id)}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, mpptEnabled: option.id }))}
                    className={[
                      'inline-flex items-center gap-3 rounded-2xl border px-5 py-3 text-sm font-medium transition shadow-[0_6px_14px_rgba(15,23,42,0.05)]',
                      selected
                        ? 'border-violet-300 bg-violet-50 text-violet-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'flex h-5 w-5 items-center justify-center rounded-full border',
                        selected ? 'border-violet-500' : 'border-slate-300',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'h-2.5 w-2.5 rounded-full',
                          selected ? 'bg-violet-500' : 'bg-transparent',
                        ].join(' ')}
                      />
                    </span>
                    <span>{option.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6 rounded-[24px] border border-violet-100 bg-[linear-gradient(180deg,#fcfbff_0%,#ffffff_100%)] p-5 shadow-[0_10px_22px_rgba(15,23,42,0.05)]">
            <div className="mb-4">
              <h5 className="text-[1.05rem] font-semibold text-violet-700">功率调节拓扑设计模式</h5>
              <p className="mt-1 text-sm text-slate-500">选择拓扑方案的生成方式</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {topologyModeOptions.map((option) => (
                <label
                  key={option.id}
                  className={[
                    'flex cursor-pointer gap-4 rounded-[20px] border px-5 py-5 transition shadow-[0_8px_18px_rgba(15,23,42,0.05)]',
                    form.topologyMode === option.id
                      ? 'border-violet-300 bg-violet-50'
                      : 'border-slate-200 bg-white hover:border-slate-300',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="topologyMode"
                    className="mt-1 h-4 w-4 accent-violet-500"
                    checked={form.topologyMode === option.id}
                    onChange={() => setForm((prev) => ({ ...prev, topologyMode: option.id }))}
                  />
                  <div>
                    <div className="text-[1.02rem] font-semibold text-slate-800">{option.label}</div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-[24px] border border-emerald-100 bg-[linear-gradient(180deg,#f8fff9_0%,#ffffff_100%)] p-5 shadow-[0_10px_22px_rgba(15,23,42,0.05)]">
            <div className="mb-4">
              <h5 className="text-[1.05rem] font-semibold text-emerald-700">候选拓扑选型</h5>
              <p className="mt-1 text-sm text-slate-500">选择参与设计对比的拓扑架构，至少选择一种</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {topologyCandidates.map((candidate) => {
                const selected = selectedTopologies.includes(candidate.id)
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => toggleTopologyCandidate(candidate.id)}
                    className={[
                      'rounded-[18px] border px-4 py-4 text-left transition shadow-[0_8px_18px_rgba(15,23,42,0.05)]',
                      selected
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-slate-200 bg-white hover:border-slate-300',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={[
                          'flex h-5 w-5 items-center justify-center rounded-md border text-[12px] font-bold',
                          selected
                            ? 'border-cyan-500 bg-cyan-500 text-white'
                            : 'border-slate-300 bg-white text-transparent',
                        ].join(' ')}
                      >
                        ✓
                      </span>
                      <span className="text-[1rem] font-semibold text-slate-800">{candidate.label}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{candidate.subtitle}</p>
                  </button>
                )
              })}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="储能电池子系统参数" description="电池组类型与关键约束">
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <SelectField
              label="电池类型"
              value={form.batteryType}
              onChange={updateField('batteryType')}
              options={batteryTypeOptions}
            />
            <TextField label="容量 (Ah)" value={form.batteryCapacity} onChange={updateField('batteryCapacity')} />
            <TextField label="循环寿命 (次)" value={form.batteryCycleLife} onChange={updateField('batteryCycleLife')} />
            <TextField label="DOD 限制 (%)" value={form.batteryDod} onChange={updateField('batteryDod')} />
            <TextField label="尺寸" value={form.batterySize} onChange={updateField('batterySize')} />
            <TextField label="温度范围" value={form.batteryTemperature} onChange={updateField('batteryTemperature')} />
          </div>
        </SectionCard>

        <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-4 shadow-[0_16px_34px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setActiveItem('knowledge')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:text-cyan-700"
              >
                &lt; 上一步：知识库
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={saveDraft}
                className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-cyan-700 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:bg-cyan-50"
              >
                保存草稿
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => {
                  saveDraft()
                  setActiveItem('topology')
                }}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:text-cyan-700"
              >
                下一步：生成拓扑 &gt;
              </button>
            </div>

            <div className="text-sm text-slate-500">{saveLabel}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionCard({ title, description, children }) {
  return (
    <section className="rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-7">
      <div className="mb-6 flex items-start gap-4">
        <span className="mt-1 h-7 w-1 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.55)]" />
        <div>
          <h4 className="text-[1.35rem] font-semibold tracking-tight text-slate-900">{title}</h4>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

function TextField({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-[0_8px_18px_rgba(15,23,42,0.06)] outline-none transition placeholder:text-slate-400 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/15"
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-[0_8px_18px_rgba(15,23,42,0.06)] outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/15"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function TopologyGenerationView({ setActiveItem }) {
  const [designDraft, setDesignDraft] = useState(() => loadDesignInputDraft())
  const [selectedMethod, setSelectedMethod] = useState('hybrid')
  const [selectedPlan, setSelectedPlan] = useState(() => getInitialTopologyPlanId(loadDesignInputDraft()))
  const [hasGenerated, setHasGenerated] = useState(false)
  const [generationStatus, setGenerationStatus] = useState('等待生成拓扑方案')

  useEffect(() => {
    const syncDraft = () => {
      setDesignDraft(loadDesignInputDraft())
    }

    window.addEventListener('focus', syncDraft)
    window.addEventListener('storage', syncDraft)
    window.addEventListener('design-input-draft-updated', syncDraft)

    return () => {
      window.removeEventListener('focus', syncDraft)
      window.removeEventListener('storage', syncDraft)
      window.removeEventListener('design-input-draft-updated', syncDraft)
    }
  }, [])

  const availablePlans = useMemo(() => {
    const selectedSet = new Set(designDraft.selectedTopologies ?? [])
    const filtered = topologyPlans.filter((plan) => {
      const sourceId = topologyPlanSourceMap[plan.id]
      return !sourceId || selectedSet.size === 0 || selectedSet.has(sourceId)
    })
    return filtered.length > 0 ? filtered : topologyPlans
  }, [designDraft])

  useEffect(() => {
    if (!availablePlans.some((plan) => plan.id === selectedPlan)) {
      setSelectedPlan(availablePlans[0]?.id ?? 's3r')
    }
  }, [availablePlans, selectedPlan])

  const activeMethod =
    topologyGenerationMethods.find((method) => method.id === selectedMethod) ??
    topologyGenerationMethods[2]
  const activePlan = availablePlans.find((plan) => plan.id === selectedPlan) ?? availablePlans[0]
  const componentSections = useMemo(
    () => buildTopologyComponentSections(designDraft.form, activePlan),
    [designDraft, activePlan],
  )
  const linkedInputSummary = `${designDraft.form.busVoltage}V 母线 / ${designDraft.form.busPower}W / ${designDraft.form.batteryType} ${designDraft.form.batteryCapacity}Ah / MPPT ${designDraft.form.mpptEnabled ? '启用' : '关闭'}`

  const handleGenerate = () => {
    setHasGenerated(true)
    setGenerationStatus(`已基于当前设计输入生成 ${availablePlans.length} 种候选方案 · ${formatSaveTime(new Date())}`)
  }

  return (
    <section className="flex-1 bg-[linear-gradient(180deg,#f7fafc_0%,#eef4fb_100%)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1580px] space-y-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex items-start gap-4">
            <span className="mt-1 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#dce9ff] bg-[#eff5ff] text-[#5268ff] shadow-[0_10px_22px_rgba(79,102,255,0.10)]">
              <GenerationCoreIcon className="h-7 w-7" />
            </span>
            <div>
              <h3 className="text-[2.35rem] font-semibold tracking-tight text-slate-900">拓扑方案生成</h3>
              <p className="mt-2 text-[1rem] leading-7 text-slate-500">
                基于需求约束与AI推理生成3种电源系统拓扑方案
              </p>
              <p className="mt-3 text-sm text-cyan-700/75">{generationStatus}</p>
              <p className="mt-2 text-sm text-slate-500">已关联输入：{linkedInputSummary}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-3 self-start rounded-2xl bg-[linear-gradient(135deg,#4f6cff_0%,#3cc8ff_100%)] px-6 py-3.5 text-[1rem] font-semibold text-white shadow-[0_14px_30px_rgba(79,108,255,0.22)] transition duration-200 hover:translate-y-[-2px] hover:shadow-[0_18px_38px_rgba(79,108,255,0.30)]"
          >
            <SparkIcon className="h-5 w-5" />
            <span>生成拓扑方案</span>
          </button>
        </div>

        <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 text-slate-700">
            <MethodSelectIcon className="h-5 w-5 text-slate-500" />
            <div>
              <h4 className="text-[1.2rem] font-semibold text-slate-900">生成方法选型</h4>
            </div>
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            {topologyGenerationMethods.map((method) => {
              const Icon = method.icon
              const selected = selectedMethod === method.id

              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethod(method.id)}
                  className={[
                    'group relative overflow-hidden rounded-[24px] border bg-white p-5 text-left transition duration-200 shadow-[0_10px_24px_rgba(15,23,42,0.05)]',
                    selected
                      ? 'border-cyan-400 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.08),transparent_28%),linear-gradient(180deg,#faffff_0%,#f4fffb_100%)] shadow-[0_0_0_1px_rgba(34,211,238,0.10),0_16px_32px_rgba(34,211,238,0.10)]'
                      : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50/80',
                  ].join(' ')}
                >
                  {selected ? (
                    <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckBadgeIcon className="h-4 w-4" />
                    </span>
                  ) : null}

                  <div className="flex items-start gap-3">
                    <span
                      className={[
                        'flex h-11 w-11 items-center justify-center rounded-2xl border',
                        selected
                          ? 'border-cyan-200 bg-cyan-50 text-cyan-600'
                          : 'border-slate-200 bg-slate-50 text-slate-500',
                      ].join(' ')}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <div className="text-[1.15rem] font-semibold text-slate-900">{method.title}</div>
                      <p className="mt-3 text-sm leading-7 text-slate-500">{method.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {method.tags.map((tag) => (
                          <span
                            key={tag.label}
                            className={[
                              'rounded-full border px-3 py-1 text-xs font-medium tracking-[0.08em]',
                              tag.className,
                            ].join(' ')}
                          >
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {hasGenerated ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-500 shadow-[0_6px_14px_rgba(15,23,42,0.04)]">
                全部方案 ({availablePlans.length})
              </span>
              {availablePlans.map((plan) => {
                const selected = selectedPlan === plan.id
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={[
                      'rounded-full px-4 py-2 text-sm font-medium transition',
                      selected
                        ? 'bg-[linear-gradient(135deg,#4f7cff_0%,#6366f1_100%)] text-white shadow-[0_10px_24px_rgba(79,124,255,0.22)]'
                        : 'border border-slate-200 bg-white text-slate-600 shadow-[0_6px_14px_rgba(15,23,42,0.04)] hover:border-cyan-300 hover:text-slate-900',
                    ].join(' ')}
                  >
                    {plan.tabLabel}
                  </button>
                )
              })}
            </div>

            <div className="rounded-[32px] border border-[#5d7cff] bg-white shadow-[0_18px_44px_rgba(79,108,255,0.12)]">
              <div className="border-b border-slate-200 px-6 py-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div>
                    <h4 className="text-[2rem] font-semibold tracking-tight text-slate-900">{activePlan.title}</h4>
                    <p className="mt-4 max-w-6xl text-[0.98rem] leading-8 text-slate-500">
                      <span className="text-cyan-700">{activeMethod.summaryPrefix}</span>{' '}
                      {activePlan.overview}
                    </p>
                  </div>
                  <span className="self-start rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-[#5d7cff]">
                    {activePlan.badge}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {activePlan.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-[24px] border border-slate-100 bg-[linear-gradient(180deg,#fbfdff_0%,#f7fafc_100%)] px-5 py-5 text-center shadow-[0_8px_18px_rgba(15,23,42,0.04)]"
                    >
                      <div className={['text-[2.6rem] font-semibold tracking-tight', metric.valueClass].join(' ')}>
                        {metric.value}
                      </div>
                      <div className="mt-2 text-sm font-medium text-slate-500">{metric.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-8 px-6 py-6">
                <div>
                  <h5 className="text-[1.35rem] font-semibold text-slate-900">12维度架构评价</h5>
                  <div className="mt-5 grid gap-x-5 gap-y-4 lg:grid-cols-2 xl:grid-cols-4">
                    {activePlan.dimensions.map((dimension) => (
                      <div key={dimension.label} className="rounded-2xl bg-slate-50 px-4 py-3 shadow-[inset_0_0_0_1px_rgba(226,232,240,0.8)]">
                        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-600">{dimension.label}</span>
                          <span className="font-medium text-slate-700">{dimension.value.toFixed(1)}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200">
                          <div
                            className={['h-2.5 rounded-full', dimension.barClass].join(' ')}
                            style={{ width: `${dimension.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-[22px] bg-[linear-gradient(90deg,rgba(99,102,241,0.10),rgba(59,130,246,0.10),rgba(34,211,238,0.10))] px-5 py-4 shadow-[inset_0_0_0_1px_rgba(96,165,250,0.10)]">
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-[1.15rem] font-semibold text-slate-800">综合评价</div>
                      <div className="text-right">
                        <span className="text-[2.1rem] font-semibold text-[#5d7cff]">
                          {activePlan.score.toFixed(1)}
                        </span>
                        <span className="ml-1 text-lg text-slate-500">/100</span>
                      </div>
                    </div>
                    <div className="mt-3 h-3 rounded-full bg-slate-200">
                      <div
                        className="h-3 rounded-full bg-[linear-gradient(90deg,#60a5fa,#8b5cf6,#22d3ee)]"
                        style={{ width: `${activePlan.score}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="text-[1.35rem] font-semibold text-slate-900">拓扑架构特征</h5>
                  <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {activePlan.features.map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-[20px] bg-slate-50 px-4 py-4 shadow-[inset_0_0_0_1px_rgba(226,232,240,0.8)]"
                      >
                        <div className="text-xs font-medium tracking-[0.12em] text-slate-500">{label}</div>
                        <div className="mt-2 text-[1.05rem] font-semibold text-slate-900">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-[1.35rem] font-semibold text-slate-900">电源系统组成及数量</h5>
                  <div className="mt-5 space-y-5">
                    {componentSections.map((section) => (
                      <TopologySectionTable key={section.title} section={section} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-[30px] border border-dashed border-slate-300 bg-white/85 px-6 py-12 text-center shadow-[0_16px_34px_rgba(15,23,42,0.06)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#eef5ff] text-[#5268ff] shadow-[0_10px_24px_rgba(79,102,255,0.10)]">
              <TopologyIcon className="h-8 w-8" />
            </div>
            <h4 className="mt-5 text-[1.45rem] font-semibold text-slate-900">等待生成拓扑方案</h4>
            <p className="mx-auto mt-3 max-w-2xl text-[0.98rem] leading-7 text-slate-500">
              请先在上方选择生成方法，然后点击“生成拓扑方案”。生成完成后，这里将展示 3 种候选方案、
              核心指标、12维度评价、拓扑特征与电源系统组成明细。
            </p>
          </div>
        )}

        <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-4 shadow-[0_16px_34px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setActiveItem('input')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:text-cyan-700"
              >
                &lt; 上一步：设计输入
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={handleGenerate}
                className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-cyan-700 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:bg-cyan-50"
              >
                重新生成
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setActiveItem('compare')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-[0_6px_14px_rgba(15,23,42,0.05)] transition hover:border-cyan-300 hover:text-cyan-700"
              >
                下一步：前往对比分析 &gt;
              </button>
            </div>

            <div className="text-sm text-slate-500">{generationStatus}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TopologySectionTable({ section }) {
  return (
    <div className="overflow-x-auto rounded-[24px] border border-slate-200 bg-white shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
      <div className="border-b border-slate-200 bg-[#f8fbff] px-5 py-4">
        <h6 className="text-[1rem] font-semibold text-[#5d7cff]">{section.title}</h6>
      </div>
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-4 font-medium">序号</th>
            <th className="px-4 py-4 font-medium">组件名称</th>
            <th className="px-4 py-4 font-medium">数量</th>
            <th className="px-4 py-4 font-medium">核心性能参数</th>
            <th className="px-4 py-4 font-medium">备注</th>
          </tr>
        </thead>
        <tbody>
          {section.rows.map((row) => (
            <tr
              key={`${section.title}-${row.index}`}
              className="border-t border-slate-200 text-slate-600 transition hover:bg-slate-50"
            >
              <td className="px-4 py-4 align-top text-slate-500">{row.index}</td>
              <td className="px-4 py-4 align-top font-medium text-slate-900">{row.name}</td>
              <td className="px-4 py-4 align-top text-slate-700">{row.quantity}</td>
              <td className="px-4 py-4 align-top">
                <div className="space-y-1.5 leading-7">
                  {row.parameters.map((line) => (
                    <div key={line} className="text-slate-600">
                      {line}
                    </div>
                  ))}
                </div>
              </td>
              <td className="px-4 py-4 align-top leading-7 text-slate-500">{row.remark}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BenchmarkAnalysisView({ setActiveItem }) {
  const [filterMode, setFilterMode] = useState('all')
  const [activeTab, setActiveTab] = useState('radar')
  const [selectedInstitutionIds, setSelectedInstitutionIds] = useState(['nasa', 'esa', 'cetc18'])
  const [activeInstitutionId, setActiveInstitutionId] = useState('nasa')

  const filteredInstitutions = useMemo(() => {
    return benchmarkInstitutionProfiles.filter((institution) => {
      if (filterMode === 'international') return institution.category === 'international'
      if (filterMode === 'domestic') return institution.category === 'domestic'
      return true
    })
  }, [filterMode])

  const selectedInstitutions = useMemo(() => {
    const selectedSet = new Set(selectedInstitutionIds)
    const ordered = benchmarkInstitutionProfiles.filter((institution) => selectedSet.has(institution.id))
    return ordered.length > 0 ? ordered : benchmarkInstitutionProfiles.slice(0, 3)
  }, [selectedInstitutionIds])

  useEffect(() => {
    if (!selectedInstitutions.some((item) => item.id === activeInstitutionId)) {
      setActiveInstitutionId(selectedInstitutions[0]?.id ?? benchmarkInstitutionProfiles[0]?.id)
    }
  }, [activeInstitutionId, selectedInstitutions])

  const activeInstitution =
    benchmarkInstitutionProfiles.find((institution) => institution.id === activeInstitutionId) ??
    selectedInstitutions[0] ??
    benchmarkInstitutionProfiles[0]

  const selectedRadarInstitutions = useMemo(() => {
    return benchmarkInstitutionProfiles.filter((institution) => selectedInstitutionIds.includes(institution.id))
  }, [selectedInstitutionIds])

  const radarSeries = useMemo(() => {
    return [projectBenchmarkProfile, ...selectedRadarInstitutions]
  }, [selectedRadarInstitutions])

  const compareRows = useMemo(() => {
    return benchmarkDimensionDefs.map((dimension) => {
      const projectValue = Number(projectBenchmarkProfile.dimensions[dimension.key] ?? 0)
      const institutionValue = Number(activeInstitution?.dimensions?.[dimension.key] ?? 0)
      const gap = Number((projectValue - institutionValue).toFixed(1))
      return {
        label: `${dimension.label}（分）`,
        projectValue,
        institutionValue,
        gap,
        badge: getComparisonBadge(gap),
      }
    })
  }, [activeInstitution])

  const compareAdvantages = compareRows.filter((row) => row.gap >= 5)
  const compareWeaknesses = compareRows.filter((row) => row.gap <= -5)

  const rankingPlans = useMemo(() => {
    const institutions = [projectBenchmarkProfile, ...selectedRadarInstitutions]
    return institutions.sort((a, b) => b.score - a.score)
  }, [selectedRadarInstitutions])

  const compareProfiles = useMemo(() => {
    return selectedInstitutions.length > 0 ? selectedInstitutions : benchmarkInstitutionProfiles.slice(0, 3)
  }, [selectedInstitutions])

  const addOrRemoveInstitution = (id) => {
    setSelectedInstitutionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <section className="flex-1 bg-slate-50 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1580px] space-y-6">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => setActiveItem('compare')}
            className="mt-2 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:text-blue-700"
            aria-label="返回"
          >
            <ArrowLeftIcon className="h-4.5 w-4.5" />
          </button>
          <div>
            <h3 className="text-[2.35rem] font-semibold tracking-tight text-gray-900">竞品分析</h3>
            <p className="mt-2 text-[1rem] leading-7 text-gray-500">国内外航天机构空间电源技术能力对标分析</p>
          </div>
        </div>

        <div className="rounded-[28px] border border-blue-200 bg-blue-50 px-6 py-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="text-[1.25rem] font-semibold text-gray-900">本项目方案</div>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">
              综合评分 75.6
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-600">
            {projectBenchmarkProfile.schemes.map((scheme) => (
              <span key={scheme} className="rounded-full border border-blue-200 bg-white px-3 py-1.5 shadow-sm">
                {scheme}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h4 className="text-[1.25rem] font-semibold text-gray-900">选择对标机构</h4>
            <div className="inline-flex rounded-full bg-gray-100 p-1 text-sm">
              {[
                { id: 'all', label: '全部' },
                { id: 'international', label: '国际' },
                { id: 'domestic', label: '国内' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilterMode(item.id)}
                  className={[
                    'rounded-full px-4 py-2 transition',
                    filterMode === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600',
                  ].join(' ')}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {filteredInstitutions.map((institution) => {
              const selected = selectedInstitutionIds.includes(institution.id)
              return (
                <button
                  key={institution.id}
                  type="button"
                  onClick={() => addOrRemoveInstitution(institution.id)}
                  className={[
                    'rounded-[22px] border px-4 py-4 text-left transition shadow-sm',
                    selected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-blue-300',
                  ].join(' ')}
                >
                  <div className="flex items-start gap-3">
                    <span className={['mt-1 h-2.5 w-2.5 rounded-full', institution.dotClass].join(' ')} />
                    <div className="flex-1">
                      <div className="text-[1.1rem] font-semibold text-gray-900">{institution.name}</div>
                      <div className="mt-1 text-sm text-gray-500">
                        {institution.country} · {institution.score.toFixed(1)}分
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="rounded-[28px] border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-4 border-b border-gray-200 pb-4">
            {['能力雷达图', '指标柱状图', '综合排名', '对标对比'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={[
                  'relative pb-2 text-sm font-medium transition',
                  activeTab === tab ? 'text-blue-600' : 'text-gray-500 hover:text-gray-800',
                ].join(' ')}
              >
                {tab}
                {activeTab === tab ? (
                  <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-blue-600" />
                ) : null}
              </button>
            ))}
          </div>

          {activeTab === '能力雷达图' ? (
            <div className="mt-6">
              <BenchmarkRadarChart series={radarSeries} />
            </div>
          ) : activeTab === '指标柱状图' ? (
            <div className="mt-6">
              <BenchmarkBarChart series={radarSeries} />
            </div>
          ) : activeTab === '综合排名' ? (
            <div className="mt-6 space-y-4">
              {rankingPlans.map((plan, index) => (
                <BenchmarkRankRow key={plan.id} plan={plan} rank={index + 1} />
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              <div className="flex flex-wrap gap-3">
                {compareProfiles.map((institution) => {
                  const selected = activeInstitutionId === institution.id
                  return (
                    <button
                      key={institution.id}
                      type="button"
                      onClick={() => setActiveInstitutionId(institution.id)}
                      className={[
                        'rounded-full border px-4 py-2 text-sm font-medium transition',
                        selected
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300',
                      ].join(' ')}
                    >
                      {institution.name}
                    </button>
                  )
                })}
              </div>

              <div className="rounded-[26px] border border-gray-200 bg-slate-50 px-5 py-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[1.35rem] font-semibold text-gray-900">
                      {activeInstitution?.name} · {activeInstitution?.country}
                    </div>
                    <p className="mt-2 max-w-4xl text-sm leading-7 text-gray-500">
                      {activeInstitution?.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeInstitution?.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white">
                    {activeInstitution?.score.toFixed(1)}分
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-[26px] border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full border-collapse text-left">
                  <thead className="bg-slate-50 text-gray-500">
                    <tr>
                      <th className="px-5 py-4 text-sm font-medium">评价维度</th>
                      <th className="px-5 py-4 text-sm font-medium">本项目</th>
                      <th className="px-5 py-4 text-sm font-medium">{activeInstitution?.name}</th>
                      <th className="px-5 py-4 text-sm font-medium">差距</th>
                      <th className="px-5 py-4 text-sm font-medium">评价</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map((row) => (
                      <tr key={row.label} className="border-t border-gray-200">
                        <td className="px-5 py-4 text-sm font-medium text-gray-700">{row.label}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.projectValue.toFixed(1)}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.institutionValue.toFixed(1)}</td>
                        <td
                          className={[
                            'px-5 py-4 text-sm font-medium',
                            row.gap < 0 ? 'text-red-500' : 'text-green-500',
                          ].join(' ')}
                        >
                          {row.gap > 0 ? '+' : ''}
                          {row.gap.toFixed(1)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={['rounded-full px-3 py-1 text-xs font-medium', row.badge.className].join(' ')}>
                            {row.badge.label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <div className="rounded-[24px] border border-green-100 bg-green-50 p-5">
                  <h5 className="text-[1.15rem] font-semibold text-green-800">本项目优势</h5>
                  <ul className="mt-4 space-y-2 text-sm text-green-700">
                    {compareAdvantages.length > 0 ? (
                      compareAdvantages.map((row) => <li key={row.label}>• {row.label}</li>)
                    ) : (
                      <li>• 暂无明显优势项</li>
                    )}
                  </ul>
                </div>
                <div className="rounded-[24px] border border-red-100 bg-red-50 p-5">
                  <h5 className="text-[1.15rem] font-semibold text-red-700">本项目短板</h5>
                  <ul className="mt-4 space-y-2 text-sm text-red-600">
                    {compareWeaknesses.length > 0 ? (
                      compareWeaknesses.map((row) => <li key={row.label}>• {row.label}</li>)
                    ) : (
                      <li>• 暂无明显短板项</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[28px] border border-gray-200 bg-white px-6 py-6 shadow-sm">
          <h4 className="text-[1.8rem] font-semibold tracking-tight text-gray-900">竞品机构概览</h4>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {benchmarkInstitutionProfiles.map((institution) => (
              <div
                key={institution.id}
                className="rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[1.25rem] font-semibold text-gray-900">{institution.name}</div>
                    <div className="mt-1 text-sm text-gray-500">
                      {institution.country} · {institution.category === 'international' ? '国际机构' : '国内机构'}
                    </div>
                  </div>
                  <div className="text-[1.5rem] font-semibold text-blue-600">{institution.score.toFixed(1)}</div>
                </div>
                <p className="mt-4 text-sm leading-7 text-gray-500">{institution.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {institution.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setActiveItem('compare')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
              >
                &lt; 上一步：对比分析
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setActiveItem('review')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
              >
                下一步：方案评审 &gt;
              </button>
            </div>
            <div className="text-sm text-slate-500">已选机构：{selectedInstitutionIds.length} 家</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function BenchmarkRadarChart({ series }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!chartRef.current || series.length === 0) return

    const chart = echarts.init(chartRef.current)
    const colors = ['#3b82f6', '#22c55e', '#8b5cf6', '#f97316', '#14b8a6']

    chart.setOption({
      animation: false,
      color: colors,
      tooltip: { trigger: 'item' },
      legend: {
        orient: 'vertical',
        left: 0,
        bottom: 0,
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { color: '#6b7280', fontSize: 13 },
        data: series.map((item) => item.name),
      },
      radar: {
        center: ['50%', '42%'],
        radius: '60%',
        indicator: benchmarkDimensionDefs.map((item) => ({ name: item.label, max: 100 })),
        splitNumber: 4,
        axisName: { color: '#6b7280', fontSize: 12 },
        splitLine: { lineStyle: { color: '#e5e7eb' } },
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        splitArea: { areaStyle: { color: ['transparent'] } },
      },
      series: [
        {
          type: 'radar',
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2.5 },
          itemStyle: { borderWidth: 2, borderColor: '#ffffff' },
          areaStyle: { opacity: 0.2 },
          data: series.map((item, index) => ({
            name: item.name,
            value: getBenchmarkDimensionArray(item).map((dimension) => dimension.value),
            itemStyle: { color: colors[index % colors.length] },
          })),
        },
      ],
    })

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [series])

  return <div ref={chartRef} className="h-[640px] w-full" />
}

function ReviewAnalysisView({ setActiveItem }) {
  const [reviewState, setReviewState] = useState('initial')
  const [expertOpinion, setExpertOpinion] = useState('')
  const [submitLoading, setSubmitLoading] = useState(false)
  const reviewTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (reviewTimerRef.current) {
        clearTimeout(reviewTimerRef.current)
      }
    }
  }, [])

  const startAiReview = () => {
    if (reviewTimerRef.current) {
      clearTimeout(reviewTimerRef.current)
    }
    setReviewState('loading')
    reviewTimerRef.current = window.setTimeout(() => {
      setReviewState('reviewed')
      reviewTimerRef.current = null
    }, 3000)
  }

  const submitReview = () => {
    if (submitLoading) return
    setSubmitLoading(true)
    setTimeout(() => {
      setSubmitLoading(false)
      const nextLibrary = loadDigitalPowerLibrary()
      const reviewedTopology = buildDigitalTopologyFromReviewCandidate()
      const hasTopology = nextLibrary.some((item) => item.id === reviewedTopology.id)
      const mergedLibrary = hasTopology
        ? nextLibrary.map((item) => (item.id === reviewedTopology.id ? reviewedTopology : item))
        : [reviewedTopology, ...nextLibrary]
      saveDigitalPowerLibrary(mergedLibrary)
      saveDigitalReviewCompleted(true)
      setReviewState('success')
    }, 1000)
  }

  const resetReview = () => {
    setReviewState('initial')
    setExpertOpinion('')
    setSubmitLoading(false)
  }

  return (
    <section className="flex-1 bg-slate-50 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1540px] space-y-6">
        {reviewState !== 'success' ? (
          <>
            <div>
              <h3 className="text-[2.35rem] font-semibold tracking-tight text-gray-900">方案评审</h3>
              <p className="mt-2 text-[1rem] leading-7 text-gray-500">AI预审 + 专家评审，确保方案可行</p>
            </div>

            {reviewState === 'initial' ? (
              <div className="rounded-[32px] border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <LightbulbIcon className="h-10 w-10" />
                </div>
                <h4 className="mt-6 text-[1.8rem] font-semibold text-gray-900">启动AI预审</h4>
                <p className="mt-3 text-[1rem] leading-7 text-gray-500">
                  AI将自动检查方案的合规性、技术可行性和可靠性
                </p>
                <button
                  type="button"
                  onClick={startAiReview}
                  className="mt-8 rounded-2xl bg-blue-600 px-6 py-3 text-[1rem] font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  开始AI预审
                </button>
              </div>
            ) : reviewState === 'loading' ? (
              <div className="rounded-[32px] border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 animate-spin items-center justify-center rounded-full border-4 border-blue-100 border-t-blue-600">
                  <span className="sr-only">loading</span>
                </div>
                <h4 className="mt-6 text-[1.8rem] font-semibold text-gray-900">AI正在评审中...</h4>
                <p className="mt-3 text-[1rem] leading-7 text-gray-500">
                  正在检查合规性、技术可行性、可靠性...
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-[32px] border border-gray-200 bg-white px-6 py-6 shadow-sm">
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {aiReviewMetrics.map((metric) => (
                      <div key={metric.label} className="rounded-[22px] border border-gray-200 bg-white px-4 py-5 text-center shadow-sm">
                        <div className="text-sm text-gray-500">{metric.label}</div>
                        <div className="mt-3 text-[2.6rem] font-semibold leading-none text-blue-600">
                          {metric.score}
                        </div>
                        <div className="mt-3 flex items-center justify-center gap-1 text-yellow-400">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <StarIcon key={index} className="h-4.5 w-4.5 fill-current" />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[24px] border border-green-200 bg-green-50 px-5 py-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-green-600 shadow-sm">
                      <CheckBadgeIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[1.15rem] font-semibold text-green-900">AI预审通过</div>
                      <p className="mt-2 text-sm leading-7 text-green-900/80">
                        方案已通过AI自动检查，符合航天电源设计标准和规范要求，平均评分：89.4分
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[30px] border border-gray-200 bg-white px-6 py-6 shadow-sm">
                  <h4 className="text-[1.8rem] font-semibold text-gray-900">专家意见</h4>
                  <p className="mt-2 text-sm text-gray-500">评审意见</p>
                  <textarea
                    value={expertOpinion}
                    onChange={(event) => setExpertOpinion(event.target.value)}
                    placeholder="请输入您的评审意见..."
                    className="mt-5 min-h-[220px] w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <div className="mt-5 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => window.localStorage.setItem('review-opinion', expertOpinion)}
                      className="rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
                    >
                      保存草稿
                    </button>
                    <button
                      type="button"
                      onClick={submitReview}
                      className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-70"
                      disabled={submitLoading}
                    >
                      {submitLoading ? '提交中...' : '提交'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
                  <button
                    type="button"
                    onClick={() => setActiveItem('benchmark')}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
                  >
                    &lt; 上一步：竞品分析
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={resetReview}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
                  >
                    重置
                  </button>
                </div>
                <div className="text-sm text-slate-500">当前状态：{reviewState}</div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-[calc(100vh-180px)] items-center justify-center">
            <div className="w-full max-w-2xl rounded-[32px] border border-green-200 bg-white px-8 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CheckBadgeIcon className="h-10 w-10" />
              </div>
              <h4 className="mt-6 text-[2.2rem] font-semibold text-gray-900">提交成功</h4>
              <p className="mt-3 text-[1rem] leading-7 text-gray-500">方案已提交至评审流程，请等待专家审核</p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveItem('home')}
                  className="rounded-2xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-800 shadow-sm transition hover:bg-gray-50"
                >
                  返回首页
                </button>
                <button
                  type="button"
                  onClick={() => setActiveItem('input')}
                  className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
                >
                  新建设计
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function DigitalPowerView({ setActiveItem }) {
  const [isReviewCompleted, setIsReviewCompleted] = useState(() => loadDigitalReviewCompleted())
  const [topologyList, setTopologyList] = useState(() => loadDigitalPowerLibrary())

  useEffect(() => {
    const syncLibrary = () => {
      setTopologyList(loadDigitalPowerLibrary())
      setIsReviewCompleted(loadDigitalReviewCompleted())
    }

    window.addEventListener('focus', syncLibrary)
    window.addEventListener('storage', syncLibrary)
    window.addEventListener('digital-power-library-updated', syncLibrary)

    return () => {
      window.removeEventListener('focus', syncLibrary)
      window.removeEventListener('storage', syncLibrary)
      window.removeEventListener('digital-power-library-updated', syncLibrary)
    }
  }, [])

  const removeTopology = (id) => {
    setTopologyList((prev) => {
      const next = prev.filter((item) => item.id !== id)
      saveDigitalPowerLibrary(next)
      return next
    })
  }

  const addTopology = () => {
    const nextId = topologyList.length + 1
    const nextItem = {
      id: `digital-new-${nextId}`,
      badge: 'S3R',
      name: `S3R 半调节单母线低压集中配电方案 ${nextId}`,
      score: '76.2',
      cost: '96万元',
      weight: '96kg',
      status: '评审通过',
    }
    setTopologyList((prev) => {
      const next = [nextItem, ...prev]
      saveDigitalPowerLibrary(next)
      return next
    })
  }

  const handleTogglePreviewState = () => {
    setIsReviewCompleted((prev) => {
      const next = !prev
      saveDigitalReviewCompleted(next)
      return next
    })
  }

  return (
    <section className="flex-1 bg-[linear-gradient(180deg,#f7fafc_0%,#eef4fb_100%)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1540px] space-y-6">
        <div className="relative">
          <button
            type="button"
            onClick={handleTogglePreviewState}
            className="absolute right-0 top-0 rounded-full px-2 py-1 text-[10px] text-transparent opacity-0 transition hover:bg-slate-100 hover:text-slate-400 hover:opacity-100"
            title="切换预览状态"
          >
            toggle
          </button>
          <h3 className="text-[2.35rem] font-semibold tracking-tight text-gray-900">数字电源</h3>
          <p className="mt-2 text-[1rem] leading-7 text-gray-500">
            基于评审通过的拓扑方案，自动生成数字电源行为级仿真模型
          </p>
        </div>

        {!isReviewCompleted ? (
          <div className="rounded-[30px] border border-slate-200 bg-white px-6 py-8 shadow-sm">
            <h4 className="text-[1.35rem] font-semibold text-gray-900">当前拓扑方案</h4>
            <div className="flex min-h-[320px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-300">
                  <DocumentOutlineIcon className="h-10 w-10" />
                </div>
                <p className="mt-6 text-[1.05rem] text-gray-500">请先完成方案评审，选择最终拓扑方案</p>
                <button
                  type="button"
                  onClick={() => setActiveItem('review')}
                  className="mt-4 text-[1rem] font-medium text-blue-600 transition hover:underline"
                >
                  前往方案评审 →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h4 className="text-[1.55rem] font-semibold text-gray-900">我的拓扑方案库</h4>
              <button
                type="button"
                onClick={addTopology}
                className="self-start rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                + 新增拓扑
              </button>
            </div>

            {topologyList.length === 0 ? (
              <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
                  <DocumentOutlineIcon className="h-8 w-8" />
                </div>
                <p className="mt-4 text-[1.05rem] text-gray-500">暂无已通过评审的拓扑方案，请先完成方案评审。</p>
                <button
                  type="button"
                  onClick={() => setActiveItem('review')}
                  className="mt-4 text-sm font-medium text-blue-600 transition hover:underline"
                >
                  前往方案评审 →
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {topologyList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[26px] border border-gray-200 bg-white shadow-sm transition hover:border-blue-400 hover:shadow-md"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            {item.badge}
                          </span>
                          <div className="text-[1.05rem] font-semibold leading-7 text-gray-900">{item.name}</div>
                        </div>
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-4">
                        <div>
                          <div className="text-xs text-gray-400">综合评分</div>
                          <div className="mt-1 text-[1.2rem] font-semibold text-gray-900">{item.score}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">预估成本</div>
                          <div className="mt-1 text-[1.2rem] font-semibold text-gray-900">{item.cost}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">重量</div>
                          <div className="mt-1 text-[1.2rem] font-semibold text-gray-900">{item.weight}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
                      <button
                        type="button"
                        className="text-sm font-medium text-blue-600 transition hover:underline"
                      >
                        查看数字模型
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTopology(item.id)}
                        className="text-sm font-medium text-red-500 transition hover:underline"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function BenchmarkBarChart({ series }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!chartRef.current || series.length === 0) return

    const chart = echarts.init(chartRef.current)
    const colors = ['#3b82f6', '#22c55e', '#8b5cf6', '#f97316', '#14b8a6']

    chart.setOption({
      animation: false,
      color: colors,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        top: 0,
        textStyle: { color: '#6b7280' },
      },
      grid: {
        top: 50,
        left: 30,
        right: 20,
        bottom: 30,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: benchmarkDimensionDefs.map((item) => item.label),
        axisLabel: { color: '#6b7280' },
        axisLine: { lineStyle: { color: '#e5e7eb' } },
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLabel: { color: '#6b7280' },
        splitLine: { lineStyle: { color: '#e5e7eb' } },
      },
      series: series.map((item, index) => ({
        name: item.name,
        type: 'bar',
        barMaxWidth: 18,
        emphasis: { focus: 'series' },
        data: getBenchmarkDimensionArray(item).map((dimension) => dimension.value),
        itemStyle: { opacity: index === 0 ? 0.9 : 0.75 },
      })),
    })

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [series])

  return <div ref={chartRef} className="h-[640px] w-full" />
}

function BenchmarkRankRow({ plan, rank }) {
  return (
    <div className="rounded-[24px] border border-gray-200 bg-white px-5 py-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className={[
              'flex h-11 w-11 items-center justify-center rounded-full text-[1rem] font-semibold text-white',
              rank === 1 ? 'bg-amber-400' : 'bg-slate-300',
            ].join(' ')}
          >
            {rank}
          </span>
          <div>
            <div className="text-[1.25rem] font-semibold text-gray-900">{plan.name}</div>
            <div className="mt-1 text-sm text-gray-500">综合评分排序</div>
          </div>
        </div>
        <div className="text-[2.5rem] font-semibold leading-none text-blue-600">{plan.score.toFixed(1)}</div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {plan.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

function CompareAnalysisView({ setActiveItem }) {
  const [designDraft, setDesignDraft] = useState(() => loadDesignInputDraft())

  useEffect(() => {
    const syncDraft = () => {
      setDesignDraft(loadDesignInputDraft())
    }

    window.addEventListener('focus', syncDraft)
    window.addEventListener('storage', syncDraft)
    window.addEventListener('design-input-draft-updated', syncDraft)

    return () => {
      window.removeEventListener('focus', syncDraft)
      window.removeEventListener('storage', syncDraft)
      window.removeEventListener('design-input-draft-updated', syncDraft)
    }
  }, [])

  const comparePlans = useMemo(() => {
    return [...getAvailableTopologyPlansFromDraft(designDraft)].sort((a, b) => b.score - a.score)
  }, [designDraft])

  const recommendedPlan = comparePlans[0]
  const recommendationText = useMemo(() => {
    if (!recommendedPlan) return '当前暂无可对比方案，请先返回拓扑生成页面生成候选方案。'

    const topDimensions = [...recommendedPlan.dimensions]
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)
      .map((item) => `${item.label}${item.value.toFixed(0)}`)
      .join('、')

    return `推荐采用${recommendedPlan.title}。该方案综合评分最高(${recommendedPlan.score.toFixed(1)}分)，${topDimensions}表现突出。`
  }, [recommendedPlan])

  const orderedComparePlans = useMemo(() => {
    const displayOrder = ['s3r-mppt', 's4r', 's3r']
    return displayOrder
      .map((id) => comparePlans.find((plan) => plan.id === id))
      .filter(Boolean)
  }, [comparePlans])

  const comparisonMetricRows = useMemo(() => {
    const sourcePlan = orderedComparePlans[0] ?? recommendedPlan
    const rows = sourcePlan?.dimensions?.map((dimension, index) => {
      const values = orderedComparePlans.map((plan) => {
        const matched = plan.dimensions[index]
        return matched ? Number(matched.value.toFixed(1)) : 0
      })
      const maxValue = Math.max(...values)

      return {
        label: `${dimension.label}(分)`,
        plans: orderedComparePlans.map((plan) => {
          const matched = plan.dimensions[index]
          const value = matched ? Number(matched.value.toFixed(1)) : 0
          const isBest = value === maxValue
          return {
            id: plan.id,
            title: plan.title,
            value,
            isBest,
            isRecommended: recommendedPlan?.id === plan.id,
          }
        }),
        reference: '-',
      }
    })

    return rows ?? []
  }, [orderedComparePlans, recommendedPlan])

  return (
    <section className="flex-1 bg-slate-50 px-5 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto w-full max-w-[1580px] space-y-6">
        <div>
          <h3 className="text-[2.35rem] font-semibold tracking-tight text-gray-900">方案对比分析</h3>
          <p className="mt-2 text-[1rem] leading-7 text-gray-500">
            多维度对比分析各拓扑方案，选出最优推荐
          </p>
        </div>

        <div className="rounded-[28px] border border-green-200 bg-green-50 px-6 py-5 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-full border border-green-200 bg-white text-green-600 shadow-sm">
              <CheckBadgeIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="text-[1.35rem] font-semibold text-green-900">AI推荐方案</div>
              <p className="mt-2 text-[1rem] leading-7 text-green-900/85">{recommendationText}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm">
            <h4 className="text-[1.8rem] font-semibold tracking-tight text-gray-900">能力雷达图</h4>
            <div className="mt-5">
              <CompareRadarChart plans={comparePlans} />
            </div>
          </div>

          <div className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm">
            <h4 className="text-[1.8rem] font-semibold tracking-tight text-gray-900">综合评分排名</h4>
            <div className="mt-5 space-y-4">
              {comparePlans.map((plan, index) => (
                <CompareRankCard key={plan.id} plan={plan} rank={index + 1} />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm">
          <h4 className="text-[1.8rem] font-semibold tracking-tight text-gray-900">指标对比</h4>
          <div className="mt-5 overflow-x-auto rounded-[24px] border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full border-collapse text-left">
              <thead className="bg-slate-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 text-sm font-medium">指标</th>
                  {orderedComparePlans.map((plan) => (
                    <th key={plan.id} className="px-5 py-4 text-sm font-medium">
                      {plan.title}
                    </th>
                  ))}
                  <th className="px-5 py-4 text-sm font-medium">参考值</th>
                </tr>
              </thead>
              <tbody>
                {comparisonMetricRows.map((row) => (
                  <tr key={row.label} className="border-t border-gray-100 transition hover:bg-slate-50/80">
                    <td className="px-5 py-4 text-sm font-medium text-gray-600">{row.label}</td>
                    {row.plans.map((plan) => (
                      <td key={plan.id} className="px-5 py-4 text-center">
                        <div
                          className={[
                            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium',
                            plan.isBest
                              ? 'bg-green-50 text-green-600'
                              : 'text-gray-700',
                          ].join(' ')}
                        >
                          {plan.isBest ? <CheckBadgeIcon className="h-4 w-4" /> : null}
                          <span>{plan.value.toFixed(1)}分</span>
                        </div>
                      </td>
                    ))}
                    <td className="px-5 py-4 text-center text-sm text-gray-400">{row.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setActiveItem('topology')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
              >
                &lt; 上一步：拓扑生成
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setActiveItem('benchmark')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
              >
                下一步：前往竞品分析 &gt;
              </button>
            </div>

            <div className="text-sm text-slate-500">
              当前对比方案：{comparePlans.length} 个
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CompareRadarChart({ plans }) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!chartRef.current || plans.length === 0) return

    const chart = echarts.init(chartRef.current)
    const indicators =
      plans[0]?.dimensions.map((dimension) => ({
        name: dimension.label,
        max: 100,
      })) ?? []
    const colors = ['#4f7cff', '#22c55e', '#8b5cf6']

    chart.setOption({
      animation: false,
      color: colors,
      tooltip: {
        trigger: 'item',
      },
      legend: {
        orient: 'vertical',
        left: 0,
        bottom: 0,
        itemWidth: 12,
        itemHeight: 12,
        textStyle: {
          color: '#64748b',
          fontSize: 13,
        },
        data: plans.map((plan) => plan.title),
      },
      radar: {
        center: ['50%', '42%'],
        radius: '55%',
        indicator: indicators,
        splitNumber: 4,
        axisName: {
          color: '#6b7280',
          fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: '#e5e7eb',
          },
        },
        splitArea: {
          areaStyle: {
            color: ['transparent'],
          },
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb',
          },
        },
      },
      series: [
        {
          type: 'radar',
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 2.5,
          },
          itemStyle: {
            borderWidth: 2,
            borderColor: '#ffffff',
          },
          areaStyle: {
            opacity: 0.2,
          },
          data: plans.map((plan) => ({
            name: plan.title,
            value: plan.dimensions.map((dimension) => Number(dimension.value.toFixed(1))),
          })),
        },
      ],
    })

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [plans])

  if (plans.length === 0) {
    return (
      <div className="flex h-[560px] items-center justify-center rounded-[24px] bg-slate-50 text-slate-400">
        暂无可对比方案
      </div>
    )
  }

  return <div ref={chartRef} className="h-[620px] w-full" />
}

function CompareRankCard({ plan, rank }) {
  const badgeClass =
    rank === 1 ? 'bg-amber-400 text-white' : 'bg-slate-300 text-white'

  return (
    <div className="rounded-[24px] border border-gray-200 bg-white px-5 py-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className={[
              'flex h-11 w-11 items-center justify-center rounded-full text-[1rem] font-semibold',
              badgeClass,
            ].join(' ')}
          >
            {rank}
          </span>
          <h5 className="text-[1.35rem] font-semibold leading-8 text-gray-900">{plan.title}</h5>
        </div>
        <div className="text-right">
          <div className="text-[2.5rem] font-semibold leading-none text-blue-600">
            {plan.score.toFixed(1)}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-x-6 gap-y-4">
        {plan.dimensions.map((dimension) => (
          <div key={`${plan.id}-${dimension.label}`} className="text-center">
            <div className="text-[11px] text-gray-400">{dimension.label}</div>
            <div className="mt-1 text-[1.05rem] font-medium text-gray-700">
              {dimension.value.toFixed(0)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PlaceholderView({ activeItem, activeLabel }) {
  return (
    <section className="flex-1 px-5 py-8 sm:px-6 lg:px-8 lg:py-9">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-8">
          <h3 className="text-[2.35rem] font-semibold tracking-tight text-slate-900">{activeLabel}</h3>
          <p className="mt-3 text-[1.05rem] text-slate-500">
            {moduleDescriptions[activeItem] ?? '这里将继续接入该模块的详细业务内容与交互能力。'}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#6e7eff_0%,#4f66ff_50%,#8fa0ff_100%)]" />
          <div className="relative flex min-h-[700px] items-center justify-center bg-[radial-gradient(circle_at_top,rgba(83,104,255,0.04),transparent_24%)]">
            <div className="text-center">
              <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[22px] border border-slate-200 bg-[#f7f9fe] text-[#5368ff] shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                <TopologyIcon className="h-9 w-9" />
              </div>
              <p className="mt-7 text-[1.45rem] font-semibold tracking-tight text-slate-900">主内容区占位</p>
              <p className="mt-2 text-[15px] text-slate-500">暂不添加内容，仅保留页面主体框架。</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function formatSaveTime(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Shanghai',
  }).format(date)
}

function formatShanghaiTime(date) {
  const time = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Shanghai',
  }).format(date)

  const fullDate = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    timeZone: 'Asia/Shanghai',
  }).format(date)

  return { time, date: fullDate.replaceAll('/', '.') }
}

function SvgIcon({ className, children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function HomeIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10.5V20h13V10.5" />
      <path d="M9.5 20v-5h5v5" />
    </SvgIcon>
  )
}

function LibraryIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 19.5H6A1.5 1.5 0 0 1 4.5 18V6A1.5 1.5 0 0 1 6 4.5Z" />
      <path d="M8.5 8h7" />
      <path d="M8.5 12h7" />
      <path d="M8.5 16h4" />
    </SvgIcon>
  )
}

function PenIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="m4 20 4.3-1 9.4-9.4a2.1 2.1 0 0 0-3-3L5.3 16 4 20Z" />
      <path d="m13.5 7.5 3 3" />
    </SvgIcon>
  )
}

function TopologyIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="6.5" r="2.5" />
      <circle cx="12" cy="17.5" r="2.5" />
      <path d="M8.7 7.4h6.6" />
      <path d="m7.9 8.6 2.7 6.4" />
      <path d="m16.1 8.6-2.7 6.4" />
    </SvgIcon>
  )
}

function ChartIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M5 18.5V10" />
      <path d="M12 18.5V6" />
      <path d="M19 18.5V14" />
      <path d="M3.5 18.5h17" />
    </SvgIcon>
  )
}

function GlobeIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.8 12h16.4" />
      <path d="M12 3.5c2.5 2.3 4 5.3 4 8.5s-1.5 6.2-4 8.5c-2.5-2.3-4-5.3-4-8.5s1.5-6.2 4-8.5Z" />
    </SvgIcon>
  )
}

function ClipboardIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M9 4.5h6" />
      <path d="M9.5 3h5a1.5 1.5 0 0 1 1.5 1.5V6H8V4.5A1.5 1.5 0 0 1 9.5 3Z" />
      <path d="M7 5.5H6A1.5 1.5 0 0 0 4.5 7v11A1.5 1.5 0 0 0 6 19.5h12A1.5 1.5 0 0 0 19.5 18V7A1.5 1.5 0 0 0 18 5.5h-1" />
      <path d="M8.5 11h7" />
      <path d="M8.5 15h4.5" />
    </SvgIcon>
  )
}

function ChipIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <rect x="7" y="7" width="10" height="10" rx="2.5" />
      <path d="M9 1.5v3" />
      <path d="M15 1.5v3" />
      <path d="M9 19.5v3" />
      <path d="M15 19.5v3" />
      <path d="M1.5 9h3" />
      <path d="M1.5 15h3" />
      <path d="M19.5 9h3" />
      <path d="M19.5 15h3" />
    </SvgIcon>
  )
}

function DoubleChevronIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="m13.5 7-4.5 5 4.5 5" />
      <path d="m18.5 7-4.5 5 4.5 5" />
    </SvgIcon>
  )
}

function BellIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M6.5 9.5a5.5 5.5 0 1 1 11 0c0 5 2 6 2 6H4.5s2-1 2-6" />
      <path d="M10 19.5a2.3 2.3 0 0 0 4 0" />
    </SvgIcon>
  )
}

function PulseIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M3 12h4l2.3-4.2L13 16l2.4-4H21" />
    </SvgIcon>
  )
}

function SparkIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="m13.5 2.5-6 8h4l-1 11 6-8h-4l1-11Z" />
    </SvgIcon>
  )
}

function RefreshIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M19.5 8.5V4.5h-4" />
      <path d="M4.5 15.5v4h4" />
      <path d="M18 12a6 6 0 0 0-10.2-4.2L5.5 10" />
      <path d="M6 12a6 6 0 0 0 10.2 4.2l2.3-2.2" />
    </SvgIcon>
  )
}

function GenerationCoreIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.2 8.2 15.8 15.8" />
      <path d="m15.8 8.2-7.6 7.6" />
      <path d="M12 3.5v3" />
      <path d="M12 17.5v3" />
    </SvgIcon>
  )
}

function MethodSelectIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v3" />
      <path d="M12 17.5v3" />
      <path d="M3.5 12h3" />
      <path d="M17.5 12h3" />
      <path d="m6 6 2.2 2.2" />
      <path d="m15.8 15.8 2.2 2.2" />
      <path d="m18 6-2.2 2.2" />
      <path d="M8.2 15.8 6 18" />
    </SvgIcon>
  )
}

function BrainModelIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M9 6.2A3.2 3.2 0 0 1 15 7v.2a2.8 2.8 0 0 1 2.8 3v.5a2.9 2.9 0 0 1-1.6 2.6v.2a3.1 3.1 0 0 1-3.1 3.1H11a3 3 0 0 1-3-3v-.2a2.9 2.9 0 0 1-1.8-2.7v-.5a2.8 2.8 0 0 1 2.8-3Z" />
      <path d="M10 10.2h4" />
      <path d="M10.2 13.7h3.6" />
      <path d="M12 7.5v8.5" />
    </SvgIcon>
  )
}

function KnowledgeCoreIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <ellipse cx="12" cy="6" rx="5.5" ry="2.5" />
      <path d="M6.5 6v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V6" />
      <path d="M6.5 10v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4" />
    </SvgIcon>
  )
}

function FusionOrbitIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M7 12a5 5 0 0 1 10 0" />
      <path d="M17 12a5 5 0 0 1-10 0" />
      <circle cx="7" cy="12" r="1.5" />
      <circle cx="17" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
    </SvgIcon>
  )
}

function CheckBadgeIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="m7.5 12 2.7 2.7 6.3-6.4" />
    </SvgIcon>
  )
}

function ArrowLeftIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M15.5 5.5 9 12l6.5 6.5" />
    </SvgIcon>
  )
}

function LightbulbIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M9 17.5h6" />
      <path d="M10 20.5h4" />
      <path d="M8.5 14.8A5.5 5.5 0 1 1 15.5 14.8c-.9.8-1.3 1.4-1.5 2.2h-4c-.2-.8-.6-1.4-1.5-2.2Z" />
    </SvgIcon>
  )
}

function StarIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="m12 2.8 2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.37 6.29 20.36l1.09-6.35-4.61-4.5 6.38-.93Z" />
    </svg>
  )
}

function DocumentOutlineIcon({ className }) {
  return (
    <SvgIcon className={className}>
      <path d="M8 3.5h5l4.5 4.5V19A1.5 1.5 0 0 1 16 20.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5Z" />
      <path d="M13 3.5V8h4.5" />
      <path d="M9 11h6" />
      <path d="M9 15h6" />
    </SvgIcon>
  )
}

function StackedCardsIcon({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="9" y="10" width="15" height="18" rx="2.8" fill="#9EE01A" />
      <rect x="14" y="9" width="15" height="18" rx="2.8" fill="#E93A6F" opacity="0.95" />
      <rect x="19" y="8" width="15" height="18" rx="2.8" fill="#4DB8FF" opacity="0.95" />
      <rect x="9" y="10" width="15" height="18" rx="2.8" fill="none" stroke="rgba(255,255,255,0.18)" />
      <rect x="14" y="9" width="15" height="18" rx="2.8" fill="none" stroke="rgba(255,255,255,0.16)" />
      <rect x="19" y="8" width="15" height="18" rx="2.8" fill="none" stroke="rgba(255,255,255,0.16)" />
    </svg>
  )
}

function NoteBoardIcon({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="10" y="7" width="20" height="26" rx="3.2" fill="#F0C574" />
      <rect x="14.5" y="5" width="11" height="6" rx="2.5" fill="#5F6376" />
      <rect x="15" y="15" width="10" height="1.9" rx="0.95" fill="#9F7B34" opacity="0.9" />
      <rect x="15" y="19.5" width="10" height="1.9" rx="0.95" fill="#9F7B34" opacity="0.82" />
      <rect x="15" y="24" width="7" height="1.9" rx="0.95" fill="#9F7B34" opacity="0.72" />
      <rect x="10" y="7" width="20" height="26" rx="3.2" fill="none" stroke="rgba(255,255,255,0.18)" />
    </svg>
  )
}

function SyncBadgeIcon({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="8" y="8" width="24" height="24" rx="5" fill="#58B8FF" />
      <path
        d="M24.4 15.2v-3.1h-3.1m-5.6.9a7 7 0 0 1 8.7.5l1.3 1.3m-9.9 10.2v3.1h3.1m5.6-.9a7 7 0 0 1-8.7-.5l-1.3-1.3"
        fill="none"
        stroke="#F5FBFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="8" y="8" width="24" height="24" rx="5" fill="none" stroke="rgba(255,255,255,0.18)" />
    </svg>
  )
}

function MultiBarIcon({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="9" y="7" width="22" height="26" rx="4" fill="#F4F7FF" opacity="0.9" />
      <rect x="11.5" y="10" width="5.2" height="20" rx="1.5" fill="#4CCB6B" />
      <rect x="17.6" y="10" width="5.2" height="20" rx="1.5" fill="#D6E3FF" />
      <rect x="23.7" y="10" width="5.2" height="20" rx="1.5" fill="#EF5CA0" />
      <rect x="9" y="7" width="22" height="26" rx="4" fill="none" stroke="rgba(255,255,255,0.18)" />
    </svg>
  )
}
