/**
 * 门户首页 mock 数据
 * 聚合各门户子服务的统计指标与模块介绍配置
 */

import { MOCK_NODES } from '../node';
import { buildBareMetalProducts } from './market';

// 厂商 logo 文件名映射（对应 assets/vendors/*.svg）
export interface LogoItem {
  name: string;
  logo: string;
}

// logo 墙数据（双排，复用 token-market 厂商）
export const LOGO_WALL_TOP_ROW: LogoItem[] = [
  { name: 'DeepSeek', logo: 'deepseek' },
  { name: '智谱AI', logo: 'zhipu' },
  { name: '阿里云', logo: 'aliyun' },
  { name: '科大讯飞', logo: 'iflytek' },
  { name: '字节跳动', logo: 'bytedance' },
];

export const LOGO_WALL_BOTTOM_ROW: LogoItem[] = [
  { name: '阶跃星辰', logo: 'stepfun' },
  { name: 'Google', logo: 'google' },
  { name: 'OpenAI', logo: 'openai' },
  { name: 'Anthropic', logo: 'anthropic' },
  { name: '月之暗面', logo: 'moonshot' },
];

// Hero 核心指标
export interface HeroStat {
  value: string;
  label: string;
}

export const HERO_STATS: HeroStat[] = [
  { value: '33', label: 'API 模型' },
  { value: '10', label: '厂商入驻' },
  { value: '65', label: '开源模型' },
  { value: '9', label: '算力产品' },
];

// Hero 轮播 slide（首屏视频背景，其余 slide 用各自图片背景）
export interface HeroSlide {
  key: string;
  /** 上方小标签 */
  eyebrow: string;
  /** 主标题 */
  title: string;
  /** 副标题 */
  subtitle: string;
  ctaPrimary: { label: string; route: string };
  ctaGhost: { label: string; route: string };
  /**
   * 该 slide 的背景图（public 资源路径）。
   * 不填（undefined）表示使用首屏共享视频背景。
   * 仅首屏（compute）留空用视频，其余各填一张主题图。
   */
  bgImage?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    key: 'compute',
    eyebrow: '弹性算力',
    title: '主流 GPU 弹性租用',
    subtitle: 'A100 · A800 · H100 多形态算力，按量秒级起租，裸金属整机独享',
    ctaPrimary: { label: '立即租用', route: '/portal/market?tab=container' },
    ctaGhost: { label: '查看价格', route: '/portal/market?tab=bare-metal' },
    // 首屏用视频背景，不填 bgImage
  },
  {
    key: 'model',
    eyebrow: '开源模型',
    title: '65+ 开源模型 · 125 数据集',
    subtitle: '覆盖文本、视觉、语音多模态，训练微调即取即用',
    ctaPrimary: { label: '浏览模型', route: '/portal/maas/model' },
    ctaGhost: { label: '数据集市场', route: '/portal/maas/dataset' },
    bgImage: 'hero-images/hero-model.jpg',
  },
  {
    key: 'api',
    eyebrow: '模型 API',
    title: '33 个主流大模型按 Token 调用',
    subtitle: '10 厂商主流模型接入，输入输出分别计费，统一 SDK',
    ctaPrimary: { label: '立即调用', route: '/portal/token-market' },
    ctaGhost: { label: '价格方案', route: '/portal/token-market' },
    bgImage: 'hero-images/hero-api.jpg',
  },
  {
    key: 'ai-dev',
    eyebrow: 'AI 开发',
    title: '训练 · 微调 · 推理 · 开发机全流程',
    subtitle: '一站式 AI 工程化，从数据到部署端到端贯通',
    ctaPrimary: { label: '开始开发', route: '/portal/ai-dev/training' },
    ctaGhost: { label: '查看文档', route: '/portal/docs' },
    bgImage: 'hero-images/hero-ai-dev.jpg',
  },
];

// 能力叙事 Tab（Hero 与算力精选之间的过渡层，3 tab 左右图文 + 卖点）
export interface CapabilityPoint {
  icon: string;
  title: string;
  desc: string;
}

export interface CapabilityTab {
  key: string;
  /** tab 标签名 */
  tab: string;
  /** 该 tab 大标题 */
  title: string;
  /** 段落描述 */
  desc: string;
  icon: string;
  points: CapabilityPoint[];
}

export const CAPABILITY_TABS: CapabilityTab[] = [
  {
    key: 'compute',
    tab: '弹性算力',
    title: '让算力随需而变',
    desc: '容器、裸金属、MIG 多形态算力统一调度，整机与弹性灵活分配，覆盖从单卡推理到千卡训练的全场景需求。',
    icon: 'lucide:cpu',
    points: [
      {
        icon: 'lucide:zap',
        title: '秒级弹性扩缩',
        desc: '按量计费，资源随业务峰谷自动伸缩',
      },
      {
        icon: 'lucide:server',
        title: '整机独享裸金属',
        desc: 'H100 整机独占，NVLink 全互联',
      },
      {
        icon: 'lucide:receipt',
        title: '按量透明计费',
        desc: '用量明细清晰可查，成本可控',
      },
    ],
  },
  {
    key: 'model',
    tab: '模型服务',
    title: '让模型即取即用',
    desc: '65 个开源模型与 125 个精选数据集，覆盖文本、视觉、语音多模态，支持一键微调与部署上线。',
    icon: 'lucide:brain',
    points: [
      {
        icon: 'lucide:layers',
        title: '多模态模型仓库',
        desc: 'DeepSeek、Llama、Qwen 等主流开源模型',
      },
      {
        icon: 'lucide:database',
        title: '精选数据集市场',
        desc: '指令微调、检测、语音多类型数据集',
      },
      {
        icon: 'lucide:sliders-horizontal',
        title: '一键微调部署',
        desc: 'LoRA / 全参微调，低成本适配业务',
      },
    ],
  },
  {
    key: 'api',
    tab: 'API 调用',
    title: '让 AI 调用更简单',
    desc: '33 个主流大模型按 Token 调用，10 家厂商接入，输入输出分别计费，统一 SDK 一行代码接入。',
    icon: 'lucide:coins',
    points: [
      {
        icon: 'lucide:building-2',
        title: '10 厂商主流模型',
        desc: 'DeepSeek、OpenAI、Anthropic 等齐聚',
      },
      {
        icon: 'lucide:scale',
        title: '输入输出分别计费',
        desc: '精细到 Token，价格透明无隐藏',
      },
      {
        icon: 'lucide:code',
        title: '统一 SDK 接入',
        desc: 'OpenAI 兼容协议，平滑迁移',
      },
    ],
  },
];

// 算力适用场景卡（算力区内，浅蓝底，3 张）
export interface ComputeScenario {
  icon: string;
  title: string;
  desc: string;
  /** 适用规格标签 */
  tags: string[];
}

export const COMPUTE_SCENARIOS: ComputeScenario[] = [
  {
    icon: 'lucide:graduation-cap',
    title: '大模型训练',
    desc: '千卡分布式训练，NVLink 全互联，支持断点续训与混合精度，适配千亿参数模型预训练。',
    tags: ['A100×4', 'H100', 'NVLink'],
  },
  {
    icon: 'lucide:zap',
    title: '推理服务',
    desc: '低延迟高并发推理，单卡弹性起租，自动扩缩容，适配在线对话与批量推理场景。',
    tags: ['A100 单卡', 'A800', '按量'],
  },
  {
    icon: 'lucide:server',
    title: '裸金属独享',
    desc: '整机独占高性能计算，无虚拟化损耗，适合对算力稳定性与隔离性要求极高的核心业务。',
    tags: ['H100 整机', '包月'],
  },
];

// MaaS 精选模型卡（数据源自 maas-model.ts，挑 4 个有代表性的）
export interface FeaturedModelCard {
  id: string;
  name: string;
  organization: string;
  parameters: string;
  category: string;
  /** 模型简介（卡片展示，单行截断） */
  description: string;
  downloads: number;
  /** 点赞数 */
  likes: number;
  license: string;
  route: string;
}

export const FEATURED_MODEL_CARDS: FeaturedModelCard[] = [
  {
    id: 'model-deepseek-v3',
    name: 'DeepSeek-V3',
    organization: '深度求索',
    parameters: '671B',
    category: '自然语言处理',
    description:
      'DeepSeek-V3 是深度求索开发的超大规模MoE语言模型，总参数量达671B，激活参数37B。在代码生成、数学推理、多轮对话等任务上表现卓越。',
    downloads: 89_000,
    likes: 2341,
    license: 'mit',
    route: '/portal/maas/model',
  },
  {
    id: 'model-llama3-8b',
    name: 'Meta-Llama-3-8B',
    organization: 'Meta',
    parameters: '8B',
    category: 'llama',
    description:
      'Meta Llama 3 是Meta开发的最先进的开源语言模型。8B参数版本在同等规模模型中表现最优，支持多种自然语言处理任务。',
    downloads: 156_000,
    likes: 4521,
    license: 'llama3',
    route: '/portal/maas/model',
  },
  {
    id: 'model-qwen25-vl-7b',
    name: 'Qwen2.5-VL-7B-Instruct',
    organization: '阿里云',
    parameters: '7B',
    category: '多模态',
    description:
      'Qwen2.5-VL-7B-Instruct 是阿里云开发的多模态视觉-语言指令模型，拥有70亿参数。该模型在视觉理解与语言生成方面表现优异。',
    downloads: 9800,
    likes: 256,
    license: 'apache-2.0',
    route: '/portal/maas/model',
  },
  {
    id: 'model-whisper-large',
    name: 'Whisper-Large-V3',
    organization: 'OpenAI',
    parameters: '1.5B',
    category: '语音处理',
    description:
      'Whisper Large V3 是OpenAI开发的自动语音识别模型，支持多语言转录和翻译。在噪声环境下依然保持高精度识别能力。',
    downloads: 62_000,
    likes: 1567,
    license: 'mit',
    route: '/portal/maas/model',
  },
];

// Token 精选模型卡（数据源自 token-market.ts，挑 4 个价格梯度有代表性的）
export interface FeaturedTokenCard {
  id: string;
  displayName: string;
  vendorName: string;
  vendorLogo: string;
  category: string;
  categoryLabel: string;
  /** 模型简介（卡片展示，单行截断） */
  description: string;
  inputPrice: number;
  outputPrice: number;
  contextLength: number;
  /** 最大输出 Token 数 */
  maxOutputTokens: number;
  route: string;
}

export const FEATURED_TOKEN_CARDS: FeaturedTokenCard[] = [
  {
    id: 'deepseek-chat',
    displayName: 'DeepSeek-V3',
    vendorName: 'DeepSeek',
    vendorLogo: 'D',
    category: 'text-generation',
    categoryLabel: '文本生成',
    description:
      'DeepSeek 自研 MoE 大模型，671B 参数量，37B 激活。出色的中英文理解、代码生成与数学推理能力，性价比极高。',
    inputPrice: 1,
    outputPrice: 2,
    contextLength: 65_536,
    maxOutputTokens: 8192,
    route: '/portal/token-market',
  },
  {
    id: 'deepseek-reasoner',
    displayName: 'DeepSeek-R1',
    vendorName: 'DeepSeek',
    vendorLogo: 'D',
    category: 'reasoning',
    categoryLabel: '深度推理',
    description:
      'DeepSeek 推理模型，具备深度思考能力。在数学、代码、科学推理等复杂任务上表现卓越，适合需要逐步推理的场景。',
    inputPrice: 4,
    outputPrice: 16,
    contextLength: 65_536,
    maxOutputTokens: 32_768,
    route: '/portal/token-market',
  },
  {
    id: 'claude-35-sonnet',
    displayName: 'Claude 3.5 Sonnet',
    vendorName: 'Anthropic',
    vendorLogo: 'C',
    category: 'reasoning',
    categoryLabel: '深度推理',
    description:
      'Claude 3.5 增强版，在代码生成、视觉理解、推理能力上大幅提升，速度与 Opus 相当。',
    inputPrice: 21,
    outputPrice: 105,
    contextLength: 200_000,
    maxOutputTokens: 8192,
    route: '/portal/token-market',
  },
  {
    id: 'gpt-4o-mini',
    displayName: 'GPT-4o mini',
    vendorName: 'OpenAI',
    vendorLogo: 'O',
    category: 'vision',
    categoryLabel: '视觉理解',
    description:
      'GPT-4o 轻量版，速度快、成本低，支持多模态，适合高并发对话与基础文本处理场景。',
    inputPrice: 1.05,
    outputPrice: 4.2,
    contextLength: 128_000,
    maxOutputTokens: 16_384,
    route: '/portal/token-market',
  },
];

// AI 开发特性卡（对应 4 个子页面，定性介绍）
export interface DevFeature {
  key: string;
  title: string;
  icon: string;
  description: string;
  route: string;
}

export const AI_DEV_FEATURES: DevFeature[] = [
  {
    key: 'training',
    title: '训练任务',
    icon: 'lucide:graduation-cap',
    description:
      '大规模分布式训练，弹性调度 GPU 集群，支持断点续训与混合精度。',
    route: '/portal/ai-dev/training',
  },
  {
    key: 'fine-tuning',
    title: '模型微调',
    icon: 'lucide:sliders-horizontal',
    description: 'LoRA / 全参微调，低成本适配业务场景，私有数据安全隔离。',
    route: '/portal/ai-dev/fine-tuning',
  },
  {
    key: 'inference',
    title: '推理任务',
    icon: 'lucide:zap',
    description: '一键部署模型服务，自动扩缩容，低延迟高并发推理。',
    route: '/portal/ai-dev/inference',
  },
  {
    key: 'dev-machine',
    title: '开发机',
    icon: 'lucide:terminal',
    description: '预置 CUDA / PyTorch 环境的云端开发机，秒级启动即开即用。',
    route: '/portal/ai-dev/dev-machine',
  },
];

// 文档特性卡（定性介绍）
export const DOC_FEATURES: DevFeature[] = [
  {
    key: 'quickstart',
    title: '快速入门',
    icon: 'lucide:rocket',
    description: '从零开始接入算力与模型服务，5 分钟完成首次调用。',
    route: '/portal/docs',
  },
  {
    key: 'api-reference',
    title: 'API 参考',
    icon: 'lucide:code',
    description: '完整的 REST API 与 SDK 文档，覆盖算力、模型、Token 全接口。',
    route: '/portal/docs',
  },
  {
    key: 'best-practices',
    title: '最佳实践',
    icon: 'lucide:lightbulb',
    description: '生产环境部署、成本优化、性能调优等实战经验分享。',
    route: '/portal/docs',
  },
];

// 平台优势
export interface Advantage {
  icon: string;
  title: string;
  description: string;
}

export const ADVANTAGES: Advantage[] = [
  {
    icon: 'lucide:cpu',
    title: '异构算力调度',
    description: 'GPU、MIG、vGPU 多形态算力统一调度，整机与弹性灵活分配。',
  },
  {
    icon: 'lucide:receipt',
    title: '透明按量计费',
    description: '输入输出分别计费，用量明细清晰可查，成本可控无隐藏。',
  },
  {
    icon: 'lucide:layers',
    title: '全栈 AI 开发',
    description: '从数据准备到模型训练、微调、推理部署，全流程一站式覆盖。',
  },
];

// 算力精选卡片（首页展示真实算力产品，数据复用算力市场容器产品）
export interface FeaturedComputeCard {
  /** 产品规格标识 */
  id: string;
  /** 卡片展示的产品名（含卡数） */
  title: string;
  /** GPU 型号简写，用于角标 */
  gpuBadge: string;
  /** 按量计费单价（元/小时） */
  hourlyPrice: number;
  /** 包月价（元/月） */
  monthlyPrice: number;
  /** 计费方式标签 */
  billingLabel: string;
  /** 可用区域 */
  zone: string;
  /** 可租用套数 */
  availableCount: number;
  /** 关键规格（显存 / CPU / 内存） */
  specs: { label: string; value: string }[];
  /** 驱动版本 */
  driverVersion: string;
  /** 跳转路由 */
  route: string;
}

export const FEATURED_COMPUTE_CARDS: FeaturedComputeCard[] = [
  {
    id: 'zsy-a100-nj',
    title: 'NVIDIA A100 · 单卡',
    gpuBadge: 'A100',
    hourlyPrice: 6,
    monthlyPrice: 2880,
    billingLabel: '按量计费',
    zone: '南京A100',
    availableCount: 7,
    specs: [
      { label: '显存', value: '80GB' },
      { label: 'CPU', value: '15核' },
      { label: '内存', value: '248GB' },
    ],
    driverVersion: '550.144.03+',
    route: '/portal/market?tab=container',
  },
  {
    id: 'zsy-a800-bj',
    title: 'NVIDIA A800 · 单卡',
    gpuBadge: 'A800',
    hourlyPrice: 4.98,
    monthlyPrice: 2390,
    billingLabel: '按量计费',
    zone: '北京A800',
    availableCount: 7,
    specs: [
      { label: '显存', value: '80GB' },
      { label: 'CPU', value: '15核' },
      { label: '内存', value: '248GB' },
    ],
    driverVersion: '570.211.01+',
    route: '/portal/market?tab=container',
  },
  {
    id: 'zsy-a100-nj-4card',
    title: 'NVIDIA A100 · 4 卡',
    gpuBadge: 'A100×4',
    hourlyPrice: 24,
    monthlyPrice: 11_520,
    billingLabel: '按量计费',
    zone: '南京A100',
    availableCount: 3,
    specs: [
      { label: '显存', value: '80GB×4' },
      { label: 'CPU', value: '60核' },
      { label: '内存', value: '992GB' },
    ],
    driverVersion: '550.144.03+',
    route: '/portal/market?tab=container',
  },
];

// 算力精选 - 裸金属卡片（数据复用 market.ts buildBareMetalProducts，动态生成）
export interface FeaturedBareMetalCard {
  /** 产品 id */
  id: string;
  /** 卡片展示的产品名 */
  title: string;
  /** GPU 型号简写，用于角标 */
  gpuBadge: string;
  /** 包月价（元/月） */
  monthlyPrice: number;
  /** 包年价（元/年） */
  yearlyPrice: number;
  /** 计费方式标签 */
  billingLabel: string;
  /** 可用区域 */
  zone: string;
  /** 可租至日期 */
  rentableUntil: string;
  /** 是否可租 */
  available: boolean;
  /** 关键规格（GPU / CPU / 内存） */
  specs: { label: string; value: string }[];
  /** 跳转路由 */
  route: string;
}

/**
 * 首页裸金属精选：从真实裸金属产品里按 GPU 型号去重，挑 3 张代表卡。
 * 优先选可租产品，覆盖高/中/入门价位（H100 / A100 / L40S），
 * 与算力市场页数据同源，避免硬编码导致与市场页不一致。
 */
function buildFeaturedBareMetalCards(): FeaturedBareMetalCard[] {
  const products = buildBareMetalProducts(undefined, MOCK_NODES);
  const seenModels = new Set<string>();
  const cards: FeaturedBareMetalCard[] = [];

  for (const p of products) {
    // 提取主体型号作 badge（如 NVIDIA H100 → H100）
    const badge = p.gpuModel.replace(/^NVIDIA /, '').replace(/[- ].*$/, '');
    if (seenModels.has(badge)) continue;
    seenModels.add(badge);
    cards.push({
      id: p.id,
      title: `${badge} 裸金属服务器`,
      gpuBadge: badge,
      monthlyPrice: p.monthlyPrice,
      yearlyPrice: p.yearlyPrice,
      billingLabel: '包月计费',
      zone: p.cluster,
      rentableUntil: p.rentableUntil,
      available: p.available,
      specs: [
        { label: 'GPU', value: p.gpuDetail },
        { label: 'CPU', value: p.cpuDetail },
        { label: '内存', value: p.memoryDetail },
      ],
      route: '/portal/market?tab=bare-metal',
    });
    if (cards.length >= 3) break;
  }

  return cards;
}

export const FEATURED_BARE_METAL_CARDS: FeaturedBareMetalCard[] =
  buildFeaturedBareMetalCards();

// MaaS 精选数据集卡（数据源自 maas-dataset.ts，挑 4 个覆盖文本/图像/音频的代表）
export interface FeaturedDatasetCard {
  /** 数据集 id */
  id: string;
  /** 数据集名称 */
  name: string;
  /** 组织 */
  organization: string;
  /** 细分分类（文本生成/通用检测/智能对话/语音识别） */
  category: string;
  /** 数据集简介（卡片展示，单行截断） */
  description: string;
  /** 下载量 */
  downloads: number;
  /** 数据大小 */
  size: string;
  /** 数据格式 */
  format: string;
  /** 开源许可证 */
  license: string;
  /** 跳转路由 */
  route: string;
}

export const FEATURED_DATASET_CARDS: FeaturedDatasetCard[] = [
  {
    id: 'ds-alpaca-zh',
    name: 'silk-road/alpaca-zh',
    organization: 'Silk Road',
    category: '文本生成',
    description:
      '中文Alpaca指令数据集，包含5万条高质量的中文指令-回复对，涵盖问答、创作、编程、数学推理等多种任务类型，适用于中文大语言模型的指令微调训练。',
    downloads: 45_200,
    size: '128MB',
    format: 'JSON',
    license: 'apache-2.0',
    route: '/portal/maas/dataset',
  },
  {
    id: 'ds-coco-2017',
    name: 'HuggingFace/coco-2017',
    organization: 'HuggingFace',
    category: '通用检测',
    description:
      'COCO 2017数据集是计算机视觉领域最广泛使用的基准数据集之一，包含超过11.8万张训练图像和5000张验证图像，标注涵盖目标检测、关键点检测、图像分割和图像描述等多种任务。',
    downloads: 89_300,
    size: '25.2GB',
    format: 'JSON + Images',
    license: 'cc-by-4.0',
    route: '/portal/maas/dataset',
  },
  {
    id: 'ds-belle-2m-cn',
    name: 'BELLE/train_2M_CN',
    organization: 'BELLE',
    category: '智能对话',
    description:
      'BELLE中文指令微调数据集，包含200万条中文指令-回复对，覆盖多轮对话、知识问答、创意写作等多种场景，适用于中文大语言模型的指令微调。',
    downloads: 32_100,
    size: '3.8GB',
    format: 'JSONL',
    license: 'apache-2.0',
    route: '/portal/maas/dataset',
  },
  {
    id: 'ds-librispeech',
    name: 'openslr/librispeech-clean',
    organization: 'OpenSLR',
    category: '语音识别',
    description:
      'LibriSpeech是英语语音识别领域最常用的开源数据集，包含约1000小时的英语朗读语音，来源于LibriVox的有声读物项目，已按干净/嘈杂分组并按说话人划分。',
    downloads: 56_700,
    size: '58GB',
    format: 'FLAC + TXT',
    license: 'cc-by-4.0',
    route: '/portal/maas/dataset',
  },
];
