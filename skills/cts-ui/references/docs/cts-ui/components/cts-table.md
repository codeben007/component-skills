## CtsTable 表格

基于 [vxe-table](https://vxetable.cn/v3.8/#/table/start/install) 3.8 二次开发的特化表格组件。用于需要**动态配置列、列拖拽排序、列显隐缓存、多级表头、单元格合并、树形展开、复选框 / 单选框列、打印**的场景。

### 更新日志

| 日期 | 版本 | 内容 | 修订 |
| --- | --- | --- | --- |
| — | 1.2.0-alpha.3 | 优化 mergeSlot 处理；兼容 width-auto 配置 | — |
| 2025-07-18 | 1.1.5-beta.22 | 单选框列 / 单元格样式行样式 初版 | 刘思源 |

### 组件安装及引入

:::tip 真实应用案例
CtsTable 的应用案例(标准列表页、前端分页、JSX 渲染列、金额格式化列、多级表头 + 列持久化 + 运行时动态显隐列)见 [应用说明 - CtsTable 进阶应用](../application-guide.md#san-ctstable-jin-jie-ying-yong)。
:::

`cts-table` 的安装、`vxe-table` 依赖、样式引入顺序、按需 / 完整注册的通用步骤见 [installation.md](../installation.md) 与 [quickstart.md](../quickstart.md)，此处补充其注册行为：

:::tip vxe-table 注册方式
`cts-table` 内部安装时会注册 `VXETable`，通常只需注册 `ctsTable`。如项目已经在入口执行过 `Vue.use(VXETable)`，可继续保留；不需要把它作为 `cts-table` 的强制前置步骤。

```javascript
import Vue from 'vue';
import VXETable from 'vxe-table';
import { ctsTable } from 'cts-ui';
import 'vxe-table/lib/style.css';
import 'cts-ui/lib/styles/index.css';   // 需在 vxe-table 样式之后引入

Vue.use(VXETable);
Vue.use(ctsTable);
```
:::

### 组件结构说明

`cts-table` 内部以一个 `<vxe-grid ref="xGrid">` 为核心，并叠加了：

- **工具栏**：列设置（显隐 / 拖拽排序）、刷新、全屏（由 `utilConfig` 控制显隐）。
- **自定义列弹窗**：`v-model`（即 `showMsgBox`）控制的自定义列配置弹窗。
- **列缓存**：以 `tableId` 为 key 把列配置缓存到 localStorage，`version` 变化时刷新。
- **列拖拽**：基于 `sortablejs` 实现表头列拖拽排序。
- **最后一列宽度自动补正**：`lastColAutoWidth` 控制最后一列自动撑满。

### 基本用法

```vue
<template>
  <cts-table
    :table-data="tableData"
    :columns="columns" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { stationName: '浙江余杭站', enCarCount: 7, exCarFee: 293 },
        { stationName: '测试站', enCarCount: 3, exCarFee: 120 }
      ],
      columns: [
        { title: '收费站', field: 'stationName', fixed: 'left', align: 'center' },
        { title: '入口客车', field: 'enCarCount', align: 'center' },
        { title: '出口金额', field: 'exCarFee', align: 'right' }
      ]
    };
  }
};
</script>
```

### 通过 ref 调用方法

`cts-table` 暴露了两类方法：

1. **cts 自带方法**：直接 `this.$refs.ctsTable.xxx()`。
2. **透传 vxe-table 原生方法**：通过内部 `xGrid` 调用，`this.$refs.ctsTable.$refs.xGrid.xxx()`，或使用封装好的 `getInstance()`。

```javascript
// 获取内部 vxe-grid 实例
this.$refs.ctsTable.getInstance()

// 直接调用 vxe 原生方法
this.$refs.ctsTable.$refs.xGrid.loadData([])
this.$refs.ctsTable.$refs.xGrid.getCheckboxRecords()

// 调用 cts 自带的打印
this.$refs.ctsTable.printTable()
```

:::tip
可调用的 vxe-table 原生方法请在 [vxe-table 官方文档](https://vxetable.cn/v3.8/#/table/api) 搜索 `methods`。
:::

---

### Props

#### cts 扩展属性

这些是 `cts-table` 自己定义的属性，用于控制其特化能力。

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| tableId | 启用列拖拽及列配置缓存功能的 key，传入后会把列配置缓存到 localStorage。**需全局唯一** | String | `''` |
| version | 列配置版本号。每次代码中的列更新后必须更新此值，用于判定从缓存取 columns 还是从代码取 columns | Number | `0` |
| columns | 表头配置项。没有缓存或版本不一致时使用该 props，否则取用缓存配置项 | Array | `[]` |
| tableData | 表数据 | Array | `[]` |
| multi | 是否复杂（多级）表头 | Boolean | `false` |
| canDrag | 保留字段；当前实现未读取该值，不能用它关闭拖拽 | Boolean | `true` |
| resizable | 列宽是否可调整 | Boolean | `true` |
| lastColAutoWidth | 最后一列宽度是否自动补正（撑满剩余宽度） | Boolean | `true` |
| utilConfig | 工具栏配置项。传入对象即显示工具栏，支持 `setting`（列设置）、`refresh`（刷新）、`screen`（全屏） | Object | `{}` |
| showMsgBox | 是否显示自定义列弹窗，支持 `.sync`。配合 `v-model` 使用 | Boolean | `false` |
| isShowFooter | 是否显示表尾 | Boolean | `false` |
| printStyle | 打印时追加的自定义 CSS 字符串 | String | `''` |
| isMultipleSort | 预期为多列排序开关；当前实现未正确传递为布尔值，请以 vxe-table 实际表现为准 | Boolean | `false` |
| defaultSort | 默认排序配置 | Object | `{}` |
| sortMethod | 全局排序方法 | Function | `() => {}` |
| checkMethod | `type=checkbox` 时是否允许勾选的回调，返回 boolean | Function | `() => true` |
| defaultSelectRows | 默认选中的行（`type=checkbox` 时），按 `row.key` 匹配 | Array | `[]` |
| addRowClassName | 给行附加 className 的方法，返回值作为 row-class | Function | `() => true` |
| beforePrint | 打印前事件，可返回要打印的 html 字符串。参数 `{ content }` | Function | `({ content }) => content` |
| cellClick | 列表单元格单击事件回调（老版本透传写法，推荐改用 `@cell-click` 事件） | Function | `() => {}` |
| cellDblclick | 单元格双击事件回调（老版本透传写法，推荐改用 `@cell-dblclick`） | Function | `() => {}` |
| handleExpandChange | 树形表格展开事件回调（老版本透传写法，推荐改用 `@toggle-tree-expand`） | Function | `() => {}` |
| editDisabled | 表格编辑触发禁用时的回调（老版本写法，推荐改用 `@edit-disabled`） | Function | `() => {}` |
| editClosed | 单元格编辑关闭时的回调（老版本写法，推荐改用 `@edit-closed`） | Function | `() => {}` |
| editActivated | 单元格被激活编辑时的回调（老版本写法，推荐改用 `@edit-activated`） | Function | `() => {}` |

:::tip 老版本回调与新事件的关系
`cellClick` / `cellDblclick` / `handleExpandChange` / `editDisabled` / `editClosed` / `editActivated` / `checkBoxChange` 这些 **props 形式的回调**是老版本写法。组件会优先判断父组件是否用 `@cell-click` 等事件监听：**若监听了事件，则走事件；否则回退到 props 回调**。新代码建议统一用事件。
:::

#### 内部固定覆盖的 vxe-grid 属性

`cts-table` 在合并 props 时，固定设置了以下 vxe-grid 属性（即使你不传也会生效）：

| 属性 | 值 | 说明 |
| --- | --- | --- |
| stripe | `true` | 斑马纹 |
| border | `true` | 边框 |
| minHeight | `'144px'` | 最小高度 |
| height | `'auto'` | 高度自适应 |
| showHeaderOverflow | `'ellipsis'` | 表头溢出省略 |
| align | `'center'` | 默认居中对齐 |
| sortConfig | `{ trigger: 'default', defaultSort, orders: ['desc','asc',null], multiple: 'isMultipleSort' }` | 排序配置；当前 `multiple` 被错误写成固定字符串 |
| checkboxConfig | 优先用 `$attrs.checkboxConfig`，否则用 `{ checkMethod, checkRowKeys }` | 复选框配置 |
| columnConfig | 优先用 `$attrs.columnConfig`，否则用 `{ minWidth:'40px', useKey:true, resizable }` | 列配置 |
| showFooter | 优先用 `$attrs.showFooter`，否则用 `isShowFooter` | 是否显示表尾 |
| rowClassName | 默认使用 `addRowClassName` | 行 className；当前默认函数会覆盖透传的 `row-class-name` |

#### 透传给 vxe-table 的属性（$attrs）

除上面 cts 自己声明的 props 外，**任何传给 `<cts-table>` 但未在 cts props 中声明的属性**，都会通过 `v-bind="$attrs"` 透传给内部的 `<vxe-grid>`。常用透传项包括：

| 透传属性 | 说明 | 文档 |
| --- | --- | --- |
| height / max-height | 表格高度 / 最大高度 | [vxe height](https://vxetable.cn/v3.8/#/table/api) |
| span-method | 单元格合并方法 | 见下文「单元格合并」 |
| row-style / cell-style / header-row-style / header-cell-style / footer-row-style / footer-cell-style | 行 / 单元格 / 表头 / 表尾样式 | 见下文「单元格样式」 |
| radio-config | 单选框列配置 | 见下文「单选框列」 |
| checkbox-config | 复选框列配置（会与 cts 的 `checkMethod`/`defaultSelectRows` 合并） | 见下文「复选框列」 |
| row-config | 行配置（`keyField` 等） | [vxe row-config](https://vxetable.cn/v3.8/#/table/api) |
| tree-config | 树形配置 | 见下文「树形展开表格」 |
| sort-config | 排序配置（会与 cts 默认排序合并） | [vxe sort-config](https://vxetable.cn/v3.8/#/table/api) |
| edit-config | 编辑配置 | [vxe edit-config](https://vxetable.cn/v3.8/#/table/api) |
| loading | 是否加载中 | — |

:::warning
透传属性中，`checkboxConfig`、`columnConfig`、`showFooter`、`rowClassName`、`data` 会受 cts 合并逻辑影响：

- `data` 始终优先使用 `tableData`（默认即为空数组），请使用 `table-data` 传数据；
- `row-class-name` 当前会被默认的 `addRowClassName` 覆盖，请使用 `add-row-class-name`；
- `show-footer` 只能在 truthy 时覆盖 `isShowFooter`，无法用 `false` 覆盖已开启的 `is-show-footer`；
- `checkbox-config`、`column-config` 优先于 cts 的默认对象。
:::

---

### Events

#### cts 自带事件

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| closeMsgBox | 自定义列弹窗关闭时触发 | `false` |
| refreshData | 点击工具栏「刷新」按钮时触发 | — |
| checkBoxChange | 复选框状态变化时触发（老版本写法，仅当未监听 `checkbox-change` 时生效）。返回 `{ checked, row, selection }`，`selection` 为当前已勾选数据 | `{ checked, row, selection }` |

#### 透传事件（$listeners）

除上述 cts 自带事件外，**所有 `@xxx` 事件监听都会透传给内部 vxe-grid**。组件对以下事件做了「优先走事件，否则走 props 回调」的兼容处理：

| 事件名 | 说明 | 透传 vxe 事件 |
| --- | --- | --- |
| checkbox-change | 复选框选中状态变化 | `checkbox-change` |
| checkbox-all | 全选 / 全不选 | `checkbox-all` |
| cell-click | 单元格点击 | `cell-click` |
| cell-dblclick | 单元格双击 | `cell-dblclick` |
| toggle-tree-expand | 树形展开 / 收起 | `toggle-tree-expand` |
| edit-disabled | 编辑触发禁用 | `edit-disabled` |
| edit-closed | 单元格编辑关闭 | `edit-closed` |
| edit-activated | 单元格激活编辑 | `edit-activated` |
| resizable-change | 列宽调整 | `resizable-change` |

其余 vxe-table 原生事件（如 `radio-change`、`sort-change`、`scroll` 等）也通过 `$listeners` 透传，可直接 `@radio-change="..."` 使用。完整事件列表见 [vxe-table 事件文档](https://vxetable.cn/v3.8/#/table/api)。

---

### Slots

| name | 说明 |
| --- | --- |
| empty | 空数据时展示内容。组件已内置一个「暂无数据」的占位图与文案，通常无需自定义 |

:::tip 列内容的自定义
单元格内容自定义通过 `columns` 配置项的 `slots.default` 实现（vxe-table 原生能力），而非组件插槽。示例见下方各进阶场景。
:::

---

### Methods（可通过 ref 调用）

#### cts 自带方法

| 方法名 | 说明 | 参数 |
| --- | --- | --- |
| getInstance | 获取内部 vxe-grid 实例，等价于 `this.$refs.xGrid` | — |
| printTable | 调用打印，封装了默认打印样式与 `beforePrint` | — |
| reloadData | 重新加载 `tableData` | — |
| reloadColumn | 重新加载列配置 | `column` |
| updateColumns | 初始化 / 更新 columns 配置。`data` 更新后的列；`save` 是否缓存；`calculate` 是否重算列映射 | `(data, save, calculate)` |
| visibleColumn | 隐藏 / 显示列后重新 loadColumn | `update` |
| resizeWidth | 调整列宽后同步更新 | `{ column, columnIndex }` |
| handleLastCol | 最后一列宽度补正 | `{ fullColumn }` |
| showConfig | 切换列设置状态 | — |
| validEvent | 校验变动数据。返回 Promise，`true` 表示有未通过项 | — |
| fullValidEvent | 校验全量数据。返回 Promise | — |
| updateStatus | 更新行 / 单元格状态 | `params` |
| editTableRowEvent | 进入指定行的编辑状态 | `row` |
| saveTableRowEvent | 保存编辑（clearEdit）。返回 Promise | — |
| cancelTableRowEvent | 取消编辑并还原行数据 | `row` |
| setEditRow | 设置行编辑状态（透传） | `(row, fieldOrColumn)` |
| setEditCell | 设置单元格编辑状态（透传） | `(row, fieldOrColumn)` |
| isEditByRow | 判断行是否处于编辑状态（透传） | `row` |
| getInsertRecords | 获取新增的行数据（透传） | — |

#### 透传调用 vxe-table 原生方法

```javascript
// 方式一：通过 getInstance
this.$refs.ctsTable.getInstance().getCheckboxRecords()

// 方式二：直接访问内部 xGrid
this.$refs.ctsTable.$refs.xGrid.loadData([])
this.$refs.ctsTable.$refs.xGrid.reloadData()
```

---

## 进阶用法

以下场景均通过透传 vxe-table 的属性 / 事件实现，`cts-table` 在此基础上保证了列缓存、拖拽、打印等能力不被破坏。

### 单元格合并

通过透传 `span-method` 实现行 / 列合并。

:::demo 返回 `{ rowspan, colspan }`，`colspan: 0` 表示该单元格被合并。
```html
<template>
  <cts-table
    :table-data="tableData"
    :columns="columns"
    :span-method="spanMethod" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { opCode: 114513, opName: '范宏腾', preOpStore: 530, currApply: 0, currUse: 0, currOpStore: 530 },
        { opCode: 114514, opName: '许小芬', preOpStore: 550, currApply: 0, currUse: 0, currOpStore: 550 },
        { opCode: 99999, opName: null, preOpStore: 1080, currApply: 0, currUse: 0, currOpStore: 1080 }
      ],
      columns: [
        { title: '操作员号', field: 'opCode', fixed: 'left', align: 'center',
          slots: { default: ({ row }, h) => row.opCode === 99999 ? '合计' : row.opCode } },
        { title: '操作员名称', field: 'opName', fixed: 'left', align: 'center' },
        { title: '上月结存', field: 'preOpStore', align: 'center' },
        { title: '本月领用', field: 'currApply', align: 'center' },
        { title: '本月使用', field: 'currUse', align: 'center' },
        { title: '本月结存', field: 'currOpStore', align: 'center' }
      ]
    };
  },
  methods: {
    spanMethod({ row, columnIndex, column }) {
      // 合计行：首列横跨两列
      if (row.opCode === 99999) {
        if (columnIndex === 0) return { rowspan: 1, colspan: 2 };
        if (['opName'].includes(column.field)) return { rowspan: 1, colspan: 0 };
      }
      return { rowspan: 1, colspan: 1 };
    }
  }
};
</script>
```
:::

### 多级表头

`columns` 配置项的 `children` 即为多级表头，配合 `multi` 属性使用。

:::demo 复杂表头需设置 `multi`，否则列拖拽 / 显隐 / 宽度补正的索引计算会出错。
```html
<template>
  <cts-table
    multi
    :version="1"
    :table-data="tableData"
    :columns="columns" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { stationName: '浙江余杭站', enCarCount: 7, enTruckCount: 1, exCarCount: 7, exTruckCount: 2 }
      ],
      columns: [
        { title: '收费站', field: 'stationName', fixed: 'left', align: 'center' },
        { title: '入口', align: 'center', children: [
          { title: '客车(辆)', field: 'enCarCount', align: 'center' },
          { title: '货车(辆)', field: 'enTruckCount', align: 'center' }
        ]},
        { title: '出口', align: 'center', children: [
          { title: '客车(辆)', field: 'exCarCount', align: 'center' },
          { title: '货车(辆)', field: 'exTruckCount', align: 'center' }
        ]}
      ]
    };
  }
};
</script>
```
:::

### 树形展开表格

通过透传 `tree-config` 实现。`tree-config.transform` 会把扁平数据按 `rowField` / `parentField` 转成树。

```vue
<template>
  <cts-table
    max-height="2000"
    :table-data="tableData"
    :columns="columns"
    :tree-config="treeConfig" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { version: '1.1' },
        { version: '1.1.1', pVersion: '1.1' },
        { version: '1.1.2', pVersion: '1.1' },
        { version: '1.2' },
        { version: '1.3' }
      ],
      treeConfig: {
        transform: true,
        rowField: 'version',
        parentField: 'pVersion'
      },
      columns: [
        { title: '版本号', field: 'version', treeNode: true },
        { title: '服务信息', field: 'metadata', showOverflow: 'title' }
      ]
    };
  }
};
</script>
```

:::tip 嵌套表格
`type: 'expand'` 的列可在展开内容里再嵌一个 `<cts-table>`，实现「行内子表格」。
:::

### 复选框列

复选框列通过 `columns` 里 `{ type: 'checkbox' }` 的列声明，并由 cts 的 `checkMethod` / `defaultSelectRows` 与透传的 `checkbox-config` / `row-config` 共同控制。

:::tip cts prop 与透传 checkbox-config 的关系
`cts-table` 内部合并 `checkboxConfig` 时，优先用 `$attrs.checkboxConfig`（即你透传的 `:checkbox-config`），否则用 cts 自己的 `{ checkMethod, checkRowKeys: defaultSelectRows }`。
- 若你**同时**传了 `:checkbox-config` 和 cts 的 `checkMethod` / `defaultSelectRows`，`:checkbox-config` 优先，cts 的两个字段会被覆盖。
- `row-config.keyField` 指定行唯一标识，是 `defaultSelectRows`、`reserve`（跨页保留选中）等能力的前提。
:::

```vue
<template>
  <cts-table
    :version="1"
    :table-id="laneCheckTable"
    :table-data="tableData"
    :columns="columns"
    :check-method="checkMethod"
    :default-select-rows="defaultSelectRows"
    :row-config="rowConfig"
    align="left"
    @checkBoxChange="selectRowChange" />
  <cts-pagination
    :total="pageInfo.total"
    :page.sync="pageInfo.pageIndex"
    :limit.sync="pageInfo.pageSize"
    :page-sizes="[10, 20, 50, 100]"
    align="right"
    @pagination="init" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { checkId: 1, stationName: '浙江余杭站', checkState: 0 },
        { checkId: 2, stationName: '测试站', checkState: 1 }
      ],
      columns: [
        { type: 'checkbox', fixed: 'left', width: 60, align: 'center', hiddenCol: false },
        {
          title: '是否对平', field: 'checkState', align: 'left', width: 80,
          slots: {
            default: ({ row }, h) => {
              let iconClass = row.checkState === 1 ? 'el-icon-check' : 'el-icon-close';
              let color = row.checkState === 1 ? 'green-font' : 'red-font';
              return h('i', { class: [color, iconClass] });
            }
          }
        },
        { title: '收费站名称', field: 'stationName', width: 150, align: 'left' }
      ],
      rowConfig: { keyField: 'checkId' },
      defaultSelectRows: [1],
      selectRows: []
    };
  },
  methods: {
    checkMethod({ row }) {
      // checkState 不为 0 的不可勾选
      return row.checkState === 0;
    },
    selectRowChange({ selection }) {
      this.selectRows = selection;
      const selectCheckIds = selection.map(c => c.checkId);
      console.log(selectCheckIds, this.selectRows);
    }
  }
};
</script>
```

:::warning 复选框选中数据顺序问题
vxe-table 在「先取消勾选再勾选同一条数据」后，`$refs.xGrid.getCheckboxRecords()` 返回的数据顺序可能与表格展示顺序不一致。若对顺序有要求，请用全量数据过滤校正：

```javascript
const getCheckedData = (tableData, val) => {
  const tradeIdInA = new Set(val.map(item => item.tradeId));
  return tableData.filter(ele => tradeIdInA.has(ele.tradeId));
};
// val = this.$refs.ctsTable.$refs.xGrid.getCheckboxRecords()
// getCheckedData(this.tableData, val)
```

对数据顺序无要求时可忽略。
:::

### 单选框列

通过透传 `radio-config` 实现。`columns` 里声明 `{ type: 'radio' }`。

| 透传属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| radio-config | 单选框配置项 | Object | — |
| radio-config.strict | 严格模式，选中后不能取消 | boolean | `true` |
| radio-config.reserve | 是否保留勾选状态（需有 `row-config.keyField`） | boolean | `false` |
| radio-config.labelField | 单选框显示的字段名 | string | — |
| radio-config.checkRowKey | 默认选中指定行（需有 `row-config.keyField`，仅初始化触发一次） | string | — |
| radio-config.visibleMethod | 是否允许显示单选框的方法，返回值决定该行 radio 是否显示 | `({ row }) => boolean` | — |
| radio-config.checkMethod | 是否允许选中的方法 | `({ row }) => boolean` | — |
| radio-config.trigger | 触发方式。多种功能重叠时会同时触发 | string | `default`（`default` / `cell` / `row`） |
| radio-config.highlight | 是否高亮选中行 | boolean | `false` |

:::tip 单选框列事件
`radio-change` 仅对 `type=radio` 有效，手动勾选且值变化时触发，回调参数：

`{ newValue, oldValue, row, rowIndex, $rowIndex, column, columnIndex, $columnIndex, $event }`
:::

```vue
<template>
  <cts-table
    multi
    :version="241"
    :table-data="tableData"
    :columns="columns"
    :radio-config="radioConfig"
    @radio-change="handleRadioChange" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { stationName: '浙江余杭站', opCode: 6666 },
        { stationName: '余杭站', opCode: 99999 }
      ],
      columns: [
        { type: 'radio', width: 50, align: 'center' },
        { title: '收费站', field: 'stationName', align: 'center' }
      ],
      radioConfig: {
        labelField: 'stationName',
        visibleMethod: ({ row }) => row.opCode !== 99999,
        checkMethod: ({ row }) => row.stationName === '浙江余杭站'
      }
    };
  },
  methods: {
    handleRadioChange({ row }) {
      console.log('单选事件', row);
    }
  }
};
</script>
```

### 行内编辑（edit-config + 行级保存 / 取消）

通过透传 `edit-config` 开启编辑,列配置 `edit: { render }` 声明编辑态渲染。cts 封装了 `editTableRowEvent` / `saveTableRowEvent` / `cancelTableRowEvent` 三个方法,配合「操作列按钮」实现「点编辑→改→保存/取消」的行级流程。

:::demo
- 进入编辑:`this.$refs.ctsTable.editTableRowEvent(row)`
- 保存:`this.$refs.ctsTable.saveTableRowEvent()`(返回 Promise,内部 clearEdit)
- 取消:`this.$refs.ctsTable.cancelTableRowEvent(row)`(还原该行数据)
- 取新增行:`this.$refs.ctsTable.getInsertRecords()`
```html
<template>
  <cts-table
    ref="ctsTable"
    :version="1"
    :table-data="tableData"
    :columns="columns"
    :edit-config="editConfig"
    :row-config="{ keyField: 'id' }" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { id: 1, stationName: '浙江余杭站', enCarCount: 7, exCarFee: 293 },
        { id: 2, stationName: '测试站', enCarCount: 3, exCarFee: 120 }
      ],
      editConfig: { trigger: 'manual', mode: 'row', showStatus: true },
      columns: [
        { title: '收费站', field: 'stationName', align: 'center',
          edit: { render: 'input' } },
        { title: '入口客车', field: 'enCarCount', align: 'center',
          edit: { render: 'input', type: 'number' } },
        { title: '出口金额', field: 'exCarFee', align: 'right',
          edit: { render: 'input', type: 'number' } },
        { title: '操作', align: 'center', fixed: 'right', width: 140,
          slots: {
            default: ({ row }, h) => {
              const ctsTable = this.$refs.ctsTable;
              return h('div', [
                h('el-button', {
                  props: { type: 'text' },
                  on: { click: () => ctsTable.editTableRowEvent(row) }
                }, '编辑'),
                h('el-button', {
                  props: { type: 'text' },
                  on: { click: () => ctsTable.saveTableRowEvent().then(() => this.saveRow(row)) }
                }, '保存'),
                h('el-button', {
                  props: { type: 'text' },
                  on: { click: () => ctsTable.cancelTableRowEvent(row) }
                }, '取消')
              ]);
            }
          }
        }
      ]
    };
  },
  methods: {
    saveRow(row) {
      // 取本表格所有改动行(含本次),提交后端
      const changed = this.$refs.ctsTable.getInsertRecords().concat([row]);
      request({ url: this.$interfaces['xxxSave'].url, method: 'post', data: changed })
        .then(() => this.$message.success('保存成功'));
    }
  }
};
</script>
```
:::

:::tip 编辑相关事件透传
编辑过程中可监听透传事件:`@edit-activated`(进入编辑)、`@edit-closed`(编辑关闭)、`@edit-disabled`(被 `edit-config.disabledMethod` 拦截)。老版本 props 回调 `editDisabled` / `editClosed` / `editActivated` 仍兼容,但新代码建议用事件。
:::

### 单元格样式 / 行样式

通过透传 `row-style` / `cell-style` / `header-cell-style` 等实现。

| 透传属性 | 说明 | 类型 |
| --- | --- | --- |
| row-style | 给行附加样式，可为函数 | `any \| (({ row, rowIndex, $rowIndex }) => any)` |
| header-row-style | 给表头行附加样式 | `any \| (({ $rowIndex, column, columnIndex, $columnIndex }) => any)` |
| footer-row-style | 给表尾行附加样式 | `any \| (({ $rowIndex }) => any)` |
| cell-style | 给单元格附加样式 | `any \| (({ row, rowIndex, $rowIndex, column, columnIndex, $columnIndex }) => any)` |
| header-cell-style | 给表头单元格附加样式 | `any \| (({ $rowIndex, column, columnIndex, $columnIndex }) => any)` |
| footer-cell-style | 给表尾单元格附加样式 | `any \| (({ $rowIndex, column, columnIndex, $columnIndex }) => any)` |

```vue
<template>
  <cts-table
    multi
    :version="241"
    :table-data="tableData"
    :columns="columns"
    :header-cell-style="handleHeadCellStyle"
    :row-style="handleRowStyle"
    :cell-style="handleCellStyle" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { stationName: '浙江余杭站', enCarCount: 7 },
        { stationName: '测试站', enCarCount: 3 }
      ],
      columns: [
        { title: '收费站', field: 'stationName', align: 'center' },
        { title: '客车', field: 'enCarCount', align: 'center' }
      ]
    };
  },
  methods: {
    handleHeadCellStyle({ column }) {
      if (column.field === 'enCarCount') return { background: '#FFEDED' };
    },
    handleRowStyle({ row }) {
      if (row.stationName === '测试站') {
        return { background: 'rgb(230, 242, 255)', color: 'red' };
      }
    },
    handleCellStyle({ row, column }) {
      if (row.stationName === '浙江余杭站' && column.field === 'stationName') {
        return { background: 'rgb(255, 250, 237)' };
      }
    }
  }
};
</script>
```

### 工具栏（列设置 / 刷新 / 全屏）

传入非空 `utilConfig` 即显示工具栏：

```vue
<cts-table
  :table-data="tableData"
  :columns="columns"
  :util-config="{ setting: true, refresh: true, screen: true }"
  @refreshData="loadData" />
```

| utilConfig 字段 | 说明 |
| --- | --- |
| setting | 显示「列设置」按钮，支持列显隐与拖拽排序 |
| refresh | 显示「刷新」按钮，点击触发 `refreshData` 事件 |
| screen | 显示「全屏」按钮，调用 `screenfull` |

### 自定义列弹窗

`showMsgBox` 支持 `.sync`，配合 `v-model` 控制自定义列弹窗：

```vue
<cts-table
  v-model="showMsgBox"
  :table-data="tableData"
  :columns="columns"
  :table-id="myTable" />
```

### 打印

调用 `printTable()` 打印当前表格，内置了横向打印样式：

```javascript
this.$refs.ctsTable.printTable();
```

可通过 `print-style` 追加自定义 CSS，通过 `before-print` 在打印前修改内容：

```vue
<cts-table
  ref="ctsTable"
  :table-data="tableData"
  :columns="columns"
  print-style="@page { size: landscape; }"
  :before-print="beforePrint" />
```

---

### 注意事项

- `can-drag` 当前未参与实现；传入 `table-id` 后组件会创建表头拖拽实例，不能通过该 prop 关闭。
- `is-multiple-sort` 当前没有正确写入 vxe-table 的 `sort-config.multiple`，不应将其视为可靠的多列排序开关。

- `tableId` 一旦启用列缓存，**必须保证全局唯一**，否则不同表格会互相覆盖列配置。
- 列配置变更（增删列、调整顺序）后，**必须更新 `version`**，否则用户拿到的还是旧缓存。
- 复杂（多级）表头务必设置 `multi`，否则拖拽 / 显隐 / 最后一列宽度补正会异常。
- `cts-table` 默认开启了 `stripe` / `border` / `height: 'auto'` / `align: 'center'`，如需覆盖请用透传属性显式传值（注意部分属性会被合并逻辑覆盖，见上文「内部固定覆盖」）。
- 参考链接：[vxe-table v3.8 官方文档](https://vxetable.cn/v3.8/#/table/start/install)。
