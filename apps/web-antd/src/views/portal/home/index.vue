<script lang="ts" setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';

import {
  ADVANTAGES,
  AI_DEV_FEATURES,
  CAPABILITY_TABS,
  COMPUTE_SCENARIOS,
  DOC_FEATURES,
  FEATURED_BARE_METAL_CARDS,
  FEATURED_COMPUTE_CARDS,
  FEATURED_DATASET_CARDS,
  FEATURED_MODEL_CARDS,
  FEATURED_TOKEN_CARDS,
  HERO_SLIDES,
  HERO_STATS,
  LOGO_WALL_BOTTOM_ROW,
  LOGO_WALL_TOP_ROW,
} from '#/mock/portal/home';

// 动态加载厂商 logo（复用 token-market 同一套 SVG 资源）
const vendorLogoModules = import.meta.glob('#/assets/vendors/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function getVendorLogo(logo: string): string {
  const key = Object.keys(vendorLogoModules).find((k) =>
    k.endsWith(`/${logo}.svg`),
  );
  return key ? (vendorLogoModules[key] ?? '') : '';
}

const router = useRouter();

// Hero 视频背景（public 目录资源，拼接 BASE_URL 兼容子路径部署）
const baseUrl = import.meta.env.BASE_URL;
const heroVideo = `${baseUrl}hero-video.mp4`;
const heroPoster = `${baseUrl}hero-poster.png`;

// 特性卡图标（AI开发 / 文档，lucide 前缀，按 key 映射避免运行时动态创建）
const FeatureIconMap: Record<string, ReturnType<typeof createIconifyIcon>> = {
  'lucide:graduation-cap': createIconifyIcon('lucide:graduation-cap'),
  'lucide:sliders-horizontal': createIconifyIcon('lucide:sliders-horizontal'),
  'lucide:zap': createIconifyIcon('lucide:zap'),
  'lucide:terminal': createIconifyIcon('lucide:terminal'),
  'lucide:rocket': createIconifyIcon('lucide:rocket'),
  'lucide:code': createIconifyIcon('lucide:code'),
  'lucide:lightbulb': createIconifyIcon('lucide:lightbulb'),
};

const AdvantageIconMap: Record<string, ReturnType<typeof createIconifyIcon>> = {
  'lucide:cpu': createIconifyIcon('lucide:cpu'),
  'lucide:receipt': createIconifyIcon('lucide:receipt'),
  'lucide:layers': createIconifyIcon('lucide:layers'),
};

// 能力叙事 Tab + 卖点 icon（lucide 前缀，预注册避免运行时动态创建）
const CapabilityIconMap: Record<
  string,
  ReturnType<typeof createIconifyIcon>
> = {
  'lucide:cpu': createIconifyIcon('lucide:cpu'),
  'lucide:brain': createIconifyIcon('lucide:brain'),
  'lucide:coins': createIconifyIcon('lucide:coins'),
  'lucide:zap': createIconifyIcon('lucide:zap'),
  'lucide:server': createIconifyIcon('lucide:server'),
  'lucide:receipt': createIconifyIcon('lucide:receipt'),
  'lucide:layers': createIconifyIcon('lucide:layers'),
  'lucide:database': createIconifyIcon('lucide:database'),
  'lucide:sliders-horizontal': createIconifyIcon('lucide:sliders-horizontal'),
  'lucide:building-2': createIconifyIcon('lucide:building-2'),
  'lucide:scale': createIconifyIcon('lucide:scale'),
  'lucide:code': createIconifyIcon('lucide:code'),
};

// 算力适用场景 icon
const ScenarioIconMap: Record<string, ReturnType<typeof createIconifyIcon>> = {
  'lucide:graduation-cap': createIconifyIcon('lucide:graduation-cap'),
  'lucide:zap': createIconifyIcon('lucide:zap'),
  'lucide:server': createIconifyIcon('lucide:server'),
};

function getFeatureIcon(icon: string) {
  return FeatureIconMap[icon];
}

function getAdvantageIcon(icon: string) {
  return AdvantageIconMap[icon];
}

function getCapabilityIcon(icon: string) {
  return CapabilityIconMap[icon];
}

function getScenarioIcon(icon: string) {
  return ScenarioIconMap[icon];
}

// Hero 轮播：4 张 slide 自动 5s 切换，圆点 + 左右箭头手动切换，hover 暂停
const currentSlide = ref(0);
const isPaused = ref(false);
let slideTimer: null | ReturnType<typeof setInterval> = null;

// 能力叙事 Tab：默认激活第一个
const activeCapTab = ref(CAPABILITY_TABS[0]?.key ?? 'compute');

function goSlide(index: number) {
  const len = HERO_SLIDES.length;
  currentSlide.value = (index + len) % len;
}

function nextSlide() {
  goSlide(currentSlide.value + 1);
}

function prevSlide() {
  goSlide(currentSlide.value - 1);
}

function startAutoplay() {
  stopAutoplay();
  slideTimer = setInterval(() => {
    if (!isPaused.value) nextSlide();
  }, 5000);
}

function stopAutoplay() {
  if (slideTimer) {
    clearInterval(slideTimer);
    slideTimer = null;
  }
}

onMounted(() => {
  startAutoplay();
  // 刷新进入首页时，浏览器可能已恢复滚动到中间位置，强制回到顶部。
  // 仅在 reload 时执行，避免与 vue-router scrollBehavior 的正常导航冲突。
  const navEntry = performance.getEntriesByType('navigation')[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (navEntry?.type === 'reload') {
    nextTick(() => window.scrollTo(0, 0));
  }
});

onUnmounted(() => {
  stopAutoplay();
});

// 格式化下载量（万级以上显示「x.x万」）
function formatDownloads(count: number): string {
  if (count >= 10_000) {
    return `${(count / 10_000).toFixed(1)}万`;
  }
  return String(count);
}

// 格式化上下文长度（千级显示 K）
function formatContextLength(length: number): string {
  if (length >= 1000) {
    return `${Math.round(length / 1000)}K`;
  }
  return String(length);
}

function goTo(route: string) {
  void router.push(route);
}
</script>

<template>
  <div class="portal-home">
    <!-- ① Hero + Logo 墙 -->
    <section
      class="hero-section"
      @mouseenter="isPaused = true"
      @mouseleave="isPaused = false"
    >
      <!-- 背景层：首屏视频 + 其余 slide 图片，按 currentSlide 切换 -->
      <div class="hero-video-wrap">
        <video
          class="hero-video"
          :class="{ 'hero-bg--active': !HERO_SLIDES[currentSlide]?.bgImage }"
          autoplay
          loop
          muted
          playsinline
          :poster="heroPoster"
        >
          <source :src="heroVideo" type="video/mp4" />
        </video>
        <img
          v-for="slide in HERO_SLIDES.filter((s) => s.bgImage)"
          :key="`bg-${slide.key}`"
          class="hero-image"
          :class="{
            'hero-bg--active': slide.key === HERO_SLIDES[currentSlide]?.key,
          }"
          :src="`${baseUrl}${slide.bgImage}`"
          :alt="slide.eyebrow"
        />
        <!-- overlay 按当前背景类型分两档：
             视频背景（首屏）画面亮(≈164)，用重 overlay 保证文字对比；
             图片背景画面偏暗(81~131)，用轻 overlay 让画面透出、避免整体发黑 -->
        <div
          class="hero-overlay"
          :class="{
            'hero-overlay--image': !!HERO_SLIDES[currentSlide]?.bgImage,
          }"
        ></div>
      </div>

      <div class="hero-inner">
        <!-- 轮播文字层（共享视频背景，按 slide 切换文字与 CTA） -->
        <div class="hero-slides">
          <div
            v-for="(slide, i) in HERO_SLIDES"
            :key="slide.key"
            class="hero-slide"
            :class="{ 'hero-slide--active': i === currentSlide }"
          >
            <span class="hero-eyebrow">{{ slide.eyebrow }}</span>
            <h1 class="hero-title">{{ slide.title }}</h1>
            <p class="hero-subtitle">{{ slide.subtitle }}</p>
            <div class="hero-actions">
              <button
                class="hero-btn hero-btn--primary"
                @click="goTo(slide.ctaPrimary.route)"
              >
                {{ slide.ctaPrimary.label }}
              </button>
              <button
                class="hero-btn hero-btn--ghost"
                @click="goTo(slide.ctaGhost.route)"
              >
                {{ slide.ctaGhost.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="hero-stats">
          <div v-for="stat in HERO_STATS" :key="stat.label" class="hero-stat">
            <span class="hero-stat-value">{{ stat.value }}</span>
            <span class="hero-stat-label">{{ stat.label }}</span>
          </div>
        </div>

        <!-- 圆点导航 -->
        <div class="hero-dots">
          <button
            v-for="(slide, i) in HERO_SLIDES"
            :key="`dot-${slide.key}`"
            type="button"
            class="hero-dot"
            :class="{ 'hero-dot--active': i === currentSlide }"
            :aria-label="`切换到第 ${i + 1} 张`"
            @click="goSlide(i)"
          ></button>
        </div>
      </div>

      <!-- 左右切换箭头 -->
      <button
        type="button"
        class="hero-arrow hero-arrow--prev"
        aria-label="上一张"
        @click="prevSlide"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button
        type="button"
        class="hero-arrow hero-arrow--next"
        aria-label="下一张"
        @click="nextSlide"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <!-- Logo 墙已抽离为独立过渡区（见下方 transition-section） -->
    </section>

    <!-- ①.5 Hero → 服务过渡区（深色到浅灰渐变 + 承接文案 + logo 滚动） -->
    <section class="transition-section">
      <div class="transition-inner">
        <h2 class="transition-title">主流模型与算力厂商已接入</h2>
        <p class="transition-subtitle">
          从弹性算力到模型服务，从开源模型到 API 调用，一站式打通 AI 开发全链路
        </p>
        <div class="logo-wall-track">
          <!-- 第一排 向左滚动 -->
          <div class="logo-row">
            <div class="logo-row-mask logo-row-mask--left"></div>
            <div class="logo-row-mask logo-row-mask--right"></div>
            <div class="logo-row-scroll logo-row-scroll--left">
              <template v-for="n in 4" :key="`top-${n}`">
                <div
                  v-for="item in LOGO_WALL_TOP_ROW"
                  :key="`top-${n}-${item.name}`"
                  class="logo-item"
                >
                  <div class="logo-item-box">
                    <img
                      class="logo-item-img"
                      :src="getVendorLogo(item.logo)"
                      :alt="item.name"
                    />
                  </div>
                  <span class="logo-item-name">{{ item.name }}</span>
                </div>
              </template>
            </div>
          </div>

          <!-- 第二排 向右滚动 -->
          <div class="logo-row">
            <div class="logo-row-mask logo-row-mask--left"></div>
            <div class="logo-row-mask logo-row-mask--right"></div>
            <div class="logo-row-scroll logo-row-scroll--right">
              <template v-for="n in 4" :key="`bottom-${n}`">
                <div
                  v-for="item in LOGO_WALL_BOTTOM_ROW"
                  :key="`bottom-${n}-${item.name}`"
                  class="logo-item"
                >
                  <div class="logo-item-box">
                    <img
                      class="logo-item-img"
                      :src="getVendorLogo(item.logo)"
                      :alt="item.name"
                    />
                  </div>
                  <span class="logo-item-name">{{ item.name }}</span>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ①.6 能力叙事 Tab 层（Hero 与算力精选之间的过渡叙事） -->
    <section class="capability-section">
      <h2 class="section-title">一站式 AI 算力与模型服务</h2>
      <p class="section-desc">从弹性算力到模型调用，全链路贯通 AI 开发</p>

      <!-- Tab 按钮组 -->
      <div class="capability-tabs">
        <button
          v-for="tab in CAPABILITY_TABS"
          :key="tab.key"
          type="button"
          class="capability-tab"
          :class="{ 'capability-tab--active': tab.key === activeCapTab }"
          @click="activeCapTab = tab.key"
        >
          {{ tab.tab }}
        </button>
      </div>

      <!-- Tab 面板（左右图文） -->
      <div
        v-for="tab in CAPABILITY_TABS"
        v-show="tab.key === activeCapTab"
        :key="tab.key"
        class="capability-panel"
      >
        <div class="capability-content">
          <h3 class="capability-title">{{ tab.title }}</h3>
          <p class="capability-desc">{{ tab.desc }}</p>
          <div class="capability-points">
            <div
              v-for="point in tab.points"
              :key="point.title"
              class="capability-point"
            >
              <div class="capability-point-icon">
                <component :is="getCapabilityIcon(point.icon)" />
              </div>
              <div class="capability-point-text">
                <h4 class="capability-point-title">{{ point.title }}</h4>
                <p class="capability-point-desc">{{ point.desc }}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="capability-visual">
          <div class="capability-visual-glow"></div>
          <div class="capability-visual-icon">
            <component :is="getCapabilityIcon(tab.icon)" />
          </div>
        </div>
      </div>
    </section>

    <!-- ② 算力精选（算力市场模块） -->
    <section class="compute-section">
      <h2 class="section-title">算力精选</h2>
      <p class="section-desc">
        主流 GPU 弹性租用与裸金属独享，覆盖训练、推理全场景
      </p>

      <h3 class="subgroup-title">容器算力 · 按量计费</h3>
      <div class="compute-card-list">
        <div
          v-for="card in FEATURED_COMPUTE_CARDS"
          :key="card.id"
          class="compute-card"
          @click="goTo(card.route)"
        >
          <div class="compute-card-head">
            <div class="compute-card-title-wrap">
              <h3 class="compute-card-title">{{ card.title }}</h3>
              <span class="compute-card-gpu-badge">{{ card.gpuBadge }}</span>
            </div>
            <span class="compute-card-billing">{{ card.billingLabel }}</span>
          </div>

          <div class="compute-card-price">
            <span class="compute-price-symbol">¥</span>
            <span class="compute-price-value">{{ card.hourlyPrice }}</span>
            <span class="compute-price-unit">/小时</span>
            <span class="compute-price-monthly">
              包月 ¥{{ card.monthlyPrice }}
            </span>
          </div>

          <div class="compute-card-meta">
            <span class="compute-zone">{{ card.zone }}</span>
            <span class="compute-divider"></span>
            <span class="compute-available">
              {{ card.availableCount }} 套可租
            </span>
          </div>

          <div class="compute-card-specs">
            <div
              v-for="spec in card.specs"
              :key="spec.label"
              class="compute-spec"
            >
              <span class="compute-spec-label">{{ spec.label }}</span>
              <span class="compute-spec-value">{{ spec.value }}</span>
            </div>
          </div>

          <div class="compute-card-driver">
            驱动版本 <strong>{{ card.driverVersion }}</strong>
          </div>

          <button class="compute-card-btn" @click.stop="goTo(card.route)">
            快速购买
          </button>
        </div>
      </div>

      <h3 class="subgroup-title">裸金属服务器 · 包月独享</h3>
      <div class="compute-card-list compute-card-list--bare-metal">
        <div
          v-for="card in FEATURED_BARE_METAL_CARDS"
          :key="card.id"
          class="compute-card"
          :class="{ 'compute-card--sold-out': !card.available }"
          @click="card.available && goTo(card.route)"
        >
          <div class="compute-card-head">
            <div class="compute-card-title-wrap">
              <h3 class="compute-card-title">{{ card.title }}</h3>
              <span class="compute-card-gpu-badge">{{ card.gpuBadge }}</span>
            </div>
            <span class="compute-card-billing">{{ card.billingLabel }}</span>
          </div>

          <div class="compute-card-price">
            <span class="compute-price-symbol">¥</span>
            <span class="compute-price-value">{{
              card.monthlyPrice.toLocaleString()
            }}</span>
            <span class="compute-price-unit">/月</span>
            <span class="compute-price-monthly">
              包年 ¥{{ card.yearlyPrice.toLocaleString() }}
            </span>
          </div>

          <div class="compute-card-meta">
            <span class="compute-zone">{{ card.zone }}</span>
            <span class="compute-divider"></span>
            <span class="compute-available">
              {{ card.available ? `可租至 ${card.rentableUntil}` : '已售罄' }}
            </span>
          </div>

          <div class="compute-card-specs">
            <div
              v-for="spec in card.specs"
              :key="spec.label"
              class="compute-spec"
            >
              <span class="compute-spec-label">{{ spec.label }}</span>
              <span class="compute-spec-value">{{ spec.value }}</span>
            </div>
          </div>

          <button
            class="compute-card-btn"
            :disabled="!card.available"
            @click.stop="card.available && goTo(card.route)"
          >
            {{ card.available ? '立即租用' : '已售罄' }}
          </button>
        </div>
      </div>

      <h3 class="subgroup-title">适用场景</h3>
      <div class="scenario-card-list">
        <div
          v-for="scenario in COMPUTE_SCENARIOS"
          :key="scenario.title"
          class="scenario-card"
        >
          <div class="scenario-card-icon">
            <component :is="getScenarioIcon(scenario.icon)" />
          </div>
          <h4 class="scenario-card-title">{{ scenario.title }}</h4>
          <p class="scenario-card-desc">{{ scenario.desc }}</p>
          <div class="scenario-card-tags">
            <span
              v-for="tag in scenario.tags"
              :key="tag"
              class="scenario-tag"
              >{{ tag }}</span
            >
          </div>
        </div>
      </div>

      <div class="compute-more" @click="goTo('/portal/market?tab=container')">
        查看完整价格列表
        <svg
          class="compute-more-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </section>

    <!-- ③ MaaS 模型服务（MaaS 模块：模型 + 数据集） -->
    <section class="model-section">
      <h2 class="section-title">MaaS 模型服务</h2>
      <p class="section-desc">
        模型仓库与数据集市场，覆盖文本、视觉、语音等多模态能力
      </p>

      <h3 class="subgroup-title">开源模型</h3>
      <div class="model-card-list">
        <div
          v-for="card in FEATURED_MODEL_CARDS"
          :key="card.id"
          class="model-card"
          @click="goTo(card.route)"
        >
          <div class="model-card-head">
            <h3 class="model-card-title">{{ card.name }}</h3>
            <span class="model-card-org">{{ card.organization }}</span>
          </div>

          <div class="model-card-tags">
            <span class="model-tag">{{ card.category }}</span>
            <span class="model-tag model-tag--ghost">{{
              card.parameters
            }}</span>
            <span class="model-tag model-tag--ghost">{{ card.license }}</span>
          </div>

          <p class="model-card-desc">{{ card.description }}</p>

          <div class="model-card-stats">
            <div class="model-card-stat-item">
              <span class="model-stat-label">下载</span>
              <span class="model-stat-value">{{
                formatDownloads(card.downloads)
              }}</span>
            </div>
            <div class="model-card-stat-item">
              <span class="model-stat-label">点赞</span>
              <span class="model-stat-value">{{
                formatDownloads(card.likes)
              }}</span>
            </div>
          </div>

          <button class="model-card-btn" @click.stop="goTo(card.route)">
            体验模型
          </button>
        </div>
      </div>

      <div class="compute-more" @click="goTo('/portal/maas/model')">
        查看全部模型
        <svg
          class="compute-more-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>

      <h3 class="subgroup-title">精选数据集</h3>
      <div class="model-card-list">
        <div
          v-for="card in FEATURED_DATASET_CARDS"
          :key="card.id"
          class="model-card"
          @click="goTo(card.route)"
        >
          <div class="model-card-head">
            <h3 class="model-card-title">{{ card.name }}</h3>
            <span class="model-card-org">{{ card.organization }}</span>
          </div>

          <div class="model-card-tags">
            <span class="model-tag">{{ card.category }}</span>
            <span class="model-tag model-tag--ghost">{{ card.format }}</span>
            <span class="model-tag model-tag--ghost">{{ card.license }}</span>
          </div>

          <p class="model-card-desc">{{ card.description }}</p>

          <div class="model-card-stats">
            <div class="model-card-stat-item">
              <span class="model-stat-label">下载</span>
              <span class="model-stat-value">{{
                formatDownloads(card.downloads)
              }}</span>
            </div>
            <div class="model-card-stat-item">
              <span class="model-stat-label">大小</span>
              <span class="model-stat-value model-stat-value--sm">{{
                card.size
              }}</span>
            </div>
          </div>

          <button class="model-card-btn" @click.stop="goTo(card.route)">
            查看数据集
          </button>
        </div>
      </div>

      <div class="compute-more" @click="goTo('/portal/maas/dataset')">
        查看全部数据集
        <svg
          class="compute-more-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </section>

    <!-- ④ AI 开发模块 -->
    <section class="model-section">
      <h2 class="section-title">AI 开发</h2>
      <p class="section-desc">
        训练、微调、推理、开发机全流程工具链，一站式 AI 工程化
      </p>

      <div class="feature-card-list">
        <div
          v-for="feature in AI_DEV_FEATURES"
          :key="feature.key"
          class="feature-card"
          @click="goTo(feature.route)"
        >
          <div class="feature-card-icon">
            <component :is="getFeatureIcon(feature.icon)" />
          </div>
          <h3 class="feature-card-title">{{ feature.title }}</h3>
          <p class="feature-card-desc">{{ feature.description }}</p>
          <div class="feature-card-arrow">
            <span>查看</span>
            <svg
              class="feature-arrow-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑤ 模型 API（Token 市场模块） -->
    <section class="model-section">
      <h2 class="section-title">模型 API</h2>
      <p class="section-desc">31 个主流大模型按 Token 调用，输入输出分别计费</p>

      <div class="model-card-list">
        <div
          v-for="card in FEATURED_TOKEN_CARDS"
          :key="card.id"
          class="model-card"
          @click="goTo(card.route)"
        >
          <div class="model-card-head">
            <div class="token-card-title-wrap">
              <span class="token-vendor-logo">{{ card.vendorLogo }}</span>
              <h3 class="model-card-title">{{ card.displayName }}</h3>
            </div>
            <span class="model-card-org">{{ card.vendorName }}</span>
          </div>

          <div class="model-card-tags">
            <span class="model-tag">{{ card.categoryLabel }}</span>
            <span class="model-tag model-tag--ghost">
              {{ formatContextLength(card.contextLength) }} 上下文
            </span>
          </div>

          <p class="model-card-desc">{{ card.description }}</p>

          <div class="token-card-prices">
            <div class="token-price">
              <span class="token-price-label">输入</span>
              <span class="token-price-value">¥{{ card.inputPrice }}</span>
              <span class="token-price-unit">/百万</span>
            </div>
            <div class="token-price">
              <span class="token-price-label">输出</span>
              <span class="token-price-value">¥{{ card.outputPrice }}</span>
              <span class="token-price-unit">/百万</span>
            </div>
          </div>

          <div class="token-max-output">
            最大输出 {{ formatContextLength(card.maxOutputTokens) }} Token
          </div>

          <button class="model-card-btn" @click.stop="goTo(card.route)">
            立即调用
          </button>
        </div>
      </div>

      <div class="compute-more" @click="goTo('/portal/token-market')">
        查看全部 API 模型
        <svg
          class="compute-more-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </section>

    <!-- ⑥ 文档中心模块 -->
    <section class="model-section">
      <h2 class="section-title">文档中心</h2>
      <p class="section-desc">完整的 API 参考、接入指南与最佳实践</p>

      <div class="feature-card-list feature-card-list--3">
        <div
          v-for="feature in DOC_FEATURES"
          :key="feature.key"
          class="feature-card"
          @click="goTo(feature.route)"
        >
          <div class="feature-card-icon">
            <component :is="getFeatureIcon(feature.icon)" />
          </div>
          <h3 class="feature-card-title">{{ feature.title }}</h3>
          <p class="feature-card-desc">{{ feature.description }}</p>
          <div class="feature-card-arrow">
            <span>查看</span>
            <svg
              class="feature-arrow-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑦ 平台优势 -->
    <section class="advantage-section">
      <h2 class="section-title">平台优势</h2>
      <p class="section-desc">为什么选择 FN算网调度平台</p>

      <div class="advantage-list">
        <div v-for="adv in ADVANTAGES" :key="adv.title" class="advantage-card">
          <div class="advantage-icon">
            <component :is="getAdvantageIcon(adv.icon)" />
          </div>
          <h3 class="advantage-title">{{ adv.title }}</h3>
          <p class="advantage-desc">{{ adv.description }}</p>
        </div>
      </div>
    </section>

    <!-- ⑧ CTA -->
    <section class="cta-section">
      <div class="cta-inner">
        <h2 class="cta-title">立即注册，开启智能算力之旅</h2>
        <p class="cta-desc">
          几分钟即可接入主流 AI 模型与弹性算力，按需调用，灵活计费
        </p>
        <button class="cta-btn" @click="goTo('/portal/workspace')">
          免费注册
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.portal-home {
  position: relative;
  left: 50%;

  /* 突破 portal 容器的 max-width + padding 限制，铺满视口宽度 */
  width: 100vw;
  max-width: 100vw;
  margin-left: -50vw;
}

/* ---------- ① Hero + Logo 墙 ---------- */
.hero-section {
  position: relative;
  display: flex;
  flex-direction: column;
  height: calc(100vh + 56px);
  padding: 0;

  /* 顶进 portal-content 的 padding-top(56px)，让深色背景延伸到固定导航栏底部，
     消除滚动时 header 下方暴露的浅灰缓冲带 */
  margin-top: -56px;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(135deg, #0a1628 0%, #122a4a 50%, #0e2240 100%);
}

.hero-video-wrap {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* 视频/图片背景叠放，按 active 切换 opacity（compositor-friendly） */
.hero-video,
.hero-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0;
  transition: opacity 0.8s ease;
}

/* 图片背景原图偏暗（亮度 81~131，远低于视频 164），用 filter 提亮，
   保证图片 slide 不发黑；仅图片层提亮，视频层保持原样 */
.hero-image {
  filter: brightness(1.45) saturate(1.1) contrast(0.96);
}

.hero-bg--active {
  opacity: 1;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      to bottom,
      rgb(8 18 34 / 45%) 0%,
      rgb(8 18 34 / 35%) 50%,
      rgb(8 18 34 / 75%) 100%
    ),
    radial-gradient(
      circle at 50% 38%,
      rgb(22 119 255 / 18%) 0%,
      transparent 55%
    );
}

/* 图片背景 slide：图片本身已提供画面内容且偏暗，
   用更轻的 overlay 让画面透出，避免整体发黑；文字对比靠底部加深 + 顶部轻压 */
.hero-overlay--image {
  background:
    linear-gradient(
      to bottom,
      rgb(8 18 34 / 28%) 0%,
      rgb(8 18 34 / 12%) 45%,
      rgb(8 18 34 / 55%) 100%
    ),
    radial-gradient(
      circle at 50% 38%,
      rgb(22 119 255 / 14%) 0%,
      transparent 55%
    );
}

.hero-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 1200px;
  min-height: 0;
  padding: 80px 24px 40px;
  margin: 0 auto;
  text-align: center;
}

/* 轮播文字层：多张 slide 叠放，opacity 切换。
   min-height 需容纳最高 slide 内容（标题换行时约 360px），
   否则 absolute 的 slide 会溢出覆盖下方 stats/dots 造成重叠 */
.hero-slides {
  position: relative;
  width: 100%;
  min-height: 360px;
  margin-bottom: 24px;
}

.hero-slide {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transform: translateY(8px);
  transition:
    opacity 0.6s ease,
    transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-slide--active {
  pointer-events: auto;
  opacity: 1;
  transform: none;
}

.hero-eyebrow {
  display: inline-block;
  padding: 5px 14px;
  margin-bottom: 18px;
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  letter-spacing: 1px;
  background: rgb(22 119 255 / 28%);
  border: 1px solid rgb(22 119 255 / 45%);
  border-radius: 999px;
  backdrop-filter: blur(4px);
}

.hero-title {
  margin: 0 0 16px;
  font-size: 44px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 2px 16px rgb(0 0 0 / 45%);
}

.hero-subtitle {
  margin: 0 0 48px;
  font-size: 18px;
  color: rgb(255 255 255 / 75%);
  letter-spacing: 0.5px;
  text-shadow: 0 1px 10px rgb(0 0 0 / 55%);
}

.hero-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 56px;
  justify-content: center;
  margin-bottom: 48px;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
}

.hero-stat-value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1;
  color: #fff;
  text-shadow: 0 2px 14px rgb(0 0 0 / 45%);
}

.hero-stat-label {
  font-size: 14px;
  color: rgb(255 255 255 / 60%);
  text-shadow: 0 1px 8px rgb(0 0 0 / 55%);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

.hero-btn {
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  border-radius: 8px;
  transition: all 0.25s ease;
}

.hero-btn--primary {
  color: #fff;
  background: #1677ff;
}

.hero-btn--primary:hover {
  background: #4096ff;
  box-shadow: 0 8px 20px rgb(22 119 255 / 35%);
  transform: translateY(-2px);
}

.hero-btn--ghost {
  color: #fff;
  background: transparent;
  border: 1px solid rgb(255 255 255 / 30%);
}

.hero-btn--ghost:hover {
  background: rgb(255 255 255 / 10%);
  border-color: rgb(255 255 255 / 60%);
}

/* 圆点导航 */
.hero-dots {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  margin-top: 36px;
}

.hero-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  cursor: pointer;
  background: rgb(255 255 255 / 35%);
  border: none;
  border-radius: 999px;
  transition:
    width 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    background 0.3s ease;
}

.hero-dot--active {
  width: 24px;
  background: #fff;
}

/* 左右切换箭头 */
.hero-arrow {
  position: absolute;
  top: 50%;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: #fff;
  cursor: pointer;
  background: rgb(255 255 255 / 12%);
  border: 1px solid rgb(255 255 255 / 20%);
  border-radius: 999px;
  backdrop-filter: blur(6px);
  transform: translateY(-50%);
  transition: all 0.25s ease;
}

.hero-arrow:hover {
  background: rgb(255 255 255 / 25%);
  border-color: rgb(255 255 255 / 45%);
}

.hero-arrow svg {
  width: 20px;
  height: 20px;
}

.hero-arrow--prev {
  left: 32px;
}

.hero-arrow--next {
  right: 32px;
}

/* Hero → 服务过渡区（浅色背景 + 承接文案 + logo 滚动） */
.transition-section {
  /* 与 portal-content 一致的浅灰背景，融入页面而非独立深色带 */
  padding: 0;
  margin: 0;
  background: #f7f8fa;
}

.transition-inner {
  max-width: 1280px;
  padding: 64px 24px 80px;
  margin: 0 auto;
}

.transition-title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 600;
  color: #1a1a2e;
  text-align: center;
  letter-spacing: 1px;
}

.transition-subtitle {
  margin: 0 0 40px;
  font-size: 15px;
  color: #8c8ca0;
  text-align: center;
  letter-spacing: 0.5px;
}

.logo-wall-track {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.logo-row {
  position: relative;

  /* 顶部留白给 hover 上移 + 阴影，避免上边框/阴影被 overflow 裁切 */
  height: 116px;
  padding-top: 16px;
  overflow: hidden;
}

.logo-row-mask {
  position: absolute;
  top: 0;
  z-index: 10;
  width: 120px;
  height: 100%;
  pointer-events: none;
}

.logo-row-mask--left {
  left: 0;
  background: linear-gradient(
    to right,
    rgb(247 248 250 / 95%) 0%,
    rgb(247 248 250 / 60%) 40%,
    transparent 100%
  );
}

.logo-row-mask--right {
  right: 0;
  background: linear-gradient(
    to left,
    rgb(247 248 250 / 95%) 0%,
    rgb(247 248 250 / 60%) 40%,
    transparent 100%
  );
}

.logo-row-scroll {
  display: flex;
  width: max-content;
}

.logo-row-scroll--left {
  animation: scroll-left 40s linear infinite;
}

/* 第二排向右滚动：从 -25% 回到 0（内容复制 4 份，-25% 即一份宽） */
.logo-row-scroll--right {
  animation: scroll-right 50s linear infinite;
}

.logo-row-scroll:hover {
  animation-play-state: paused;
}

.logo-item {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: 8px;
  align-items: center;

  /* 每个 item 含末项均带右边距，保证两份拼接处间距 = 份内间距，循环无缝 */
  margin-right: 28px;
  transition: transform 0.3s ease;
}

.logo-item:hover {
  transform: translateY(-4px);
}

.logo-item-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #ececf0;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgb(16 24 40 / 6%);
  transition: all 0.3s ease;
}

.logo-item:hover .logo-item-box {
  border-color: #b3d9ff;
  box-shadow:
    0 8px 24px rgb(22 119 255 / 16%),
    0 0 0 1px rgb(22 119 255 / 20%) inset;
}

.logo-item-img {
  width: 34px;
  height: 34px;
  transition: transform 0.3s ease;
}

.logo-item:hover .logo-item-img {
  transform: scale(1.08);
}

.logo-item-name {
  font-size: 12px;
  font-weight: 500;
  color: #8c8ca0;
  letter-spacing: 0.3px;
  white-space: nowrap;
  transition: color 0.3s ease;
}

.logo-item:hover .logo-item-name {
  color: #1a1a2e;
}

/* 内容复制 4 份，滚一份宽（-25%）即无缝循环 */
@keyframes scroll-left {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-25%);
  }
}

@keyframes scroll-right {
  0% {
    transform: translateX(-25%);
  }

  100% {
    transform: translateX(0);
  }
}

/* ---------- ①.6 能力叙事 Tab 层 ---------- */

/* 复用 .model-section 的容器调性（max-width/padding/透明底），保持与上下区段一致 */
.capability-section {
  max-width: 1200px;
  padding: 64px 24px;
  margin: 0 auto;
}

.capability-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
  margin-bottom: 48px;
}

.capability-tab {
  padding: 9px 24px;
  font-size: 14px;
  font-weight: 500;
  color: #8c8ca0;
  cursor: pointer;
  background: #f4f5f7;
  border: none;
  border-radius: 999px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.capability-tab:hover {
  color: #1a1a2e;
  background: #ececf0;
}

.capability-tab--active {
  color: #fff;
  background: #1677ff;
  box-shadow: 0 4px 12px rgb(22 119 255 / 25%);
}

.capability-tab--active:hover {
  color: #fff;
  background: #1677ff;
}

.capability-panel {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 56px;
  align-items: center;
  padding: 40px;
  background: linear-gradient(180deg, #fff 0%, #fafbfd 100%);
  border: 1px solid #ececf0;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
}

.capability-title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: -0.3px;
}

.capability-desc {
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.8;
  color: #8c8ca0;
}

.capability-points {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.capability-point {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.capability-point-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  font-size: 19px;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 12px;
}

.capability-point-text {
  flex: 1;
}

.capability-point-title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
}

.capability-point-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #8c8ca0;
}

/* 右侧视觉块：大号渐变 icon + 装饰光晕（无图，用 icon 卡填充避免空） */
.capability-visual {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 260px;
}

.capability-visual-glow {
  position: absolute;
  inset: 10%;
  background: radial-gradient(
    circle at 50% 50%,
    rgb(22 119 255 / 18%) 0%,
    transparent 70%
  );
  border-radius: 50%;
}

.capability-visual-icon {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 140px;
  height: 140px;
  font-size: 64px;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 28px;
}

/* 章节标题（各展示区复用） */
.section-title {
  margin: 0 0 12px;
  font-size: 30px;
  font-weight: 700;
  color: #1a1a2e;
  text-align: center;
  letter-spacing: -0.5px;
}

.section-desc {
  margin: 0 0 48px;
  font-size: 15px;
  color: #8c8ca0;
  text-align: center;
  letter-spacing: 0.2px;
}

/* 卡组小标题（容器/裸金属、模型/数据集分组） */
.subgroup-title {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  margin: 48px 0 24px;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
  text-align: center;
  letter-spacing: 0.5px;
}

.subgroup-title::before,
.subgroup-title::after {
  width: 40px;
  height: 1px;
  content: '';
  background: linear-gradient(to right, transparent, #e8e8e8);
}

.subgroup-title::after {
  background: linear-gradient(to left, transparent, #e8e8e8);
}

/* ---------- ③④ 模型卡（MaaS / Token） ---------- */
.model-section {
  max-width: 1200px;
  padding: 64px 24px;
  margin: 0 auto;
}

.model-card-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.model-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  cursor: pointer;
  background: linear-gradient(180deg, #fff 0%, #fafbfd 100%);
  border: 1px solid #ececf0;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.model-card:hover {
  border-color: #b3d9ff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 12px 28px rgb(22 119 255 / 10%),
    0 4px 10px rgb(16 24 40 / 4%);
  transform: translateY(-3px);
}

.model-card-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.model-card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  letter-spacing: -0.2px;
  word-break: break-all;
}

.model-card-org {
  font-size: 12px;
  color: #8c8ca0;
}

.model-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.model-tag {
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 500;
  color: #1677ff;
  background: #e6f4ff;
  border-radius: 5px;
}

.model-tag--ghost {
  color: #8c8ca0;
  background: #f4f5f7;
}

/* 模型/数据集卡简介（单行省略） */
.model-card-desc {
  display: -webkit-box;
  margin: 0 0 16px;
  overflow: hidden;
  -webkit-line-clamp: 2;
  font-size: 13px;
  line-height: 1.6;
  color: #595959;
  -webkit-box-orient: vertical;
}

/* 卡片双指标区（下载+点赞 / 下载+大小） */
.model-card-stats {
  display: flex;
  gap: 24px;
  align-items: baseline;
  padding-top: 16px;
  margin-bottom: 20px;
  border-top: 1px solid #f3f3f5;
}

.model-card-stat-item {
  display: flex;
  gap: 6px;
  align-items: baseline;
}

.model-stat-label {
  font-size: 12px;
  color: #bfbfbf;
}

.model-stat-value {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #1a1a2e;
}

/* 大小等非数值指标用小字 */
.model-stat-value--sm {
  font-size: 15px;
  font-weight: 600;
}

.model-card-btn {
  width: 100%;
  padding: 10px;
  margin-top: auto;
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
  cursor: pointer;
  background: transparent;
  border: 1px solid #e6e8eb;
  border-radius: 9px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.model-card-btn:hover {
  color: #fff;
  background: #1677ff;
  border-color: #1677ff;
  box-shadow: 0 4px 12px rgb(22 119 255 / 22%);
}

/* Token 卡片专属 */
.token-card-title-wrap {
  display: flex;
  gap: 8px;
  align-items: center;
}

.token-vendor-logo {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 6px;
  box-shadow: 0 2px 6px rgb(22 119 255 / 25%);
}

.token-card-prices {
  display: flex;
  gap: 20px;
  padding-top: 16px;
  margin-bottom: 20px;
  border-top: 1px solid #f3f3f5;
}

.token-price {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.token-price-label {
  font-size: 12px;
  color: #bfbfbf;
}

.token-price-value {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #1677ff;
}

.token-price-unit {
  font-size: 11px;
  color: #bfbfbf;
}

/* Token 最大输出标记 */
.token-max-output {
  margin-bottom: 20px;
  font-size: 12px;
  color: #8c8ca0;
}

/* ---------- ⑤⑥ 特性卡（AI开发 / 文档） ---------- */
.feature-card-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.feature-card-list--3 {
  grid-template-columns: repeat(3, 1fr);
}

.feature-card {
  display: flex;
  flex-direction: column;
  padding: 28px 24px;
  cursor: pointer;
  background: linear-gradient(180deg, #fff 0%, #fafbfd 100%);
  border: 1px solid #ececf0;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.feature-card:hover {
  border-color: #b3d9ff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 12px 28px rgb(22 119 255 / 10%),
    0 4px 10px rgb(16 24 40 / 4%);
  transform: translateY(-3px);
}

.feature-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
  font-size: 22px;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 12px;
}

.feature-card-title {
  margin: 0 0 10px;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a2e;
}

.feature-card-desc {
  flex: 1;
  margin: 0 0 20px;
  font-size: 13px;
  line-height: 1.7;
  color: #8c8ca0;
}

.feature-card-arrow {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 13px;
  color: #d9d9d9;
  transition: color 0.25s ease;
}

.feature-arrow-icon {
  width: 15px;
  height: 15px;
  transition: transform 0.25s ease;
}

.feature-card:hover .feature-card-arrow {
  color: #1677ff;
}

.feature-card:hover .feature-arrow-icon {
  transform: translateX(4px);
}

/* ---------- ③ 算力精选 ---------- */
.compute-section {
  max-width: 1200px;
  padding: 64px 24px;
  margin: 0 auto;
}

.compute-card-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* 裸金属卡组：3 张代表卡（H100/A100/L40S），与容器卡组同样的 3 列网格 */
.compute-card-list--bare-metal {
  grid-template-columns: repeat(3, 1fr);
}

.compute-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  cursor: pointer;
  background: linear-gradient(180deg, #fff 0%, #fafbfd 100%);
  border: 1px solid #ececf0;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.compute-card:hover {
  border-color: #b3d9ff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 12px 28px rgb(22 119 255 / 10%),
    0 4px 10px rgb(16 24 40 / 4%);
  transform: translateY(-3px);
}

/* 售罄态：半透明 + 禁止上浮 */
.compute-card--sold-out {
  cursor: not-allowed;
  opacity: 0.6;
}

.compute-card--sold-out:hover {
  border-color: #f0f0f0;
  box-shadow: none;
  transform: none;
}

.compute-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.compute-card-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.compute-card-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a2e;
}

.compute-card-gpu-badge {
  align-self: flex-start;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #1677ff;
  background: #e6f4ff;
  border-radius: 4px;
}

.compute-card-billing {
  flex-shrink: 0;
  padding: 3px 10px;
  font-size: 12px;
  color: #52c41a;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
}

.compute-card-price {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: baseline;
  margin-bottom: 14px;
}

.compute-price-symbol {
  font-size: 16px;
  font-weight: 600;
  color: #1677ff;
}

.compute-price-value {
  font-size: 32px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: #1677ff;
}

.compute-price-unit {
  font-size: 13px;
  color: #8c8ca0;
}

.compute-price-monthly {
  margin-left: auto;
  font-size: 12px;
  color: #bfbfbf;
}

.compute-card-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px dashed #f0f0f0;
}

.compute-zone {
  font-size: 13px;
  color: #1a1a2e;
}

.compute-divider {
  width: 1px;
  height: 12px;
  background: #e8e8e8;
}

.compute-available {
  font-size: 13px;
  color: #8c8ca0;
}

.compute-card-specs {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.compute-spec {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.compute-spec-label {
  font-size: 12px;
  color: #bfbfbf;
}

.compute-spec-value {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
}

.compute-card-driver {
  margin-bottom: 20px;
  font-size: 12px;
  color: #8c8ca0;
}

.compute-card-driver strong {
  font-weight: 500;
  color: #555;
}

.compute-card-btn {
  width: 100%;
  padding: 10px;
  margin-top: auto;
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
  cursor: pointer;
  background: transparent;
  border: 1px solid #e6e8eb;
  border-radius: 9px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.compute-card-btn:hover {
  color: #fff;
  background: #1677ff;
  border-color: #1677ff;
  box-shadow: 0 4px 12px rgb(22 119 255 / 22%);
}

.compute-card-btn:disabled {
  color: #bfbfbf;
  cursor: not-allowed;
  background: #f5f5f5;
  border-color: #d9d9d9;
}

.compute-card-btn:disabled:hover {
  color: #bfbfbf;
  background: #f5f5f5;
  border-color: #d9d9d9;
}

/* 算力适用场景卡（浅蓝底，3 张） */
.scenario-card-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 8px;
}

.scenario-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  background: #eff7fe;
  border: 1px solid #d6e8ff;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.scenario-card:hover {
  border-color: #b3d9ff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 12px 28px rgb(22 119 255 / 10%),
    0 4px 10px rgb(16 24 40 / 4%);
  transform: translateY(-3px);
}

.scenario-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 16px;
  font-size: 21px;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 12px;
}

.scenario-card-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.scenario-card-desc {
  flex: 1;
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.7;
  color: #595959;
}

.scenario-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.scenario-tag {
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 500;
  color: #1677ff;
  background: #d6e8ff;
  border-radius: 5px;
}

.compute-more {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;
  margin-top: 32px;
  font-size: 14px;
  color: #1677ff;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.compute-more:hover {
  opacity: 0.8;
}

.compute-more-icon {
  width: 16px;
  height: 16px;
}

/* ---------- ④ 平台优势 ---------- */
.advantage-section {
  max-width: 1200px;
  padding: 64px 24px 80px;
  margin: 0 auto;
}

.advantage-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.advantage-card {
  padding: 36px 28px;
  text-align: center;
  background: linear-gradient(180deg, #fff 0%, #fafbfd 100%);
  border: 1px solid #ececf0;
  border-radius: 14px;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 1px 2px rgb(16 24 40 / 3%),
    0 1px 3px rgb(16 24 40 / 2%);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.advantage-card:hover {
  border-color: #b3d9ff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 60%),
    0 12px 28px rgb(22 119 255 / 10%),
    0 4px 10px rgb(16 24 40 / 4%);
  transform: translateY(-3px);
}

.advantage-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin: 0 auto 20px;
  font-size: 26px;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
  border-radius: 14px;
}

.advantage-title {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
}

.advantage-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #8c8ca0;
}

/* ---------- ④ CTA ---------- */
.cta-section {
  padding: 64px 24px;

  /* 顶部深蓝、底部过渡到页脚色 #1a1a2e，消除与页脚接缝的色差 */
  background: linear-gradient(180deg, #0a1628 0%, #122a4a 55%, #1a1a2e 100%);
}

.cta-inner {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.cta-title {
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.cta-desc {
  margin: 0 0 32px;
  font-size: 15px;
  color: rgb(255 255 255 / 65%);
}

.cta-btn {
  padding: 12px 40px;
  font-size: 15px;
  font-weight: 500;
  color: #fff;
  cursor: pointer;
  background: #1677ff;
  border: none;
  border-radius: 8px;
  transition: all 0.25s ease;
}

.cta-btn:hover {
  background: #4096ff;
  box-shadow: 0 8px 20px rgb(22 119 255 / 35%);
  transform: translateY(-2px);
}

/* ---------- 响应式 ---------- */
@media (width <= 768px) {
  .hero-title {
    font-size: 30px;
  }

  .hero-subtitle {
    font-size: 15px;
  }

  .hero-stats {
    gap: 28px;
  }

  .hero-stat-value {
    font-size: 28px;
  }

  .hero-slides {
    min-height: 320px;
  }

  .hero-arrow {
    width: 36px;
    height: 36px;
  }

  .hero-arrow--prev {
    left: 12px;
  }

  .hero-arrow--next {
    right: 12px;
  }

  .hero-dots {
    margin-top: 28px;
  }

  .model-card-list {
    grid-template-columns: repeat(2, 1fr);
  }

  .feature-card-list,
  .feature-card-list--3 {
    grid-template-columns: repeat(2, 1fr);
  }

  .advantage-list {
    grid-template-columns: 1fr;
  }

  .compute-card-list {
    grid-template-columns: 1fr;
  }

  .scenario-card-list {
    grid-template-columns: 1fr;
  }

  .capability-panel {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 28px;
  }

  .capability-visual {
    min-height: 200px;
  }

  .capability-visual-icon {
    width: 110px;
    height: 110px;
    font-size: 50px;
    border-radius: 26px;
  }
}

@media (width <= 480px) {
  .model-card-list,
  .feature-card-list,
  .feature-card-list--3 {
    grid-template-columns: 1fr;
  }
}
</style>
