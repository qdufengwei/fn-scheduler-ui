// MaaS - 数据集分类（参考魔搭 ModelScope）
export interface DatasetCategory {
  key: string;
  label: string;
  count: number;
  children: string[];
}

// MaaS - 数据集文件
export interface DatasetFile {
  name: string;
  size: string;
  updateDate: string;
  type: 'config' | 'data' | 'other' | 'readme';
  commitMessage?: string;
}

// MaaS - 数据预览列定义
export interface DatasetPreviewColumn {
  key: string;
  name: string;
  type: string;
}

// MaaS - 数据集评论
export interface DatasetComment {
  id: string;
  user: string;
  content: string;
  date: string;
  likes: number;
}

// MaaS - 相关模型
export interface RelatedModel {
  name: string;
  date: string;
  downloads: string;
  comments: number;
}

// MaaS - 相关论文
export interface RelatedPaper {
  title: string;
  arxivId: string;
  date: string;
  downloads: string;
}

// MaaS - 数据集产品
export interface DatasetProduct {
  id: string;
  name: string;
  organization: string;
  category: string;
  subCategory: string;
  description: string;
  updateDate: string;
  downloads: number;
  likes: number;
  size: string;
  format: string;
  language: string[];
  license: string;
  fileCount: number;
  // 详情页扩展字段
  fullPath: string;
  tags: string[];
  introContent: string;
  datasetFiles: DatasetFile[];
  previewColumns: DatasetPreviewColumn[];
  previewData: Record<string, any>[];
  comments: DatasetComment[];
  subSets: string[];
  splits: string[];
  relatedModels: RelatedModel[];
  relatedPapers: RelatedPaper[];
}

export const DATASET_CATEGORIES: DatasetCategory[] = [
  {
    key: 'text',
    label: '文本',
    count: 13,
    children: [
      '文本分类',
      '关系抽取',
      '零样本学习',
      '机器翻译',
      '词分类',
      '智能对话',
      '文本生成',
      '表格问答',
      '句子相似度',
      '多语言',
      '完形填空',
      '摘要总结',
      '问答',
    ],
  },
  {
    key: 'image',
    label: '图像',
    count: 14,
    children: [
      '文字识别',
      '姿态估计',
      '图像分类',
      '图像打标',
      '通用检测',
      '图像分割',
      '图像编辑',
      '图像生成',
      '图像抠图',
      '虚拟试衣',
      '行人重识别',
      '人脸2D关键点',
      '人体2D关键点',
      '人像卡通化',
    ],
  },
  {
    key: 'audio',
    label: '音频',
    count: 9,
    children: [
      '语音识别',
      '语音合成',
      '语音信号处理',
      '音频分类',
      '音频生成',
      '语音端点检测',
      '语音唤醒',
      '语音降噪',
      '情绪识别',
    ],
  },
  {
    key: 'video',
    label: '视频',
    count: 9,
    children: [
      '目标追踪',
      '动作识别',
      '自动驾驶',
      '行为理解',
      '视频生成',
      '视频编辑',
      '视频分割',
      '视频超分辨率',
      '3D人体关键点',
    ],
  },
  {
    key: 'multimodal',
    label: '多模态',
    count: 7,
    children: [
      '图像描述',
      '视觉定位',
      '文本生成图片',
      '版面分析',
      '视觉信息抽取',
      '特征抽取',
      '具身智能',
    ],
  },
  {
    key: 'science',
    label: '科学计算',
    count: 2,
    children: ['生物医学', '蛋白质结构生成'],
  },
];

export const DATASET_PRODUCTS: DatasetProduct[] = [
  {
    id: 'ds-alpaca-zh',
    name: 'silk-road/alpaca-zh',
    organization: 'Silk Road',
    category: '文本',
    subCategory: '文本生成',
    description:
      '中文Alpaca指令数据集，包含5万条高质量的中文指令-回复对，涵盖问答、创作、编程、数学推理等多种任务类型，适用于中文大语言模型的指令微调训练。',
    updateDate: '2026-06-15',
    downloads: 45_200,
    likes: 1234,
    size: '128MB',
    format: 'JSON',
    language: ['中文'],
    license: 'apache-2.0',
    fileCount: 1,
    tags: ['nlp', 'instruction-tuning', 'chinese', 'text-generation', 'llm'],
    introContent:
      '<h2>摘要</h2><p>中文Alpaca指令数据集是一个高质量的中文指令微调数据集，旨在提升中文大语言模型的指令遵循能力。</p><h2>数据集统计</h2><p>包含50000条指令-回复对，涵盖问答、创作、编程、数学推理等多种任务类型。</p><h2>数据示例</h2><p>每条数据包含instruction、input和output三个字段，instruction为任务指令，input为可选的上下文输入，output为期望的模型输出。</p><h2>引用</h2><pre><code>@article{alpacazh2026,\n  title={Alpaca-zh: Chinese Instruction Dataset},\n  author={Silk Road},\n  year={2026}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'alpaca_zh_train.jsonl',
        size: '98 MB',
        updateDate: '2026-06-15',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'alpaca_zh_val.jsonl',
        size: '12 MB',
        updateDate: '2026-06-15',
        type: 'data',
        commitMessage: 'Upload validation data',
      },
      {
        name: 'alpaca_zh_test.jsonl',
        size: '16 MB',
        updateDate: '2026-06-15',
        type: 'data',
        commitMessage: 'Upload test data',
      },
      {
        name: 'config.yaml',
        size: '1.2 KB',
        updateDate: '2026-06-15',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
      {
        name: 'README.md',
        size: '4.5 KB',
        updateDate: '2026-06-15',
        type: 'readme',
        commitMessage: 'Update README',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'instruction', name: '指令', type: 'text' },
      { key: 'output', name: '回复', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        instruction:
          '请将以下英文翻译为中文：The quick brown fox jumps over the lazy dog.',
        output: '那只敏捷的棕色狐狸跳过了那只懒狗。',
      },
      {
        id: 2,
        instruction: '写一首关于春天的五言绝句。',
        output: '春风拂柳绿，细雨润花红。燕舞晴空里，人游画境中。',
      },
      {
        id: 3,
        instruction: '计算 (3 + 5) × 2 的结果。',
        output: '(3 + 5) × 2 = 8 × 2 = 16',
      },
      {
        id: 4,
        instruction: '请解释什么是机器学习。',
        output:
          '机器学习是人工智能的一个分支，通过算法让计算机从数据中学习规律和模式，从而对未知数据进行预测或决策，而无需显式编程。',
      },
      {
        id: 5,
        instruction: '用Python写一个快速排序函数。',
        output: String.raw`def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr)//2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)`,
      },
    ],
    comments: [
      {
        id: 'c1',
        user: '研究者A',
        content: '数据集质量很好，指令覆盖面广，适合中文大模型微调',
        date: '2026-07-01',
        likes: 12,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '能否增加更多编程和数学推理类的指令数据？',
        date: '2026-07-10',
        likes: 5,
      },
      {
        id: 'c3',
        user: '算法工程师C',
        content: '用这个数据集微调了7B模型，效果提升明显',
        date: '2026-07-15',
        likes: 8,
      },
    ],
    fullPath: 'silk-road/alpaca-zh',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'Qwen2.5-7B-Instruct',
        date: '2026.06.24',
        downloads: '3.3k',
        comments: 32,
      },
      {
        name: 'ChatGLM4-9B',
        date: '2026.05.18',
        downloads: '2.1k',
        comments: 18,
      },
    ],
    relatedPapers: [
      {
        title: 'Alpaca: A Strong, Replicable Instruction-Following Model',
        arxivId: '2303.03858',
        date: '2026.03.22',
        downloads: '8.5k',
      },
    ],
  },
  {
    id: 'ds-coco-2017',
    name: 'HuggingFace/coco-2017',
    organization: 'HuggingFace',
    category: '图像',
    subCategory: '通用检测',
    description:
      'COCO 2017数据集是计算机视觉领域最广泛使用的基准数据集之一，包含超过11.8万张训练图像和5000张验证图像，标注涵盖目标检测、关键点检测、图像分割和图像描述等多种任务。',
    updateDate: '2026-04-20',
    downloads: 89_300,
    likes: 3456,
    size: '25.2GB',
    format: 'JSON + Images',
    language: ['英语'],
    license: 'cc-by-4.0',
    fileCount: 6,
    tags: [
      'computer-vision',
      'object-detection',
      'image-segmentation',
      'keypoint-detection',
      'image-captioning',
    ],
    introContent:
      '<h2>摘要</h2><p>COCO 2017是计算机视觉领域最广泛使用的基准数据集，支持目标检测、关键点检测、图像分割和图像描述等多种任务。</p><h2>数据集统计</h2><p>包含118287张训练图像和5000张验证图像，标注涵盖80个目标类别。</p><h2>数据示例</h2><p>每条标注包含image_id、category_id、bbox（边界框）、segmentation（分割掩码）等字段。</p><h2>引用</h2><pre><code>@article{lin2014coco,\n  title={Microsoft COCO: Common Objects in Context},\n  author={Tsung-Yi Lin et al.},\n  year={2014}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'train2017.zip',
        size: '18.5 GB',
        updateDate: '2026-04-20',
        type: 'data',
        commitMessage: 'Upload training images',
      },
      {
        name: 'val2017.zip',
        size: '6.2 GB',
        updateDate: '2026-04-20',
        type: 'data',
        commitMessage: 'Upload validation images',
      },
      {
        name: 'annotations_trainval2017.zip',
        size: '241 MB',
        updateDate: '2026-04-20',
        type: 'data',
        commitMessage: 'Upload dataset annotations',
      },
      {
        name: 'image_info_test2017.zip',
        size: '1.1 MB',
        updateDate: '2026-04-20',
        type: 'data',
        commitMessage: 'Upload test image info',
      },
      {
        name: 'README.md',
        size: '3.8 KB',
        updateDate: '2026-04-20',
        type: 'readme',
        commitMessage: 'Update README',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'image', name: '图片', type: 'image' },
      { key: 'category', name: '类别', type: 'text' },
    ],
    previewData: [
      { id: 1, image: 'COCO_train2017_000000001.jpg', category: 'person' },
      { id: 2, image: 'COCO_train2017_000000002.jpg', category: 'car' },
      { id: 3, image: 'COCO_train2017_000000003.jpg', category: 'dog' },
      { id: 4, image: 'COCO_train2017_000000004.jpg', category: 'bicycle' },
      { id: 5, image: 'COCO_train2017_000000005.jpg', category: 'chair' },
    ],
    comments: [
      {
        id: 'c1',
        user: '视觉研究员A',
        content: 'COCO数据集标注质量高，是目标检测研究的必备数据集',
        date: '2026-05-01',
        likes: 23,
      },
      {
        id: 'c2',
        user: '算法工程师B',
        content: '下载速度较慢，建议提供国内镜像源',
        date: '2026-05-15',
        likes: 15,
      },
    ],
    fullPath: 'HuggingFace/coco-2017',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      { name: 'YOLOv8', date: '2026.01.10', downloads: '12.5k', comments: 89 },
      {
        name: 'DETR-resnet50',
        date: '2026.03.05',
        downloads: '4.8k',
        comments: 34,
      },
    ],
    relatedPapers: [
      {
        title: 'Microsoft COCO: Common Objects in Context',
        arxivId: '1405.0312',
        date: '2026.05.20',
        downloads: '28.3k',
      },
    ],
  },
  {
    id: 'ds-belle-2m-cn',
    name: 'BELLE/train_2M_CN',
    organization: 'BELLE',
    category: '文本',
    subCategory: '智能对话',
    description:
      'BELLE中文指令微调数据集，包含200万条中文指令-回复对，覆盖多轮对话、知识问答、创意写作等多种场景，适用于中文大语言模型的指令微调。',
    updateDate: '2026-05-10',
    downloads: 32_100,
    likes: 876,
    size: '3.8GB',
    format: 'JSONL',
    language: ['中文'],
    license: 'apache-2.0',
    fileCount: 4,
    tags: ['nlp', 'instruction-tuning', 'chinese', 'dialogue', 'multi-turn'],
    introContent:
      "<h2>摘要</h2><p>BELLE中文指令微调数据集是一个大规模中文指令数据集，覆盖多轮对话、知识问答、创意写作等多种场景。</p><h2>数据集统计</h2><p>包含2000000条中文指令-回复对，涵盖20+任务类型。</p><h2>数据示例</h2><p>每条数据包含instruction和response两个字段，instruction为用户输入，response为模型期望输出。</p><h2>引用</h2><pre><code>@article{belle2023,\n  title={BELLE: Be Everyone's Large Language model Engine},\n  author={BELLE Group},\n  year={2023}\n}</code></pre>",
    datasetFiles: [
      {
        name: 'belle_train_part1.jsonl',
        size: '1.2 GB',
        updateDate: '2026-05-10',
        type: 'data',
        commitMessage: 'Upload training data part 1',
      },
      {
        name: 'belle_train_part2.jsonl',
        size: '1.1 GB',
        updateDate: '2026-05-10',
        type: 'data',
        commitMessage: 'Upload training data part 2',
      },
      {
        name: 'belle_train_part3.jsonl',
        size: '1.3 GB',
        updateDate: '2026-05-10',
        type: 'data',
        commitMessage: 'Upload training data part 3',
      },
      {
        name: 'belle_val.jsonl',
        size: '180 MB',
        updateDate: '2026-05-10',
        type: 'data',
        commitMessage: 'Upload validation data',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'instruction', name: '指令', type: 'text' },
      { key: 'response', name: '回复', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        instruction: '请介绍一下量子计算的基本原理。',
        response:
          '量子计算利用量子力学的叠加态和纠缠态进行信息处理，量子比特可以同时处于0和1的叠加态，从而实现并行计算。',
      },
      {
        id: 2,
        instruction: '帮我写一封商务邮件，邀请客户参加产品发布会。',
        response:
          '尊敬的王总：诚邀您出席我司2026年度新品发布会，时间定于8月15日下午2点，地点为国际会展中心A厅。期待您的莅临！',
      },
      {
        id: 3,
        instruction: '解释深度学习中Batch Normalization的作用。',
        response:
          'Batch Normalization通过对每一层的输入进行标准化处理，加速网络训练收敛，缓解梯度消失/爆炸问题，并具有一定的正则化效果。',
      },
      {
        id: 4,
        instruction: '将"人工智能正在改变世界"翻译成日语。',
        response: '人工知能は世界を変えています。',
      },
      {
        id: 5,
        instruction: '列举5种常见的排序算法及其时间复杂度。',
        response:
          '1.冒泡排序O(n²) 2.快速排序O(nlogn) 3.归并排序O(nlogn) 4.插入排序O(n²) 5.堆排序O(nlogn)',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'NLP研究员A',
        content: '数据量很大，多轮对话数据质量不错',
        date: '2026-06-01',
        likes: 18,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '部分回复存在重复模板化问题，建议增加多样性',
        date: '2026-06-12',
        likes: 7,
      },
    ],
    fullPath: 'BELLE/train_2M_CN',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'BELLE-7B-2M',
        date: '2026.05.20',
        downloads: '1.8k',
        comments: 15,
      },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-librispeech',
    name: 'openslr/librispeech-clean',
    organization: 'OpenSLR',
    category: '音频',
    subCategory: '语音识别',
    description:
      'LibriSpeech是英语语音识别领域最常用的开源数据集，包含约1000小时的英语朗读语音，来源于LibriVox的有声读物项目，已按干净/嘈杂分组并按说话人划分。',
    updateDate: '2026-03-05',
    downloads: 56_700,
    likes: 2134,
    size: '58GB',
    format: 'FLAC + TXT',
    language: ['英语'],
    license: 'cc-by-4.0',
    fileCount: 3,
    tags: ['speech-recognition', 'english', 'asr', 'audio', 'librivox'],
    introContent:
      '<h2>摘要</h2><p>LibriSpeech是英语语音识别领域最常用的开源数据集，来源于LibriVox的有声读物项目，已按干净/嘈杂分组。</p><h2>数据集统计</h2><p>包含约1000小时英语朗读语音，覆盖约1000位说话人。</p><h2>数据示例</h2><p>每条数据包含音频文件（FLAC格式）和对应的文本转录。</p><h2>引用</h2><pre><code>@article{panayotov2015librispeech,\n  title={LibriSpeech: an ASR corpus based on public domain audio books},\n  author={Vassil Panayotov et al.},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'train-clean-100.tar.gz',
        size: '6.3 GB',
        updateDate: '2026-03-05',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'train-clean-360.tar.gz',
        size: '22.6 GB',
        updateDate: '2026-03-05',
        type: 'data',
        commitMessage: 'Upload extended training data',
      },
      {
        name: 'dev-clean.tar.gz',
        size: '312 MB',
        updateDate: '2026-03-05',
        type: 'data',
        commitMessage: 'Upload dev set',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'audio', name: '音频', type: 'audio' },
      { key: 'transcript', name: '转录文本', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        audio: '141-121880-0000.flac',
        transcript: 'Chapter one the first chapter of the book',
      },
      {
        id: 2,
        audio: '141-121880-0001.flac',
        transcript: 'He looked at the clock on the wall',
      },
      {
        id: 3,
        audio: '141-121880-0002.flac',
        transcript: 'The weather was fine and the sun was shining',
      },
      {
        id: 4,
        audio: '141-121880-0003.flac',
        transcript: 'She walked slowly through the garden',
      },
      {
        id: 5,
        audio: '141-121880-0004.flac',
        transcript: 'They decided to go for a long walk',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: '语音研究员A',
        content: 'LibriSpeech是ASR领域的黄金标准，数据质量极高',
        date: '2026-04-01',
        likes: 20,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '数据集偏朗读风格，真实场景下需要额外数据补充',
        date: '2026-04-10',
        likes: 9,
      },
      {
        id: 'c3',
        user: '学生C',
        content: '能否提供更小规模的子集用于快速实验？',
        date: '2026-04-20',
        likes: 3,
      },
    ],
    fullPath: 'openslr/librispeech-clean',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'Whisper-large-v3',
        date: '2026.02.15',
        downloads: '8.9k',
        comments: 56,
      },
      {
        name: 'Wav2Vec2-base',
        date: '2026.04.10',
        downloads: '3.2k',
        comments: 22,
      },
    ],
    relatedPapers: [
      {
        title: 'LibriSpeech: an ASR corpus based on public domain audio books',
        arxivId: '1502.01912',
        date: '2026.03.15',
        downloads: '11.7k',
      },
    ],
  },
  {
    id: 'ds-mnli',
    name: 'nyu-mll/mnli',
    organization: 'NYU ML Lab',
    category: '文本',
    subCategory: '句子相似度',
    description:
      'Multi-Genre Natural Language Inference (MNLI) 数据集，包含43万条文本蕴含标注，覆盖多种文本体裁，是自然语言推理和句子相似度任务的标杆数据集。',
    updateDate: '2026-02-18',
    downloads: 28_900,
    likes: 987,
    size: '320MB',
    format: 'JSON',
    language: ['英语'],
    license: 'cc-by-sa-4.0',
    fileCount: 3,
    tags: ['nlp', 'nli', 'sentence-similarity', 'english', 'inference'],
    introContent:
      '<h2>摘要</h2><p>MNLI是自然语言推理和句子相似度任务的标杆数据集，覆盖多种文本体裁，要求模型判断两个句子间的蕴含关系。</p><h2>数据集统计</h2><p>包含430000条文本蕴含标注，覆盖5种文本体裁，3种关系标签（蕴含、矛盾、中立）。</p><h2>数据示例</h2><p>每条数据包含premise（前提句）、hypothesis（假设句）和label（关系标签）三个字段。</p><h2>引用</h2><pre><code>@article{williams2018mnli,\n  title={A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference},\n  author={Adina Williams et al.},\n  year={2018}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'train.jsonl',
        size: '215 MB',
        updateDate: '2026-02-18',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'dev_matched.jsonl',
        size: '9.8 MB',
        updateDate: '2026-02-18',
        type: 'data',
        commitMessage: 'Upload matched dev set',
      },
      {
        name: 'dev_mismatched.jsonl',
        size: '10.2 MB',
        updateDate: '2026-02-18',
        type: 'data',
        commitMessage: 'Upload mismatched dev set',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'premise', name: '前提句', type: 'text' },
      { key: 'hypothesis', name: '假设句', type: 'text' },
      { key: 'label', name: '标签', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        premise: 'A man is playing a guitar on stage.',
        hypothesis: 'A man is performing music.',
        label: 'entailment',
      },
      {
        id: 2,
        premise: 'The cat sat on the mat.',
        hypothesis: 'The cat is running outside.',
        label: 'contradiction',
      },
      {
        id: 3,
        premise: 'The company reported strong earnings.',
        hypothesis: 'The stock price went up.',
        label: 'neutral',
      },
      {
        id: 4,
        premise: 'A woman is cooking dinner.',
        hypothesis: 'Someone is preparing food.',
        label: 'entailment',
      },
      {
        id: 5,
        premise: 'The children are playing in the park.',
        hypothesis: 'It is raining outside.',
        label: 'neutral',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'NLP研究者A',
        content: 'MNLI是NLI领域最权威的基准，多体裁覆盖很有价值',
        date: '2026-03-01',
        likes: 14,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '标注一致性有待提高，部分样本存在歧义',
        date: '2026-03-15',
        likes: 6,
      },
    ],
    fullPath: 'nyu-mll/mnli',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'DeBERTa-v3-base',
        date: '2026.01.20',
        downloads: '5.6k',
        comments: 41,
      },
    ],
    relatedPapers: [
      {
        title:
          'A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference',
        arxivId: '1704.05426',
        date: '2026.02.18',
        downloads: '9.3k',
      },
    ],
  },
  {
    id: 'ds-aishell-1',
    name: 'openslr/aishell-1',
    organization: 'OpenSLR',
    category: '音频',
    subCategory: '语音识别',
    description:
      'AISHELL-1是开源的中文普通话语音识别数据集，包含约178小时的录音数据，覆盖400名说话人，是中文语音识别研究的标准基准数据集。',
    updateDate: '2026-05-22',
    downloads: 34_500,
    likes: 1123,
    size: '14.5GB',
    format: 'WAV + TXT',
    language: ['中文'],
    license: 'apache-2.0',
    fileCount: 2,
    tags: ['speech-recognition', 'chinese', 'asr', 'mandarin', 'audio'],
    introContent:
      '<h2>摘要</h2><p>AISHELL-1是开源的中文普通话语音识别数据集，是中文语音识别研究的标准基准数据集。</p><h2>数据集统计</h2><p>包含约178小时录音数据，覆盖400名说话人，涵盖12个领域。</p><h2>数据示例</h2><p>每条数据包含WAV格式音频文件和对应的中文文本转录。</p><h2>引用</h2><pre><code>@article{bu2017aishell,\n  title={AISHELL-1: An Open-Source Mandarin Speech Corpus},\n  author={Hui Bu et al.},\n  year={2017}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'train.tar.gz',
        size: '12.8 GB',
        updateDate: '2026-05-22',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'dev_test.tar.gz',
        size: '1.6 GB',
        updateDate: '2026-05-22',
        type: 'data',
        commitMessage: 'Upload dev and test data',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'audio', name: '音频', type: 'audio' },
      { key: 'transcript', name: '转录文本', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        audio: 'BAC009S0724W0121.wav',
        transcript: '北京市今天天气晴朗，最高气温三十二度',
      },
      {
        id: 2,
        audio: 'BAC009S0724W0122.wav',
        transcript: '我们公司今年的业绩比去年增长了百分之二十',
      },
      {
        id: 3,
        audio: 'BAC009S0724W0123.wav',
        transcript: '人工智能技术在医疗领域的应用越来越广泛',
      },
      {
        id: 4,
        audio: 'BAC009S0724W0124.wav',
        transcript: '请帮我查询一下明天从上海到北京的航班信息',
      },
      {
        id: 5,
        audio: 'BAC009S0724W0125.wav',
        transcript: '这个项目的预算需要在下周五之前提交审批',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: '语音工程师A',
        content: '中文ASR必备数据集，说话人覆盖面广',
        date: '2026-06-01',
        likes: 16,
      },
      {
        id: 'c2',
        user: '研究者B',
        content: '录音环境偏安静，真实嘈杂场景效果会打折扣',
        date: '2026-06-10',
        likes: 4,
      },
    ],
    fullPath: 'openslr/aishell-1',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'Paraformer-zh',
        date: '2026.04.12',
        downloads: '6.7k',
        comments: 38,
      },
      {
        name: 'Conformer-CTC-zh',
        date: '2026.03.28',
        downloads: '2.4k',
        comments: 14,
      },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-imagenet-1k',
    name: 'ILSVRC/ImageNet-1K',
    organization: 'ILSVRC',
    category: '图像',
    subCategory: '图像分类',
    description:
      'ImageNet-1K (ILSVRC 2012) 是计算机视觉领域最经典的图像分类数据集，包含128万张训练图像和5万张验证图像，覆盖1000个类别，是视觉模型预训练的标配数据集。',
    updateDate: '2026-01-15',
    downloads: 125_000,
    likes: 5678,
    size: '150GB',
    format: 'JPEG + TXT',
    language: ['英语'],
    license: 'custom',
    fileCount: 4,
    tags: [
      'computer-vision',
      'image-classification',
      'pretraining',
      'imagenet',
      'deep-learning',
    ],
    introContent:
      '<h2>摘要</h2><p>ImageNet-1K是计算机视觉领域最经典的图像分类数据集，是视觉模型预训练的标配数据集。</p><h2>数据集统计</h2><p>包含1281167张训练图像和50000张验证图像，覆盖1000个类别。</p><h2>数据示例</h2><p>每张图像对应一个0-999的类别标签，类别涵盖动物、交通工具、日用品等。</p><h2>引用</h2><pre><code>@article{russakovsky2015imagenet,\n  title={ImageNet Large Scale Visual Recognition Challenge},\n  author={Olga Russakovsky et al.},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'ILSVRC2012_img_train.tar',
        size: '138 GB',
        updateDate: '2026-01-15',
        type: 'data',
        commitMessage: 'Upload training images',
      },
      {
        name: 'ILSVRC2012_img_val.tar',
        size: '6.3 GB',
        updateDate: '2026-01-15',
        type: 'data',
        commitMessage: 'Upload validation images',
      },
      {
        name: 'ILSVRC2012_devkit_t12.tar.gz',
        size: '2.5 MB',
        updateDate: '2026-01-15',
        type: 'data',
        commitMessage: 'Upload devkit',
      },
      {
        name: 'labels.txt',
        size: '8 KB',
        updateDate: '2026-01-15',
        type: 'readme',
        commitMessage: 'Update README',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'image', name: '图片', type: 'image' },
      { key: 'category', name: '类别', type: 'text' },
    ],
    previewData: [
      { id: 1, image: 'n01440764_1.JPEG', category: 'tench (丁鱥鱼)' },
      { id: 2, image: 'n01443537_2.JPEG', category: 'goldfish (金鱼)' },
      {
        id: 3,
        image: 'n01484850_3.JPEG',
        category: 'great white shark (大白鲨)',
      },
      { id: 4, image: 'n01491361_4.JPEG', category: 'tiger shark (虎鲨)' },
      { id: 5, image: 'n01494475_5.JPEG', category: 'hammerhead (锤头鲨)' },
    ],
    comments: [
      {
        id: 'c1',
        user: 'CV研究员A',
        content: 'ImageNet是视觉预训练的基石，每个CV从业者都用过',
        date: '2026-02-01',
        likes: 45,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '数据集体积太大，建议提供分片下载',
        date: '2026-02-15',
        likes: 22,
      },
      {
        id: 'c3',
        user: '学生C',
        content: '能否提供更小的子集如ImageNet-100用于快速实验？',
        date: '2026-03-01',
        likes: 11,
      },
    ],
    fullPath: 'ILSVRC/ImageNet-1K',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'ViT-Large-Patch14',
        date: '2026.02.08',
        downloads: '15.2k',
        comments: 102,
      },
      {
        name: 'ResNet50',
        date: '2026.01.15',
        downloads: '22.8k',
        comments: 156,
      },
    ],
    relatedPapers: [
      {
        title: 'ImageNet Large Scale Visual Recognition Challenge',
        arxivId: '1409.0575',
        date: '2026.01.20',
        downloads: '35.6k',
      },
    ],
  },
  {
    id: 'ds-squad',
    name: 'rajpurkar/squad-v2',
    organization: 'Stanford',
    category: '文本',
    subCategory: '问答',
    description:
      'SQuAD 2.0是斯坦福大学发布的阅读理解问答数据集，在1.1版本基础上增加了5万条不可回答问题，要求模型不仅找到答案，还要判断问题是否可回答。',
    updateDate: '2026-04-08',
    downloads: 67_800,
    likes: 2345,
    size: '245MB',
    format: 'JSON',
    language: ['英语'],
    license: 'cc-by-sa-4.0',
    fileCount: 2,
    tags: [
      'nlp',
      'question-answering',
      'reading-comprehension',
      'english',
      'squad',
    ],
    introContent:
      "<h2>摘要</h2><p>SQuAD 2.0是斯坦福大学发布的阅读理解问答数据集，在1.1版本基础上增加了不可回答问题，要求模型判断问题是否可回答。</p><h2>数据集统计</h2><p>包含150000条可回答问题和50000条不可回答问题，来源于维基百科文章。</p><h2>数据示例</h2><p>每条数据包含context（文章段落）、question（问题）、answer（答案）和is_impossible（是否不可回答）字段。</p><h2>引用</h2><pre><code>@article{rajpurkar2018squad,\n  title={Know What You Don't Know: Unanswerable Questions for SQuAD},\n  author={Pranav Rajpurkar et al.},\n  year={2018}\n}</code></pre>",
    datasetFiles: [
      {
        name: 'train-v2.0.json',
        size: '185 MB',
        updateDate: '2026-04-08',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'dev-v2.0.json',
        size: '58 MB',
        updateDate: '2026-04-08',
        type: 'data',
        commitMessage: 'Upload dev set',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'question', name: '问题', type: 'text' },
      { key: 'answer', name: '答案', type: 'text' },
    ],
    previewData: [
      { id: 1, question: 'What is the capital of France?', answer: 'Paris' },
      {
        id: 2,
        question: 'When did the Renaissance begin?',
        answer: '14th century',
      },
      {
        id: 3,
        question: 'Who invented the telephone?',
        answer: 'Alexander Graham Bell',
      },
      {
        id: 4,
        question: 'What is the speed of dark matter?',
        answer: 'Unanswerable',
      },
      {
        id: 5,
        question: 'How many planets are in the solar system?',
        answer: '8',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'QA研究员A',
        content: '2.0版本增加不可回答问题很有意义，更贴近真实场景',
        date: '2026-04-15',
        likes: 19,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '数据集质量很高，但领域偏百科类，专业领域覆盖不足',
        date: '2026-04-25',
        likes: 8,
      },
    ],
    fullPath: 'rajpurkar/squad-v2',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'BERT-large-uncased',
        date: '2026.03.10',
        downloads: '9.4k',
        comments: 67,
      },
    ],
    relatedPapers: [
      {
        title: "Know What You Don't Know: Unanswerable Questions for SQuAD",
        arxivId: '1806.03822',
        date: '2026.04.08',
        downloads: '7.2k',
      },
    ],
  },
  {
    id: 'ds-cc-mala',
    name: 'CommonCrawl/multilingual-cc',
    organization: 'Common Crawl',
    category: '文本',
    subCategory: '多语言',
    description:
      '基于Common Crawl的多语言预训练数据集，包含超过2TB的多语言网页文本数据，覆盖100+语言，适用于大语言模型的预训练和多语言能力构建。',
    updateDate: '2026-06-30',
    downloads: 15_600,
    likes: 567,
    size: '2.1TB',
    format: 'JSONL',
    language: ['多语言'],
    license: 'cc-by-4.0',
    fileCount: 128,
    tags: ['nlp', 'multilingual', 'pretraining', 'common-crawl', 'web-text'],
    introContent:
      '<h2>摘要</h2><p>基于Common Crawl的多语言预训练数据集，覆盖100+语言，适用于大语言模型的预训练和多语言能力构建。</p><h2>数据集统计</h2><p>包含超过2TB的多语言网页文本数据，覆盖100+语言。</p><h2>数据示例</h2><p>每条数据包含text（文本内容）、url（来源URL）、language（语言代码）和timestamp字段。</p><h2>引用</h2><pre><code>@article{commoncrawl2026,\n  title={Common Crawl Multilingual Dataset},\n  author={Common Crawl Foundation},\n  year={2026}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'multilingual_cc_part001.jsonl',
        size: '16.4 GB',
        updateDate: '2026-06-30',
        type: 'data',
        commitMessage: 'Upload dataset files part 1',
      },
      {
        name: 'multilingual_cc_part002.jsonl',
        size: '15.8 GB',
        updateDate: '2026-06-30',
        type: 'data',
        commitMessage: 'Upload dataset files part 2',
      },
      {
        name: 'language_stats.csv',
        size: '2.3 MB',
        updateDate: '2026-06-30',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
      {
        name: 'filter_config.yaml',
        size: '856 B',
        updateDate: '2026-06-30',
        type: 'config',
        commitMessage: 'Add filter config',
      },
      {
        name: 'README.md',
        size: '6.2 KB',
        updateDate: '2026-06-30',
        type: 'readme',
        commitMessage: 'Update README',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'text', name: '文本', type: 'text' },
      { key: 'language', name: '语言', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        text: '人工智能是计算机科学的一个分支，致力于创建能够执行通常需要人类智能的任务的系统。',
        language: 'zh',
      },
      {
        id: 2,
        text: 'Artificial intelligence is the simulation of human intelligence processes by computer systems.',
        language: 'en',
      },
      {
        id: 3,
        text: "L'intelligence artificielle est un domaine de l'informatique qui vise à créer des machines intelligentes.",
        language: 'fr',
      },
      {
        id: 4,
        text: 'Die künstliche Intelligenz ist ein Teilgebiet der Informatik, das sich mit der Automatisierung intelligenten Verhaltens befasst.',
        language: 'de',
      },
      {
        id: 5,
        text: 'La inteligencia artificial es la simulación de procesos de inteligencia humana por sistemas informáticos.',
        language: 'es',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: '多语言研究员A',
        content: '多语言覆盖面广，但小语种数据质量参差不齐',
        date: '2026-07-01',
        likes: 10,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '数据量太大，能否提供按语言分类的子集？',
        date: '2026-07-05',
        likes: 7,
      },
    ],
    fullPath: 'CommonCrawl/multilingual-cc',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'XLM-RoBERTa-large',
        date: '2026.05.10',
        downloads: '4.1k',
        comments: 28,
      },
      { name: 'mT5-xxl', date: '2026.04.22', downloads: '2.8k', comments: 19 },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-celeba',
    name: 'vision-group/CelebA-HQ',
    organization: 'Vision Group',
    category: '图像',
    subCategory: '人脸2D关键点',
    description:
      'CelebA-HQ是高质量名人人脸数据集，包含3万张1024×1024分辨率的人脸图像，每张图像配有40种属性标注（如发色、表情、年龄等），适用于人脸生成、属性编辑等任务。',
    updateDate: '2026-03-28',
    downloads: 43_200,
    likes: 1567,
    size: '12.8GB',
    format: 'JPEG + JSON',
    language: ['英语'],
    license: 'cc-by-nc-4.0',
    fileCount: 2,
    tags: [
      'computer-vision',
      'face',
      'attribute-editing',
      'face-generation',
      'landmark',
    ],
    introContent:
      '<h2>摘要</h2><p>CelebA-HQ是高质量名人人脸数据集，每张图像配有40种属性标注，适用于人脸生成、属性编辑等任务。</p><h2>数据集统计</h2><p>包含30000张1024×1024分辨率人脸图像，40种属性标注（发色、表情、年龄等）。</p><h2>数据示例</h2><p>每条数据包含image（人脸图像）和attributes（40维属性向量）字段。</p><h2>引用</h2><pre><code>@article{karras2018celebahq,\n  title={Progressive Growing of GANs for Improved Quality, Stability, and Variation},\n  author={Tero Karras et al.},\n  year={2018}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'celeba_hq_256.zip',
        size: '4.2 GB',
        updateDate: '2026-03-28',
        type: 'data',
        commitMessage: 'Upload dataset images',
      },
      {
        name: 'list_attr_celeba.txt',
        size: '12.5 MB',
        updateDate: '2026-03-28',
        type: 'data',
        commitMessage: 'Upload attribute annotations',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'image', name: '图片', type: 'image' },
      { key: 'category', name: '类别', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        image: 'celeba_hq_00001.jpg',
        category: 'Female, Smiling, Young',
      },
      {
        id: 2,
        image: 'celeba_hq_00002.jpg',
        category: 'Male, No_Smile, Middle_Aged',
      },
      {
        id: 3,
        image: 'celeba_hq_00003.jpg',
        category: 'Female, Blond_Hair, Smiling',
      },
      {
        id: 4,
        image: 'celeba_hq_00004.jpg',
        category: 'Male, Black_Hair, Young',
      },
      {
        id: 5,
        image: 'celeba_hq_00005.jpg',
        category: 'Female, Brown_Hair, No_Smile',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'GAN研究员A',
        content: '图像质量很高，属性标注丰富，非常适合人脸生成研究',
        date: '2026-04-05',
        likes: 13,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '注意许可证为非商业用途，商用需另行授权',
        date: '2026-04-15',
        likes: 6,
      },
    ],
    fullPath: 'vision-group/CelebA-HQ',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'StyleGAN3',
        date: '2026.02.20',
        downloads: '5.3k',
        comments: 42,
      },
    ],
    relatedPapers: [
      {
        title:
          'Progressive Growing of GANs for Improved Quality, Stability, and Variation',
        arxivId: '1710.10196',
        date: '2026.03.28',
        downloads: '16.8k',
      },
    ],
  },
  {
    id: 'ds-activitynet',
    name: 'activitynet/activitynet-v1.3',
    organization: 'ActivityNet',
    category: '视频',
    subCategory: '动作识别',
    description:
      'ActivityNet v1.3是大规模人类活动理解数据集，包含约2万个未裁剪视频，涵盖200种日常活动类别，提供时序动作定位、动作分类和视频描述标注。',
    updateDate: '2026-02-14',
    downloads: 18_900,
    likes: 678,
    size: '168GB',
    format: 'MP4 + JSON',
    language: ['英语'],
    license: 'mit',
    fileCount: 3,
    tags: [
      'video',
      'action-recognition',
      'temporal-localization',
      'human-activity',
      'video-understanding',
    ],
    introContent:
      '<h2>摘要</h2><p>ActivityNet v1.3是大规模人类活动理解数据集，提供时序动作定位、动作分类和视频描述标注。</p><h2>数据集统计</h2><p>包含约20000个未裁剪视频，涵盖200种日常活动类别。</p><h2>数据示例</h2><p>每条数据包含video（视频文件）、segments（时序片段）和label（活动类别）字段。</p><h2>引用</h2><pre><code>@article{caba2015activitynet,\n  title={ActivityNet: A large-scale annotation of human activity},\n  author={Fabian Caba Heilbron et al.},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'videos_train.tar.gz',
        size: '145 GB',
        updateDate: '2026-02-14',
        type: 'data',
        commitMessage: 'Upload training videos',
      },
      {
        name: 'videos_val.tar.gz',
        size: '22 GB',
        updateDate: '2026-02-14',
        type: 'data',
        commitMessage: 'Upload validation videos',
      },
      {
        name: 'annotations.json',
        size: '18 MB',
        updateDate: '2026-02-14',
        type: 'data',
        commitMessage: 'Upload dataset annotations',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'video', name: '视频', type: 'text' },
      { key: 'label', name: '活动类别', type: 'text' },
    ],
    previewData: [
      { id: 1, video: 'v_001.mp4', label: 'Playing guitar' },
      { id: 2, video: 'v_002.mp4', label: 'Walking the dog' },
      { id: 3, video: 'v_003.mp4', label: 'Cooking' },
      { id: 4, video: 'v_004.mp4', label: 'Playing basketball' },
      { id: 5, video: 'v_005.mp4', label: 'Cleaning windows' },
    ],
    comments: [
      {
        id: 'c1',
        user: '视频研究员A',
        content: '活动类别覆盖面广，时序标注质量不错',
        date: '2026-03-01',
        likes: 9,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '视频下载耗时较长，建议提供压缩版本',
        date: '2026-03-10',
        likes: 4,
      },
    ],
    fullPath: 'activitynet/activitynet-v1.3',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'VideoMAE-base',
        date: '2026.01.15',
        downloads: '1.9k',
        comments: 12,
      },
      {
        name: 'SlowFast-R50',
        date: '2026.02.14',
        downloads: '2.3k',
        comments: 16,
      },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-wiki-zh',
    name: 'wikipedia/wiki-zh-2026',
    organization: 'Wikimedia',
    category: '文本',
    subCategory: '文本分类',
    description:
      '中文维基百科数据集的2026年6月快照，包含超过130万篇中文百科条目，数据经过清洗和去重处理，适用于中文语言模型的预训练。',
    updateDate: '2026-06-01',
    downloads: 67_800,
    likes: 2345,
    size: '4.2GB',
    format: 'JSONL',
    language: ['中文'],
    license: 'cc-by-sa-3.0',
    fileCount: 1,
    tags: ['nlp', 'chinese', 'wikipedia', 'pretraining', 'text-classification'],
    introContent:
      '<h2>摘要</h2><p>中文维基百科2026年6月快照，数据经过清洗和去重处理，适用于中文语言模型的预训练。</p><h2>数据集统计</h2><p>包含超过1300000篇中文百科条目，涵盖科学、历史、地理、文化等领域。</p><h2>数据示例</h2><p>每条数据包含title（标题）和text（正文内容）字段。</p><h2>引用</h2><pre><code>@article{wikizh2026,\n  title={Chinese Wikipedia Dump 2026},\n  author={Wikimedia Foundation},\n  year={2026}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'wiki_zh_2026.jsonl',
        size: '4.1 GB',
        updateDate: '2026-06-01',
        type: 'data',
        commitMessage: 'Upload training data',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'title', name: '标题', type: 'text' },
      { key: 'text', name: '正文', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        title: '人工智能',
        text: '人工智能（Artificial Intelligence，缩写为AI）亦称智械、机器智能，指由人制造出来的机器所表现出来的智能...',
      },
      {
        id: 2,
        title: '量子计算',
        text: '量子计算是一种遵循量子力学规律调控量子信息单元进行计算的新型计算模式...',
      },
      {
        id: 3,
        title: '深度学习',
        text: '深度学习是机器学习的分支，是一种以人工神经网络为架构，对数据进行表征学习的算法...',
      },
      {
        id: 4,
        title: '自然语言处理',
        text: '自然语言处理是人工智能和语言学领域的分支学科，此领域探讨如何处理及运用自然语言...',
      },
      {
        id: 5,
        title: '计算机视觉',
        text: '计算机视觉是一门研究如何使机器"看"的科学，即用摄影机和电脑代替人眼对目标进行识别、跟踪和测量...',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'NLP研究员A',
        content: '中文预训练必备数据，清洗质量不错',
        date: '2026-06-10',
        likes: 15,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '建议增加结构化信息如分类标签和引用链接',
        date: '2026-06-20',
        likes: 3,
      },
      {
        id: 'c3',
        user: '学生C',
        content: '能否提供按领域分类的子集？',
        date: '2026-07-01',
        likes: 2,
      },
    ],
    fullPath: 'wikipedia/wiki-zh-2026',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      {
        name: 'Qwen2.5-72B',
        date: '2026.05.30',
        downloads: '4.5k',
        comments: 56,
      },
    ],
    relatedPapers: [
      {
        title: 'Qwen Technical Report',
        arxivId: '2309.16609',
        date: '2026.06.23',
        downloads: '14.1k',
      },
    ],
  },
  {
    id: 'ds-ljspeech',
    name: 'keithito/ljspeech',
    organization: 'Keith Ito',
    category: '音频',
    subCategory: '语音合成',
    description:
      'LJSpeech是英语语音合成领域广泛使用的开源数据集，包含约24小时的单一女性说话人朗读录音，共计13100条音频片段，适用于TTS模型训练。',
    updateDate: '2026-01-20',
    downloads: 39_800,
    likes: 1345,
    size: '2.6GB',
    format: 'WAV + CSV',
    language: ['英语'],
    license: 'public-domain',
    fileCount: 2,
    tags: ['speech-synthesis', 'tts', 'english', 'audio', 'single-speaker'],
    introContent:
      '<h2>摘要</h2><p>LJSpeech是英语语音合成领域广泛使用的开源数据集，包含单一女性说话人的高质量朗读录音。</p><h2>数据集统计</h2><p>包含约24小时录音，共计13100条音频片段，采样率22050Hz。</p><h2>数据示例</h2><p>每条数据包含WAV格式音频文件和对应的文本转录。</p><h2>引用</h2><pre><code>@article{ljspeech2017,\n  title={LJSpeech Speech Dataset},\n  author={Keith Ito and Linda Church},\n  year={2017}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'wavs.tar.gz',
        size: '2.4 GB',
        updateDate: '2026-01-20',
        type: 'data',
        commitMessage: 'Upload audio files',
      },
      {
        name: 'metadata.csv',
        size: '8.5 MB',
        updateDate: '2026-01-20',
        type: 'data',
        commitMessage: 'Upload metadata',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'audio', name: '音频', type: 'audio' },
      { key: 'transcript', name: '转录文本', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        audio: 'LJ001-0001.wav',
        transcript:
          'Printing, in the only sense with which we are at present concerned, differs from most if not from all the arts and crafts.',
      },
      {
        id: 2,
        audio: 'LJ001-0002.wav',
        transcript:
          'The technical distinction between the two is that printing involves the multiplication of copies.',
      },
      {
        id: 3,
        audio: 'LJ001-0003.wav',
        transcript:
          'The art of printing from movable types has had a far wider influence on human progress.',
      },
      {
        id: 4,
        audio: 'LJ001-0004.wav',
        transcript:
          'The invention of printing has been attributed to various sources, but the weight of evidence favors the claim of Gutenberg.',
      },
      {
        id: 5,
        audio: 'LJ001-0005.wav',
        transcript:
          'The earliest printed books were produced by a process known as block printing.',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'TTS工程师A',
        content: '单说话人数据质量极高，是TTS模型训练的标准数据集',
        date: '2026-02-01',
        likes: 11,
      },
      {
        id: 'c2',
        user: '研究者B',
        content: '只有女性声音，多说话人TTS需要额外数据',
        date: '2026-02-15',
        likes: 5,
      },
    ],
    fullPath: 'keithito/ljspeech',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'VITS-ljspeech',
        date: '2026.01.25',
        downloads: '3.8k',
        comments: 24,
      },
      {
        name: 'Tacotron2-ljspeech',
        date: '2026.02.10',
        downloads: '2.6k',
        comments: 18,
      },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-icdar',
    name: 'ICDAR/icdar2015',
    organization: 'ICDAR',
    category: '图像',
    subCategory: '文字识别',
    description:
      'ICDAR 2015是文本检测和识别的标准竞赛数据集，包含1000张训练图像和500张测试图像，涵盖自然场景中的多方向、多语言文本，是OCR算法评估的基准。',
    updateDate: '2026-04-15',
    downloads: 23_400,
    likes: 789,
    size: '1.8GB',
    format: 'JPEG + JSON',
    language: ['中文', '英语'],
    license: 'cc-by-4.0',
    fileCount: 4,
    tags: [
      'ocr',
      'text-detection',
      'text-recognition',
      'multilingual',
      'scene-text',
    ],
    introContent:
      '<h2>摘要</h2><p>ICDAR 2015是文本检测和识别的标准竞赛数据集，涵盖自然场景中的多方向、多语言文本。</p><h2>数据集统计</h2><p>包含1000张训练图像和500张测试图像，标注涵盖多方向文本区域。</p><h2>数据示例</h2><p>每条标注包含image（图像文件）、polygons（文本区域多边形坐标）和text（文本内容）字段。</p><h2>引用</h2><pre><code>@article{karatzas2015icdar,\n  title={ICDAR 2015 Competition on Robust Reading},\n  author={Dimosthenis Karatzas et al.},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'ch4_training_images.zip',
        size: '1.2 GB',
        updateDate: '2026-04-15',
        type: 'data',
        commitMessage: 'Upload training images',
      },
      {
        name: 'ch4_test_images.zip',
        size: '580 MB',
        updateDate: '2026-04-15',
        type: 'data',
        commitMessage: 'Upload test images',
      },
      {
        name: 'gt_train.json',
        size: '2.8 MB',
        updateDate: '2026-04-15',
        type: 'data',
        commitMessage: 'Upload ground truth annotations',
      },
      {
        name: 'evaluation_script.zip',
        size: '156 KB',
        updateDate: '2026-04-15',
        type: 'config',
        commitMessage: 'Add evaluation script',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'image', name: '图片', type: 'image' },
      { key: 'category', name: '类别', type: 'text' },
    ],
    previewData: [
      { id: 1, image: 'img_0001.jpg', category: 'English horizontal text' },
      { id: 2, image: 'img_0002.jpg', category: 'Chinese vertical text' },
      { id: 3, image: 'img_0003.jpg', category: 'Multi-directional text' },
      { id: 4, image: 'img_0004.jpg', category: 'Curved text' },
      { id: 5, image: 'img_0005.jpg', category: 'Small text' },
    ],
    comments: [
      {
        id: 'c1',
        user: 'OCR研究员A',
        content: '场景文本检测的标准数据集，多方向文本很有挑战性',
        date: '2026-04-20',
        likes: 8,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '数据量偏小，建议配合ICDAR其他年份数据集使用',
        date: '2026-05-01',
        likes: 4,
      },
    ],
    fullPath: 'ICDAR/icdar2015',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'PaddleOCR-v4',
        date: '2026.03.18',
        downloads: '7.2k',
        comments: 48,
      },
    ],
    relatedPapers: [
      {
        title: 'ICDAR 2015 Competition on Robust Reading',
        arxivId: '1507.02039',
        date: '2026.04.15',
        downloads: '5.4k',
      },
    ],
  },
  {
    id: 'ds-msr-vtt',
    name: 'xiaolonw/msr-vtt',
    organization: 'Microsoft Research',
    category: '视频',
    subCategory: '行为理解',
    description:
      'MSR-VTT是视频描述生成任务的基准数据集，包含1万个视频片段，每个视频配有20条人工标注的英文描述，覆盖多种视频类别和场景。',
    updateDate: '2026-05-18',
    downloads: 15_600,
    likes: 534,
    size: '6.8GB',
    format: 'MP4 + JSON',
    language: ['英语'],
    license: 'mit',
    fileCount: 2,
    tags: [
      'video',
      'video-captioning',
      'multimodal',
      'video-description',
      'english',
    ],
    introContent:
      '<h2>摘要</h2><p>MSR-VTT是视频描述生成任务的基准数据集，每个视频配有20条人工标注的英文描述。</p><h2>数据集统计</h2><p>包含10000个视频片段，每个视频20条描述，覆盖20个视频类别。</p><h2>数据示例</h2><p>每条数据包含video（视频文件）和captions（描述列表）字段。</p><h2>引用</h2><pre><code>@article{xu2016msrvtt,\n  title={MSR-VTT: A Large Video Description Dataset},\n  author={Jun Xu et al.},\n  year={2016}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'videos_all.zip',
        size: '6.5 GB',
        updateDate: '2026-05-18',
        type: 'data',
        commitMessage: 'Upload video files',
      },
      {
        name: 'annotations.json',
        size: '28 MB',
        updateDate: '2026-05-18',
        type: 'data',
        commitMessage: 'Upload dataset annotations',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'video', name: '视频', type: 'text' },
      { key: 'caption', name: '描述', type: 'text' },
    ],
    previewData: [
      {
        id: 1,
        video: 'video0.mp4',
        caption: 'A man is playing a piano in a room.',
      },
      {
        id: 2,
        video: 'video1.mp4',
        caption: 'A woman is cutting vegetables in the kitchen.',
      },
      {
        id: 3,
        video: 'video2.mp4',
        caption: 'A dog is running through a field of grass.',
      },
      {
        id: 4,
        video: 'video3.mp4',
        caption: 'Two people are dancing on a stage.',
      },
      {
        id: 5,
        video: 'video4.mp4',
        caption: 'A cat is sitting on a windowsill looking outside.',
      },
    ],
    comments: [
      {
        id: 'c1',
        user: '视频理解研究员A',
        content: '视频描述标注质量高，每视频20条描述提供了很好的多样性',
        date: '2026-05-25',
        likes: 7,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '视频分辨率偏低，高分辨率版本会更实用',
        date: '2026-06-01',
        likes: 3,
      },
    ],
    fullPath: 'xiaolonw/msr-vtt',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'CLIP-ViT-B-32',
        date: '2026.04.15',
        downloads: '11.3k',
        comments: 72,
      },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-coco-vqa',
    name: 'multimodal/coco-vqa',
    organization: 'Virginia-Maryland',
    category: '多模态',
    subCategory: '图像描述',
    description:
      'COCO-VQA是基于COCO图像的视觉问答数据集，包含约20万张图像和110万条问答对，每条问答围绕图像内容展开，是视觉问答和多模态理解研究的标准基准。',
    updateDate: '2026-03-10',
    downloads: 34_500,
    likes: 1123,
    size: '18GB',
    format: 'JSON + Images',
    language: ['英语'],
    license: 'cc-by-4.0',
    fileCount: 3,
    tags: ['multimodal', 'visual-qa', 'image-captioning', 'vqa', 'coco'],
    introContent:
      '<h2>摘要</h2><p>COCO-VQA是基于COCO图像的视觉问答数据集，是视觉问答和多模态理解研究的标准基准。</p><h2>数据集统计</h2><p>包含约200000张图像和1100000条问答对，涵盖多种问题类型。</p><h2>数据示例</h2><p>每条数据包含image（图像）、question（问题）和answer（答案）字段。</p><h2>引用</h2><pre><code>@article{antol2015vqa,\n  title={VQA: Visual Question Answering},\n  author={Stanislaw Antol et al.},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'train_images.zip',
        size: '15.2 GB',
        updateDate: '2026-03-10',
        type: 'data',
        commitMessage: 'Upload training images',
      },
      {
        name: 'v2_annotations.zip',
        size: '890 MB',
        updateDate: '2026-03-10',
        type: 'data',
        commitMessage: 'Upload VQA annotations',
      },
      {
        name: 'v2_questions.zip',
        size: '45 MB',
        updateDate: '2026-03-10',
        type: 'data',
        commitMessage: 'Upload VQA questions',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'question', name: '问题', type: 'text' },
      { key: 'answer', name: '答案', type: 'text' },
    ],
    previewData: [
      { id: 1, question: 'What color is the cat?', answer: 'black' },
      { id: 2, question: 'How many people are in the image?', answer: '3' },
      { id: 3, question: 'What is the man doing?', answer: 'riding a bike' },
      { id: 4, question: 'Is it raining?', answer: 'no' },
      { id: 5, question: 'What sport is being played?', answer: 'tennis' },
    ],
    comments: [
      {
        id: 'c1',
        user: '多模态研究员A',
        content: 'VQA领域最权威的数据集，问答对覆盖面广',
        date: '2026-03-20',
        likes: 12,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '部分答案存在歧义，建议结合多答案标注使用',
        date: '2026-04-01',
        likes: 5,
      },
    ],
    fullPath: 'multimodal/coco-vqa',
    subSets: ['default'],
    splits: ['train', 'validation'],
    relatedModels: [
      {
        name: 'BLIP-large',
        date: '2026.02.28',
        downloads: '6.8k',
        comments: 45,
      },
      {
        name: 'LXMERT-base',
        date: '2026.03.10',
        downloads: '2.1k',
        comments: 14,
      },
    ],
    relatedPapers: [
      {
        title: 'VQA: Visual Question Answering',
        arxivId: '1505.00468',
        date: '2026.03.10',
        downloads: '18.5k',
      },
    ],
  },
  {
    id: 'ds-pdb-bind',
    name: 'deepchem/pdbbind-v2020',
    organization: 'DeepChem',
    category: '科学计算',
    subCategory: '蛋白质结构生成',
    description:
      'PDBbind v2020是蛋白质-配体结合亲和力预测数据集，包含约2万个蛋白质-配体复合物的三维结构和实验测定的结合亲和力数据，是药物发现和分子建模的重要资源。',
    updateDate: '2026-02-05',
    downloads: 8900,
    likes: 345,
    size: '3.5GB',
    format: 'PDB + CSV',
    language: ['英语'],
    license: 'cc0-1.0',
    fileCount: 5,
    tags: [
      'science',
      'protein',
      'drug-discovery',
      'binding-affinity',
      'molecular-modeling',
    ],
    introContent:
      '<h2>摘要</h2><p>PDBbind v2020是蛋白质-配体结合亲和力预测数据集，是药物发现和分子建模的重要资源。</p><h2>数据集统计</h2><p>包含约20000个蛋白质-配体复合物的三维结构和实验测定的结合亲和力数据。</p><h2>数据示例</h2><p>每条数据包含protein（蛋白质PDB文件）、ligand（配体分子文件）和affinity（结合亲和力）字段。</p><h2>引用</h2><pre><code>@article{wang2020pdbbind,\n  title={PDBbind 2020: the updated structure-kinetic data},\n  author={Renxiao Wang et al.},\n  year={2020}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'pdbbind_v2020_pdb.tar.gz',
        size: '2.8 GB',
        updateDate: '2026-02-05',
        type: 'data',
        commitMessage: 'Upload PDB structure files',
      },
      {
        name: 'pdbbind_v2020_csv.zip',
        size: '120 MB',
        updateDate: '2026-02-05',
        type: 'data',
        commitMessage: 'Upload binding affinity data',
      },
      {
        name: 'index_general.csv',
        size: '5.6 MB',
        updateDate: '2026-02-05',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
      {
        name: 'index_core.csv',
        size: '890 KB',
        updateDate: '2026-02-05',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
      {
        name: 'README.md',
        size: '3.2 KB',
        updateDate: '2026-02-05',
        type: 'readme',
        commitMessage: 'Update README',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'protein', name: '蛋白质', type: 'text' },
      { key: 'ligand', name: '配体', type: 'text' },
      { key: 'affinity', name: '亲和力', type: 'number' },
    ],
    previewData: [
      { id: 1, protein: '1a1b', ligand: 'ZINC123', affinity: 7.5 },
      { id: 2, protein: '2c3d', ligand: 'ZINC456', affinity: 5.2 },
      { id: 3, protein: '3e4f', ligand: 'ZINC789', affinity: 9.1 },
      { id: 4, protein: '4g5h', ligand: 'ZINC012', affinity: 6.8 },
      { id: 5, protein: '5i6j', ligand: 'ZINC345', affinity: 8.3 },
    ],
    comments: [
      {
        id: 'c1',
        user: '药物研究员A',
        content: '蛋白质-配体结合数据对药物筛选很有价值',
        date: '2026-02-15',
        likes: 6,
      },
      {
        id: 'c2',
        user: '计算化学家B',
        content: '数据集覆盖面广，但部分亲和力数据存在实验误差',
        date: '2026-03-01',
        likes: 3,
      },
    ],
    fullPath: 'deepchem/pdbbind-v2020',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      { name: 'DeepDTA', date: '2026.01.28', downloads: '1.2k', comments: 8 },
      { name: 'Pafnucy', date: '2026.02.15', downloads: '890', comments: 5 },
    ],
    relatedPapers: [],
  },
  {
    id: 'ds-m3e-emb',
    name: 'moka-ai/m3e-emb-data',
    organization: 'Moka AI',
    category: '文本',
    subCategory: '句子相似度',
    description:
      'M3E中文文本嵌入数据集，包含数百万条中文句子对及相似度标注，覆盖新闻、百科、对话等多种文本来源，适用于中文文本嵌入模型的训练和评估。',
    updateDate: '2026-05-25',
    downloads: 21_300,
    likes: 678,
    size: '890MB',
    format: 'JSONL',
    language: ['中文'],
    license: 'apache-2.0',
    fileCount: 2,
    tags: [
      'nlp',
      'embedding',
      'chinese',
      'sentence-similarity',
      'text-representation',
    ],
    introContent:
      '<h2>摘要</h2><p>M3E中文文本嵌入数据集，包含数百万条中文句子对及相似度标注，适用于中文文本嵌入模型的训练和评估。</p><h2>数据集统计</h2><p>包含数百万条中文句子对，覆盖新闻、百科、对话等多种文本来源。</p><h2>数据示例</h2><p>每条数据包含sentence1（句子1）、sentence2（句子2）和score（相似度分数）字段。</p><h2>引用</h2><pre><code>@article{m3e2023,\n  title={M3E: Moka Massive Mixed Embedding},\n  author={Moka AI},\n  year={2023}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'm3e_train.jsonl',
        size: '680 MB',
        updateDate: '2026-05-25',
        type: 'data',
        commitMessage: 'Upload training data',
      },
      {
        name: 'm3e_val.jsonl',
        size: '210 MB',
        updateDate: '2026-05-25',
        type: 'data',
        commitMessage: 'Upload validation data',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'sentence1', name: '句子1', type: 'text' },
      { key: 'sentence2', name: '句子2', type: 'text' },
      { key: 'score', name: '相似度', type: 'number' },
    ],
    previewData: [
      {
        id: 1,
        sentence1: '今天天气真好',
        sentence2: '今天阳光明媚',
        score: 0.92,
      },
      {
        id: 2,
        sentence1: '我喜欢吃苹果',
        sentence2: '我爱吃水果',
        score: 0.78,
      },
      {
        id: 3,
        sentence1: '机器学习是人工智能的子领域',
        sentence2: '深度学习是机器学习的一种方法',
        score: 0.65,
      },
      {
        id: 4,
        sentence1: '北京是中国的首都',
        sentence2: '上海是中国最大的城市',
        score: 0.45,
      },
      {
        id: 5,
        sentence1: '量子计算利用量子叠加态',
        sentence2: '经典计算基于二进制比特',
        score: 0.21,
      },
    ],
    comments: [
      {
        id: 'c1',
        user: 'NLP工程师A',
        content: '中文嵌入数据集很有价值，训练出来的模型效果不错',
        date: '2026-06-01',
        likes: 9,
      },
      {
        id: 'c2',
        user: '研究者B',
        content: '标注质量参差不齐，部分相似度评分不够准确',
        date: '2026-06-10',
        likes: 4,
      },
    ],
    fullPath: 'moka-ai/m3e-emb-data',
    subSets: ['default'],
    splits: ['train', 'validation', 'test'],
    relatedModels: [
      { name: 'M3E-base', date: '2026.05.25', downloads: '3.5k', comments: 22 },
      {
        name: 'bge-large-zh',
        date: '2026.04.18',
        downloads: '5.8k',
        comments: 36,
      },
    ],
    relatedPapers: [
      {
        title: 'BGE: Improving Passage Embedding with Large Language Models',
        arxivId: '2309.07597',
        date: '2026.05.25',
        downloads: '6.8k',
      },
    ],
  },
  {
    id: 'ds-laion-5b',
    name: 'laion/laion-5b-subset',
    organization: 'LAION',
    category: '多模态',
    subCategory: '文本生成图片',
    description:
      'LAION-5B子集数据集，包含约1亿条图文对数据，来源于互联网公开资源，每条数据包含图像URL和对应的文本描述，适用于图文检索和视觉-语言模型预训练。',
    updateDate: '2026-06-08',
    downloads: 28_900,
    likes: 1456,
    size: '850GB',
    format: 'JSONL + URLs',
    language: ['多语言'],
    license: 'cc-by-4.0',
    fileCount: 32,
    tags: [
      'multimodal',
      'image-text',
      'pretraining',
      'retrieval',
      'large-scale',
    ],
    introContent:
      '<h2>摘要</h2><p>LAION-5B子集数据集，包含约1亿条图文对数据，适用于图文检索和视觉-语言模型预训练。</p><h2>数据集统计</h2><p>包含约100000000条图文对，来源于互联网公开资源。</p><h2>数据示例</h2><p>每条数据包含image_url（图像链接）、caption（文本描述）和language（语言）字段。</p><h2>引用</h2><pre><code>@article{schuhmann2022laion5b,\n  title={LAION-5B: An open large-scale dataset for training next generation image-text models},\n  author={Christoph Schuhmann et al.},\n  year={2022}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'laion_subset_part001.jsonl',
        size: '26 GB',
        updateDate: '2026-06-08',
        type: 'data',
        commitMessage: 'Upload image-text pairs part 1',
      },
      {
        name: 'laion_subset_part002.jsonl',
        size: '25 GB',
        updateDate: '2026-06-08',
        type: 'data',
        commitMessage: 'Upload image-text pairs part 2',
      },
      {
        name: 'metadata.parquet',
        size: '3.5 GB',
        updateDate: '2026-06-08',
        type: 'data',
        commitMessage: 'Upload metadata',
      },
      {
        name: 'filter_config.yaml',
        size: '1.2 KB',
        updateDate: '2026-06-08',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'caption', name: '描述', type: 'text' },
      { key: 'language', name: '语言', type: 'text' },
    ],
    previewData: [
      { id: 1, caption: 'A cat sitting on a windowsill', language: 'en' },
      { id: 2, caption: '一只金毛犬在草地上奔跑', language: 'zh' },
      {
        id: 3,
        caption: 'Sunset over the ocean with sailboats',
        language: 'en',
      },
      { id: 4, caption: '巴黎埃菲尔铁塔的夜景', language: 'zh' },
      { id: 5, caption: 'A plate of sushi on a wooden table', language: 'en' },
    ],
    comments: [
      {
        id: 'c1',
        user: '多模态研究员A',
        content: '图文对数据规模巨大，非常适合CLIP类模型预训练',
        date: '2026-06-15',
        likes: 18,
      },
      {
        id: 'c2',
        user: '工程师B',
        content: '部分图像链接已失效，建议提供离线版本',
        date: '2026-06-25',
        likes: 12,
      },
    ],
    fullPath: 'laion/laion-5b-subset',
    subSets: ['default'],
    splits: ['train', 'validation'],
    relatedModels: [
      {
        name: 'CLIP-ViT-L-14',
        date: '2026.05.12',
        downloads: '9.6k',
        comments: 68,
      },
      {
        name: 'SigLIP-base-patch16',
        date: '2026.06.01',
        downloads: '4.3k',
        comments: 29,
      },
    ],
    relatedPapers: [
      {
        title:
          'LAION-5B: An open large-scale dataset for training next generation image-text models',
        arxivId: '2210.08402',
        date: '2026.06.08',
        downloads: '22.7k',
      },
    ],
  },
  {
    id: 'ds-esc-50',
    name: 'karolpiczak/esc-50',
    organization: 'Karol Piczak',
    category: '音频',
    subCategory: '音频分类',
    description:
      'ESC-50是环境声音分类数据集，包含2000条5秒环境音录音，覆盖50种声音类别（动物、自然、人声、室内、室外），是音频分类和声学场景识别的标准基准。',
    updateDate: '2026-04-12',
    downloads: 12_400,
    likes: 456,
    size: '720MB',
    format: 'WAV + CSV',
    language: ['英语'],
    license: 'cc-by-nc-sa-3.0',
    fileCount: 1,
    tags: [
      'audio',
      'environmental-sound',
      'classification',
      'acoustic-scene',
      'esc50',
    ],
    introContent:
      '<h2>摘要</h2><p>ESC-50是环境声音分类数据集，包含2000条5秒环境音录音，覆盖50种声音类别，是音频分类的标准基准。</p><h2>数据集统计</h2><p>包含2000条5秒环境音录音，覆盖50种声音类别，分为5大类（动物、自然、人声、室内、室外）。</p><h2>数据示例</h2><p>每条数据包含audio（音频文件）、category（类别）和fold（交叉验证折数）字段。</p><h2>引用</h2><pre><code>@article{piczak2015esc50,\n  title={ESC: Dataset for Environmental Sound Classification},\n  author={Karol J. Piczak},\n  year={2015}\n}</code></pre>',
    datasetFiles: [
      {
        name: 'audio.zip',
        size: '620 MB',
        updateDate: '2026-04-12',
        type: 'data',
        commitMessage: 'Upload audio files',
      },
      {
        name: 'esc50.csv',
        size: '95 KB',
        updateDate: '2026-04-12',
        type: 'config',
        commitMessage: 'Add dataset config',
      },
    ],
    previewColumns: [
      { key: 'id', name: 'ID', type: 'number' },
      { key: 'audio', name: '音频', type: 'audio' },
      { key: 'category', name: '类别', type: 'text' },
    ],
    previewData: [
      { id: 1, audio: '1-1.wav', category: '狗叫' },
      { id: 2, audio: '1-2.wav', category: '公鸡叫' },
      { id: 3, audio: '2-1.wav', category: '雨声' },
      { id: 4, audio: '3-1.wav', category: '婴儿哭声' },
      { id: 5, audio: '4-1.wav', category: '时钟滴答声' },
    ],
    comments: [
      {
        id: 'c1',
        user: '音频研究员A',
        content: '环境声音分类入门首选数据集，类别覆盖合理',
        date: '2026-04-20',
        likes: 5,
      },
      {
        id: 'c2',
        user: '开发者B',
        content: '数据量偏小，实际应用中需要更多数据',
        date: '2026-05-01',
        likes: 2,
      },
    ],
    fullPath: 'karolpiczak/esc-50',
    subSets: ['default'],
    splits: ['train', 'test'],
    relatedModels: [
      {
        name: 'PANNs-CNN14',
        date: '2026.03.05',
        downloads: '2.1k',
        comments: 15,
      },
    ],
    relatedPapers: [],
  },
];
