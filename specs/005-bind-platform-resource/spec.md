# Feature Specification: 配置平台自有资源

**Feature Branch**: `005-bind-platform-resource`

**Created**: 2026-08-07

**Status**: Draft

**Input**: User description: "上架管理页操作列「配置平台自有资源」按钮实现：让运营将产品关联到集群内特定的节点子集，产品库存只从选中节点计算"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - 配置产品关联节点 (Priority: P1)

作为运营人员，我想为某个产品指定供其售卖的节点子集，以便精细化控制哪些节点的库存供给该产品销售。

**Why this priority**: 这是核心功能，实现后产品可以灵活指定售卖节点，库存计算更精确，是业务精细化的基础。

**Independent Test**: 打开上架管理页，点击某产品的「配置平台自有资源」按钮，看到该产品所属集群内匹配节点列表，勾选部分节点并保存，列表中该产品的「已用/总数」库存数值变化为只反映选中节点的库存。

**Acceptance Scenarios**:

1. **Given** 产品 `zsy-A100-1-normal-nj` 当前库存为 `4/16`（来自集群 A 内全部 A100 容器节点），**When** 运营打开「配置平台自有资源」Drawer 并勾选其中 2 个节点（共 16 张卡中这 2 个节点占 16 张），**Then** 保存后产品库存变为 `0/16`（只从这 2 个节点计算）
2. **Given** 产品已关联节点子集，**When** 运营打开 Drawer 查看，**Then** 已关联节点默认勾选显示
3. **Given** 产品未配置关联节点（boundNodeIds 为空），**When** 运营打开 Drawer，**Then** 默认显示"全部匹配节点"模式，所有匹配节点都不勾选但表格展示全部

---

### User Story 2 - 切换全部/指定模式 (Priority: P2)

作为运营人员，我想在"使用全部匹配节点"和"仅使用指定节点子集"两种模式间切换，以便灵活控制库存计算范围。

**Why this priority**: 提升易用性，避免"空选=全部"的歧义，让运营意图明确。

**Independent Test**: 打开 Drawer，切换 Radio.Group 从"全部匹配节点"到"指定节点子集"，表格显示并可多选；切回"全部匹配节点"，表格隐藏/禁用，保存后 boundNodeIds 置空。

**Acceptance Scenarios**:

1. **Given** Drawer 打开时默认"全部匹配节点"模式，**When** 运营切换到"指定节点子集"，**Then** 显示节点多选表格，初始无勾选
2. **Given** 运营在"指定节点子集"模式下勾选了若干节点，**When** 切换回"全部匹配节点"，**Then** 表格隐藏，之前的勾选被清除
3. **Given** 产品已有 boundNodeIds（非空），**When** 运营打开 Drawer，**Then** 自动切换到"指定节点子集"模式并回显已勾选节点

---

### Edge Cases

- 产品所属集群内无匹配节点时，Drawer 显示空表格和提示"当前集群内无匹配节点"
- 运营选择"指定节点子集"但不勾选任何节点就点确定，显示警告"请至少勾选一个节点，或切换回'全部匹配节点'"
- 节点被勾选后，该节点在其他产品中也作为匹配节点参与库存计算（各产品独立计算，不冲突）
- 裸金属产品（模式=整机）只显示裸金属类型节点，容器产品只显示容器类型节点

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: 产品数据模型 MUST 包含 `boundNodeIds` 字段（关联节点 ID 数组），空数组表示使用全部匹配节点，非空表示仅使用这些节点
- **FR-002**: 产品库存计算函数 `productStock` MUST 根据 `boundNodeIds` 过滤候选节点：若非空则只在这些节点中计算，若为空则在集群内全部匹配节点中计算
- **FR-003**: 系统 MUST 提供「配置平台自有资源」Drawer，展示该产品所属集群内、GPU型号与模式匹配的节点列表
- **FR-004**: Drawer MUST 提供两种模式切换："全部匹配节点"（默认）与"指定节点子集"
- **FR-005**: 在"指定节点子集"模式下，Drawer MUST 提供节点多选表格，支持勾选/取消勾选
- **FR-006**: 保存时若选择"指定节点子集"但未勾选任何节点，系统 MUST 阻止保存并提示用户
- **FR-007**: 保存成功后，产品列表的「已用/总数」列 MUST 刷新为只反映选中节点的库存
- **FR-008**: Drawer MUST 显示产品上下文信息（产品名称、所属集群、GPU型号、模式）供运营确认

### Key Entities

- **ProductInfo（产品）**: 新增 `boundNodeIds: number[]` 字段，存储关联节点 ID 列表；其他字段保持不变（产品编码、名称、集群ID、规格ID、价格、配额、上架开关、预购开关等）
- **NodeInfo（节点）**: 作为候选资源，通过 `clusterId + gpuModel + resourceType` 与产品匹配；关键字段：id、name、ipAddress、gpuModel、totalGpu、allocatedGpu、status、source、resourceType
- **匹配逻辑**: 产品引用规格（specId）获取 GPU型号 和 模式（独享/共享/整机）；模式=整机时匹配裸金属节点，否则匹配容器节点；集群ID + GPU型号 必须一致

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: 运营可在 30 秒内完成一次节点关联配置（打开 Drawer → 勾选节点 → 保存）
- **SC-002**: 配置保存后，产品库存数值立即更新为正确值（与选中节点库存一致）
- **SC-003**: 100% 的产品支持此配置功能（所有上架管理页产品行都有此操作按钮）
- **SC-004**: 运营可随时修改配置，切换"全部/指定"模式无数据残留问题

## Assumptions

- 本功能为静态原型，配置变更通过 mock 数据层实现（模块级数组修改），刷新页面后状态重置
- 节点数据已存在于 `mock/node.ts`，无需新建节点录入功能
- 库存计算逻辑已存在于 `productStock`，仅需扩展支持节点过滤
- 产品与节点的匹配规则沿用现有逻辑（集群 + GPU型号 + 模式）
- 运营有权限访问上架管理页和配置功能
