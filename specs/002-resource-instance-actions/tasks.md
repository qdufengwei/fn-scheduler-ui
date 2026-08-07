# Tasks: 资源总览操作列交互

**Input**: Design documents from `/specs/002-resource-instance-actions/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/ui-contract.md

**Tests**: 未明确要求测试，原型项目仅类型检查。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Mock 层增强)

**Purpose**: 在 mock 层添加资源状态变更和实例创建函数，为所有用户故事提供基础

**⚠️ CRITICAL**: 所有用户故事依赖此阶段完成

- [x] T001 在 `apps/web-antd/src/mock/user-resource.ts` 添加 `markResourceInUse(id)` 函数（将资源状态变为「使用中」）
- [x] T002 在 `apps/web-antd/src/mock/instance.ts` 添加 `createInstanceFromResource(resource)` 函数（根据资源创建实例记录）
- [x] T003 在 `apps/web-antd/src/mock/user-resource.ts` 添加 `deleteResource(id)` 函数（从列表移除资源）

**Checkpoint**: Mock 层函数就绪，可开始 UI 层实现

---

## Phase 2: User Story 1 - 从空闲资源创建实例 (Priority: P1) 🎯 MVP

**Goal**: 点击「创建实例」按钮弹出抽屉，填写表单后创建实例并跳转

**Independent Test**: 选中空闲资源，点击创建实例，填写名称后确认，验证状态变为「使用中」且实例出现在列表

### Implementation for User Story 1

- [x] T004 [P] [US1] 创建 `apps/web-antd/src/views/computing-service/resource-overview/CreateInstanceDrawer.vue` 抽屉组件
- [x] T005 [US1] 在抽屉中展示资源规格信息（GPU型号、卡数、显存、CPU、内存，只读）
- [x] T006 [US1] 在抽屉中添加实例名称输入框（必填）和镜像选择下拉（可选）
- [x] T007 [US1] 实现「确认创建」逻辑：调用 `markResourceInUse` 和 `createInstanceFromResource`
- [x] T008 [US1] 创建成功后显示提示并跳转到实例列表页（`router.push('/user-resource/container-instance')`）
- [x] T009 [US1] 在 `index.vue` 中引入抽屉组件，添加状态控制（`createDrawerOpen`、`selectedResource`）

**Checkpoint**: 创建实例流程完整可用

---

## Phase 3: User Story 2 - 查看资源详情 (Priority: P2)

**Goal**: 点击「详情」按钮弹出抽屉，显示资源完整信息

**Independent Test**: 点击任意资源的「详情」按钮，验证抽屉显示所有字段

### Implementation for User Story 2

- [x] T010 [P] [US2] 创建 `apps/web-antd/src/views/computing-service/resource-overview/ResourceDetailDrawer.vue` 抽屉组件
- [x] T011 [US2] 在抽屉中展示字段：资源ID、GPU型号/卡数/显存、CPU/内存、驱动版本、所属集群、使用状态、计费方式、运行时长、购买时间、到期时间
- [x] T012 [US2] 在 `index.vue` 中引入详情抽屉组件，添加状态控制
- [x] T013 [US2] 为「详情」按钮添加点击事件，打开抽屉并传入当前资源数据

**Checkpoint**: 详情抽屉完整可用

---

## Phase 4: User Story 3 - 删除空闲资源 (Priority: P3)

**Goal**: 点击「删除」按钮弹出二次确认，确认后资源从列表移除

**Independent Test**: 选中空闲资源，点击删除，确认后验证资源从列表消失

### Implementation for User Story 3

- [x] T014 [US3] 为「删除」按钮添加 Popconfirm 二次确认（文案：「确认删除该资源？删除后回到市场可售」）
- [x] T015 [US3] 实现 `deleteResource` 函数调用 mock 层的 `deleteResource(id)` 并更新本地列表
- [x] T016 [US3] 添加删除成功提示 `showNotify('资源已删除，回到市场可售')`

**Checkpoint**: 删除资源流程完整可用

---

## Phase 5: Polish & Edge Cases

**Purpose**: 边缘情况处理和按钮状态控制

- [x] T017 [P] 为「创建实例」按钮添加状态控制：仅空闲状态显示（`v-if="record.useStatus === '空闲'"`）
- [x] T018 [P] 为「删除」按钮添加状态控制：使用中状态禁用 + Tooltip 提示「使用中的资源无法删除，请先停止实例」
- [x] T019 [P] 在创建实例抽屉中添加集群离线检查：集群离线时禁用确认按钮并显示提示
- [x] T020 运行类型检查 `pnpm -F @vben/web-antd run typecheck` 确保 0 错误
- [x] T021 验证 quickstart.md 中 5 个场景全部通过

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: 无依赖，立即开始
- **User Stories (Phase 2-4)**: 全部依赖 Phase 1 完成
- **Polish (Phase 5)**: 依赖所有用户故事完成

### User Story Dependencies

- **US1 (P1)**: 可在 Phase 1 完成后立即开始
- **US2 (P2)**: 可与 US1 并行（独立新文件）
- **US3 (P3)**: 依赖 Phase 1，修改同一文件

### Parallel Opportunities

- T001, T002, T003 可并行（不同文件）
- T004, T010 可并行（独立新文件）
- T017, T018, T019 可并行（不同边缘情况）

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational
2. Complete Phase 2: User Story 1 (创建实例)
3. **STOP and VALIDATE**: 验证创建实例后资源状态正确变更
4. 可选择立即部署/演示

### Incremental Delivery

1. Phase 1 → Mock 层就绪
2. Phase 2 → 创建实例可用（MVP）
3. Phase 3 → 详情抽屉可用
4. Phase 4 → 删除资源可用
5. Phase 5 → 边缘情况处理完毕

---

## Notes

- [P] tasks = 不同文件或无依赖
- [Story] label = 任务归属的用户故事
- 原型项目，无后端调用，仅更新前端 mock 数据
- 每个任务完成后提交代码
- 在任何 checkpoint 可暂停验证
