# Tasks: 资源总览页面字段对齐

**Input**: Design documents from `/specs/004-resource-overview-field-align/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/ui-contract.md

**Tests**: 未明确要求测试，原型项目仅类型检查。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Mock 层文案变更)

**Purpose**: 修改 mock 层状态文案，为所有用户故事提供基础

**⚠️ CRITICAL**: 所有用户故事依赖此阶段完成

- [x] T001 在 `apps/web-antd/src/mock/user-resource.ts` 将 `ResourceUseStatus` 类型从 `'空闲' | '使用中'` 改为 `'空闲' | '已占用'`
- [x] T002 在 `apps/web-antd/src/mock/user-resource.ts` 将所有 mock 数据的 `useStatus: '使用中'` 改为 `useStatus: '已占用'`
- [x] T003 在 `apps/web-antd/src/mock/user-resource.ts` 修改 `markResourceInUse` 函数，将状态设为 `'已占用'`

**Checkpoint**: Mock 层文案统一为「空闲/已占用」

---

## Phase 2: User Story 1 - 规格字段完整展示 (Priority: P1) 🎯 MVP

**Goal**: 规格列展示 6 项配置，格式为"总量 (单卡规格 x 卡数)"，每项独立成行

**Independent Test**: 打开资源总览，验证规格列展示 GPU卡数/显存/CPU/内存/系统盘/数据盘 6 项，格式正确

### Implementation for User Story 1

- [x] T004 [US1] 在 `apps/web-antd/src/views/computing-service/resource-overview/index.vue` 导入 `specOf` 或 `MOCK_SPECS` 查询函数（从 `#/mock/spec`）
- [x] T005 [US1] 在 index.vue 新增 `specOfResource(r)` 辅助函数，通过 `r.specId` 查询对应 SpecInfo
- [x] T006 [US1] 重写 `specSummary` 函数，生成 6 项规格文本，每项格式为"总量 (单卡规格 x 卡数)"并独立成行
- [x] T007 [US1] 在规格列模板中用 `<div class="text-xs leading-relaxed">` 包裹，确保每项独立成行展示

**Checkpoint**: 规格字段完整展示

---

## Phase 3: User Story 2 - 使用状态文案对齐 (Priority: P2)

**Goal**: 状态标签显示"空闲/已占用"

**Independent Test**: 查看资源列表，验证状态标签文案

### Implementation for User Story 2

- [x] T008 [US2] 在 `apps/web-antd/src/views/computing-service/resource-overview/index.vue` 更新状态标签颜色逻辑：`useStatus === '空闲'` 为 default，`'已占用'` 为 processing
- [x] T009 [US2] 在 `apps/web-antd/src/views/computing-service/resource-overview/CreateInstanceDrawer.vue` 同步状态文案引用（如有）

**Checkpoint**: 状态文案对齐

---

## Phase 4: User Story 3 - 筛选与工具栏对齐 (Priority: P2)

**Goal**: 筛选项改为"资源名称"+"资源状态"，工具栏增加"租用新资源"按钮

**Independent Test**: 查看筛选区和工具栏，验证筛选项和按钮

### Implementation for User Story 3

- [x] T010 [US3] 在 index.vue 将筛选输入框 placeholder 从"资源ID/名称"改为"请输入资源名称"
- [x] T011 [US3] 在 index.vue 将筛选下拉框从"付费方式"改为"资源状态"，选项改为"空闲"/"已占用"
- [x] T012 [US3] 在 index.vue 修改 `filters` 状态和 `filteredRows` 逻辑，`billingMode` 改为 `useStatus` 筛选
- [x] T013 [US3] 在 index.vue 的 ListPageLayout 工具栏插槽添加"租用新资源"按钮，点击 `router.push('/portal/market')`

**Checkpoint**: 筛选与工具栏对齐

---

## Phase 5: User Story 4 - 操作列交互对齐 (Priority: P2)

**Goal**: 已占用资源的"创建实例"按钮显示但 disabled

**Independent Test**: 查看已占用资源操作列，验证创建实例按钮 disabled

### Implementation for User Story 4

- [x] T014 [US4] 在 index.vue 修改"创建实例"按钮：从 `v-if="useStatus === '空闲'"` 改为始终显示，`disabled` 绑定 `useStatus === '已占用'`
- [x] T015 [US4] 在 index.vue 更新"删除"按钮逻辑：已占用时 disabled + Tooltip 提示（文案同步为"已占用"）

**Checkpoint**: 操作列交互对齐

---

## Phase 6: User Story 5 - 时间字段命名对齐 (Priority: P3)

**Goal**: 时间列名从"购买时间"改为"下单时间"

**Independent Test**: 查看列表表头，验证列名

### Implementation for User Story 5

- [x] T016 [US5] 在 index.vue 将 columns 中时间列 `title` 从"购买时间"改为"下单时间"
- [x] T017 [US5] 在 `apps/web-antd/src/views/computing-service/resource-overview/ResourceDetailDrawer.vue` 将详情字段"购买时间"改为"下单时间"

**Checkpoint**: 时间字段命名对齐

---

## Phase 7: Polish & Validation

**Purpose**: 详情抽屉字段补全和最终验证

- [x] T018 [P] 在 `ResourceDetailDrawer.vue` 补充详情字段：系统盘、数据盘（通过 specId 查询规格）
- [x] T019 运行类型检查 `npx pnpm@10 -F @vben/web-antd run typecheck` 确保 0 错误
- [x] T020 验证 quickstart.md 中 6 个场景全部通过

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: 无依赖，立即开始
- **User Stories (Phase 2-6)**: 全部依赖 Phase 1 完成
- **Polish (Phase 7)**: 依赖所有用户故事完成

### User Story Dependencies

- **US1 (P1)**: 可在 Phase 1 完成后立即开始
- **US2 (P2)**: 依赖 Phase 1（状态文案）
- **US3 (P2)**: 依赖 Phase 1（状态选项）
- **US4 (P2)**: 依赖 Phase 1（状态文案）
- **US5 (P3)**: 独立，可与 others 并行

### Parallel Opportunities

- T001, T002, T003 同文件顺序执行
- US1-US5 主要在 index.vue 同文件，需顺序执行避免冲突
- T018 可与其他任务并行（独立文件）

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational（状态文案变更）
2. Complete Phase 2: User Story 1（规格字段完整展示）
3. **STOP and VALIDATE**: 验证规格列展示 6 项配置
4. 可选择立即部署/演示

### Incremental Delivery

1. Phase 1 → Mock 层文案统一
2. Phase 2 → 规格字段完整（MVP）
3. Phase 3 → 状态文案对齐
4. Phase 4 → 筛选与工具栏
5. Phase 5 → 操作列交互
6. Phase 6 → 时间命名
7. Phase 7 → 详情补全与验证

---

## Notes

- [P] tasks = 不同文件或无依赖
- [Story] label = 任务归属的用户故事
- 原型项目，无后端调用，仅更新前端 mock 数据
- 每个任务完成后提交代码
- 在任何 checkpoint 可暂停验证
