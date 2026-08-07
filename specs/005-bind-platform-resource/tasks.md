# Tasks: 配置平台自有资源

**Input**: Design documents from `/specs/005-bind-platform-resource/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: 未明确要求测试，不生成测试任务。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Path Conventions

- **Project type**: Vue 3 前端原型（monorepo）
- **Mock data**: `apps/web-antd/src/mock/`
- **Views**: `apps/web-antd/src/views/`

---

## Phase 1: Setup (数据模型扩展)

**Purpose**: 扩展现有数据模型，为功能实现做准备

- [X] T001 扩展 ProductInfo 接口添加 boundNodeIds 字段在 apps/web-antd/src/mock/product.ts
- [X] T002 给 MOCK_PRODUCTS 现有 7 条数据补 boundNodeIds: [] 初始值在 apps/web-antd/src/mock/product.ts
- [X] T003 [P] 新增 nodesByClusterAndModel 辅助函数在 apps/web-antd/src/mock/node.ts

---

## Phase 2: Foundational (库存计算改造)

**Purpose**: 改造库存计算函数，使其支持节点子集过滤

**⚠️ CRITICAL**: 此阶段完成后才能进行 Drawer UI 实现

- [X] T004 改造 productStock 函数支持 boundNodeIds 过滤在 apps/web-antd/src/mock/product.ts
- [X] T005 新增 setProductBoundNodes 变更函数（不可变更新）在 apps/web-antd/src/mock/product.ts

**Checkpoint**: 数据模型和库存计算改造完成，Drawer 可以开始实现

---

## Phase 3: User Story 1 - 配置产品关联节点 (Priority: P1) 🎯 MVP

**Goal**: 运营点击「配置平台自有资源」按钮打开 Drawer，勾选节点并保存，产品库存只从选中节点计算

**Independent Test**: 打开上架管理页，点击某产品的配置按钮，勾选节点保存后，列表中该产品的「已用/总数」数值变化

### Implementation for User Story 1

- [X] T006 [US1] 新建 BindResourceDrawer.vue 组件骨架在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T007 [US1] 实现 Drawer 顶部产品上下文信息条（产品名称/集群/GPU型号/模式）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T008 [US1] 实现节点候选列表查询逻辑（调用 nodesByClusterAndModel）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T009 [US1] 实现节点表格（columns: 节点名称/IP/GPU型号/可用/状态）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T010 [US1] 实现表格 rowSelection 多选功能在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T011 [US1] 实现保存逻辑（调用 setProductBoundNodes，emit saved）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T012 [US1] 在 shelf/index.vue 中引入 BindResourceDrawer 组件
- [X] T013 [US1] 替换 configPlatformResource 占位逻辑为打开 Drawer 在 apps/web-antd/src/views/billing/shelf/index.vue
- [X] T014 [US1] 实现保存后刷新列表库存显示（handleBindSaved）在 apps/web-antd/src/views/billing/shelf/index.vue

**Checkpoint**: User Story 1 完成，可以配置节点并看到库存变化

---

## Phase 4: User Story 2 - 切换全部/指定模式 (Priority: P2)

**Goal**: 运营可以在"全部匹配节点"和"指定节点子集"两种模式间切换，避免歧义

**Independent Test**: 打开 Drawer，切换 Radio 从"全部"到"指定"，表格显示；切回"全部"，表格隐藏

### Implementation for User Story 2

- [X] T015 [US2] 添加 Radio.Group 模式切换（"全部匹配节点"/"指定节点子集"）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T016 [US2] 实现模式切换时表格显示/隐藏逻辑在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T017 [US2] 实现"指定节点子集"但未勾选任何节点时的校验警告在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T018 [US2] 实现打开 Drawer 时根据 boundNodeIds 初始化模式和选中状态在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue

**Checkpoint**: User Story 2 完成，两种模式切换流畅无歧义

---

## Phase 5: Polish & Edge Cases

**Purpose**: 边界场景处理和代码质量

- [X] T019 实现无匹配节点时的空状态提示在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T020 适配裸金属产品表格列（总GPU/可用列展示调整）在 apps/web-antd/src/views/billing/shelf/BindResourceDrawer.vue
- [X] T021 [P] 运行 oxlint 检查所有改动文件
- [X] T022 [P] 运行 typecheck 确认类型正确

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS Drawer implementation
- **User Story 1 (Phase 3)**: Depends on Foundational phase completion
- **User Story 2 (Phase 4)**: Depends on User Story 1 (extends Drawer with mode toggle)
- **Polish (Phase 5)**: Depends on all user stories complete

### Within Each User Story

- Drawer 组件骨架先创建
- 组件内逻辑按功能分步实现
- 父组件集成在 Drawer 完成后

### Parallel Opportunities

- T001, T002, T003 可并行（不同文件或不同位置）
- T021, T022 可并行（不同检查工具）

---

## Parallel Example: Phase 1 Setup

```bash
# 可并行执行：
Task: "扩展 ProductInfo 接口添加 boundNodeIds 字段在 apps/web-antd/src/mock/product.ts"
Task: "新增 nodesByClusterAndModel 辅助函数在 apps/web-antd/src/mock/node.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: 运行 quickstart.md 场景 1-2 验证
5. 可交付基础功能

### Incremental Delivery

1. Setup + Foundational → 数据模型就绪
2. User Story 1 → 节点配置功能可用 → **MVP!**
3. User Story 2 → 模式切换更友好 → 体验提升
4. Polish → 边界场景完善 → 生产就绪

---

## Notes

- 项目是前端原型，不涉及后端 API
- Mock 数据变更通过模块级数组修改，刷新后重置
- 遵循 Vben lint 规则，完成后需 oxlint + typecheck 双 0 错误
- 不可变更新模式（`{ ...current, boundNodeIds: [...] }`）
