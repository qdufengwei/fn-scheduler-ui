# Tasks: 容器实例操作列增强

**Input**: Design documents from `/specs/003-container-instance-operations/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/ui-contract.md

**Tests**: 未明确要求测试，原型项目仅类型检查。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Mock 层增强)

**Purpose**: 在 mock 层添加状态变更函数，为所有用户故事提供基础

**⚠️ CRITICAL**: 所有用户故事依赖此阶段完成

- [ ] T001 在 `apps/web-antd/src/mock/instance.ts` 添加 `stopInstance(id)` 函数
- [ ] T002 在 `apps/web-antd/src/mock/instance.ts` 添加 `startInstance(id)` 函数
- [ ] T003 在 `apps/web-antd/src/mock/instance.ts` 添加 `restartInstance(id)` 函数

**Checkpoint**: Mock 层状态变更函数就绪，可开始 UI 层实现

---

## Phase 2: User Story 1 - 运行中实例操作 (Priority: P1) 🎯 MVP

**Goal**: 运行中实例显示「详情」「停止」「创建任务」按钮，停止需二次确认

**Independent Test**: 选中运行中实例，验证操作列按钮正确，点击停止后状态变为「已停止」

### Implementation for User Story 1

- [ ] T004 [US1] 在 `apps/web-antd/src/views/computing-service/container-instance/index.vue` 导入 Popconfirm 组件
- [ ] T005 [US1] 在操作列模板中，为运行中实例的「停止」按钮添加 Popconfirm 二次确认
- [ ] T006 [US1] 修改 `stopInstance` 函数调用 mock 层的 `stopInstance(id)` 并更新本地状态
- [ ] T007 [US1] 验证「创建任务」按钮点击后跳转到任务创建页（router.push）

**Checkpoint**: 运行中实例的停止操作完整可用

---

## Phase 3: User Story 2 - 已停止实例操作 (Priority: P2)

**Goal**: 已停止实例显示「详情」「启动」按钮，启动无二次确认

**Independent Test**: 选中已停止实例，点击启动后状态变为「运行中」

### Implementation for User Story 2

- [ ] T008 [US2] 在操作列模板中，为已停止状态添加「启动」按钮（`v-if="record.status === '已停止'"`）
- [ ] T009 [US2] 实现 `startInstance` 函数调用 mock 层的 `startInstance(id)` 并更新本地状态
- [ ] T010 [US2] 添加启动成功提示 `showNotify('实例已启动')`

**Checkpoint**: 已停止实例可正常启动

---

## Phase 4: User Story 3 - 异常实例操作 (Priority: P3)

**Goal**: 异常实例显示「详情」「重启」按钮，重启需二次确认

**Independent Test**: 选中异常实例，点击重启确认后状态变为「运行中」

### Implementation for User Story 3

- [ ] T011 [US3] 在操作列模板中，为异常状态添加「重启」按钮
- [ ] T012 [US3] 为「重启」按钮添加 Popconfirm 二次确认（文案：「确认重启该实例？」）
- [ ] T013 [US3] 实现 `restartInstance` 函数调用 mock 层的 `restartInstance(id)` 并更新本地状态

**Checkpoint**: 异常实例可正常重启

---

## Phase 5: User Story 4 - 实例详情查看 (Priority: P2)

**Goal**: 所有状态实例可点击「详情」按钮，弹出详情抽屉显示完整信息

**Independent Test**: 点击任意实例的「详情」按钮，抽屉显示完整字段

### Implementation for User Story 4

- [ ] T014 [P] [US4] 创建 `apps/web-antd/src/views/computing-service/container-instance/InstanceDetailDrawer.vue` 组件
- [ ] T015 [US4] 在 Drawer 组件中展示字段：实例ID、状态、IP、产品名称、使用情况、创建时间、关联资源、GPU规格
- [ ] T016 [US4] 在 `index.vue` 中引入详情抽屉组件，添加 `detailDrawerOpen` 状态和 `selectedInstance` ref
- [ ] T017 [US4] 为「详情」按钮添加点击事件，打开抽屉并传入当前实例数据
- [ ] T018 [US4] 为详情抽屉添加关闭事件处理

**Checkpoint**: 详情抽屉完整可用

---

## Phase 6: Polish & Edge Cases

**Purpose**: 边缘情况处理和代码清理

- [ ] T019 [P] 为「启动」按钮添加集群离线禁用逻辑（Tooltip 提示「集群离线，无法启动」）
- [ ] T020 [P] 为「启动」按钮添加资源到期禁用逻辑（Tooltip 提示「资源已到期」）
- [ ] T021 运行类型检查 `pnpm -F @vben/web-antd run typecheck` 确保 0 错误
- [ ] T022 验证 quickstart.md 中 5 个场景全部通过

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: 无依赖，立即开始
- **User Stories (Phase 2-5)**: 全部依赖 Phase 1 完成
- **Polish (Phase 6)**: 依赖所有用户故事完成

### User Story Dependencies

- **US1 (P1)**: 可在 Phase 1 完成后立即开始
- **US2 (P2)**: 可与 US1 并行（不同代码区域）
- **US3 (P3)**: 可与 US1/US2 并行
- **US4 (P2)**: 可与其他用户故事并行（新增独立文件）

### Parallel Opportunities

- T001, T002, T003 可并行（同一文件但不同函数，无冲突）
- T014 可与其他实现任务并行（独立新文件）
- T019, T020 可并行（不同边缘情况）

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational
2. Complete Phase 2: User Story 1 (运行中实例操作)
3. **STOP and VALIDATE**: 验证停止操作正常工作
4. 可选择立即部署/演示

### Incremental Delivery

1. Phase 1 → Mock 层就绪
2. Phase 2 → 运行中实例操作可用（MVP）
3. Phase 3 → 已停止实例操作可用
4. Phase 4 → 异常实例操作可用
5. Phase 5 → 详情抽屉可用
6. Phase 6 → 边缘情况处理完毕

---

## Notes

- [P] tasks = 不同文件或无依赖
- [Story] label = 任务归属的用户故事
- 原型项目，无后端调用，仅更新前端 mock 数据
- 每个任务完成后提交代码
- 在任何 checkpoint 可暂停验证
