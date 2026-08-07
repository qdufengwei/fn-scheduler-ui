# Implementation Plan: 配置平台自有资源

**Branch**: `005-bind-platform-resource` | **Date**: 2026-08-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-bind-platform-resource/spec.md`

## Summary

实现上架管理页「配置平台自有资源」功能：运营点击按钮打开 Drawer，选择"全部匹配节点"或"指定节点子集"模式，在指定模式下勾选节点并保存，产品库存只从选中节点计算。涉及数据模型扩展（`boundNodeIds` 字段）、库存计算函数改造、新建 Drawer 组件。

## Technical Context

**Language/Version**: TypeScript 5.x + Vue 3 (Composition API)

**Primary Dependencies**: Vue 3、Ant Design Vue 4.x、Pinia、Vben Admin 5.x

**Storage**: N/A（静态原型，mock 数据存在模块级数组，刷新重置）

**Testing**: Vitest（项目已有）、Vue Test Utils

**Target Platform**: Web（Chrome/Firefox/Safari）

**Project Type**: 前端原型（Vue SPA，无后端 API）

**Performance Goals**: Drawer 打开 < 200ms，表格渲染流畅（节点数 < 100）

**Constraints**: 静态原型约束（不调用后端 API，数据变更存在前端内存）

**Scale/Scope**: 1 个新 Drawer 组件 + 2 个 mock 函数改动 + 1 个现有页面改造

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution 文件为未填模板，跳过 constitution gates 检查。

**项目特定约束**（来自 CLAUDE.md 和 ECC rules）：

- ✅ 无 Local Storage（数据存在 mock 模块级数组）
- ✅ 无国际化（中文硬编码）
- ✅ Drawer 用于表单流程（符合确认交互规范）
- ✅ 不可变更新（`MOCK_PRODUCTS[idx] = { ...current, ... }`）
- ✅ 遵循 Vben lint 规则（oxlint + typecheck 双 0 错误）

## Project Structure

### Documentation (this feature)

```text
specs/005-bind-platform-resource/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (UI contract)
│   └── ui-contract.md
├── checklists/          # Quality checklists
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
apps/web-antd/src/
├── mock/
│   ├── product.ts           # 改：ProductInfo 加 boundNodeIds、setProductBoundNodes、productStock 改造
│   └── node.ts              # 改：加 nodesByClusterAndModel 辅助函数
├── views/
│   └── billing/
│       └── shelf/
│           ├── index.vue                 # 改：替换占位逻辑，挂载 Drawer
│           └── BindResourceDrawer.vue    # 新：配置平台自有资源 Drawer
└── components/
    └── business/
        └── list-page-layout.vue          # 不变（已复用）
```

**Structure Decision**: 在 `billing/shelf/` 目录下新建 `BindResourceDrawer.vue`，与 `index.vue` 同级，遵循项目已有的 Drawer 组件模式（参考 `CreateInstanceDrawer.vue`）。Mock 改动集中在 `product.ts` 和 `node.ts`。

## Complexity Tracking

无 constitution violations，无需填写。

## Phase 0: Research

### Q1: Drawer 内"全部/指定"模式切换交互细节？

**决策**: 使用 Radio.Group 切换，默认选中"全部匹配节点"。

- 选择"全部匹配节点"：表格隐藏，`boundNodeIds` 保持为空数组
- 选择"指定节点子集"：显示带 rowSelection 的 Table，支持多选

**理由**: 避免用户对"空选=全部"产生歧义，Radio.Group 显式表达两种互斥模式。

**备选方案**:

- 直接显示表格，空选=全部 → 拒绝，语义模糊
- 用 Switch 开关切换 → 拒绝，Switch 更适合单一布尔值，不如 Radio 显式

### Q2: 节点匹配逻辑细节？

**决策**: 沿用现有 `productStock` 的匹配逻辑：

- 产品通过 `specId` 获取规格，规格含 `gpuModel` 和 `mode`
- `mode = '整机'` → 匹配 `resourceType = '裸金属'` 的节点
- `mode ≠ '整机'` → 匹配 `resourceType = '容器'` 的节点
- 额外条件：`clusterId` 一致、`gpuModel` 一致

**理由**: 复用现有逻辑，降低改动范围。

### Q3: 库存刷新时机？

**决策**: Drawer 保存成功后，emit `saved` 事件，父组件 `index.vue` 重新读取 `MOCK_PRODUCTS` 并刷新 `rows`，表格重新渲染，`stockText → productStock` 自动计算新库存。

**理由**: 符合 Vue 响应式模式，最小化改动。

### Q4: 裸金属产品的特殊处理？

**决策**: 裸金属产品（整机模式）库存按"台"计算，每台节点库存为 0 或 1。Drawer 表格列展示适配：

- 总GPU/已分配 → 改为"总GPU"（裸金属不展示已分配，因为整机独占）
- 可用 → 显示"可租/已租"（基于 `allocationType` 判断）

**理由**: 与现有 `productStock` 裸金属逻辑一致。

## Phase 1: Design

详见 [data-model.md](./data-model.md)、[contracts/ui-contract.md](./contracts/ui-contract.md)、[quickstart.md](./quickstart.md)。
