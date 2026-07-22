## 应用说明与最佳实践

本页给出 `cts-ui` 在中大型 Vue 2 项目中的接入方式与典型应用模式，所有示例均为生产可用写法，可直接复用到业务项目。

### 一、整体接入方式

#### 1. 依赖安装与引入

`cts-ui` 的运行时前置依赖、版本要求、`npm` 安装、完整 / 按需引入、样式引入顺序、组件注册列表，统一见 [installation.md](./installation.md) 与 [quickstart.md](./quickstart.md)。下面只补充**真实项目才需要**的额外挂载与技巧，不重复基础引入步骤。

:::tip 版本对齐一句话
`vxe-table` / `xe-utils` 的版本必须与 `cts-ui` 使用的版本一致（见 [installation.md](./installation.md) 的运行时前置依赖表），否则 `cts-table` 的内置能力与透传 API 不匹配。当前 `cts-ui` 1.2.0-alpha.3 基于 vxe-table 3.8.28。
:::

#### 2. 项目级 prototype 挂载

注册组件之外,真实项目通常还会在 `Vue.prototype` 上挂一组项目级常量与封装函数,供 `cts-table` 的 columns / 全站复用。在 `main.js` 的 `Vue.use(...)` 之后加:

```javascript
import { formateValue } from 'cts-ui';

// cts-ui 工具挂全局
Vue.prototype.$formateValue = formateValue;

// 项目封装的金额格式化(内部调 $formateValue.formatAmount)
import { formatAmount } from '@/utils/formatAmount';
Vue.prototype.$formatAmount = formatAmount;
```

| prototype | 值 | 用途 |
| --- | --- | --- |
| `$formateValue` | cts-ui 的 `formateValue` | 金额 / 数值格式化 |
| `$formatAmount` | 项目封装函数 | 表格列金额格式化(内部调 `$formateValue.formatAmount`) |
| `$companyWidth` | `260` | **业务项目约定**：「路公司」列统一宽度，给 `columns` 的 `minWidth` 用 |
| `$companyAlign` | `'left'` | **业务项目约定**：「路公司」列统一对齐 |
| `$interfaces` | 接口表 | **业务项目约定**：组件内 `this.$interfaces['xxx'].url` 取接口 |
| `$CONSTANT` | 字典常量 | **业务项目约定**：如 `this.$CONSTANT.VEHICLE_COLOR_LIST` |
| `$validateDate` | 日期校验 | **业务项目约定**：被 CtsTable 列 slot 使用 |

:::warning 业务项目约定不属于 cts-ui API
`$companyWidth`、`$interfaces`、`$CONSTANT`、`$validateDate`、`resizeSearchMixin`、`useCommon` 等均来自具体业务工程，`cts-ui` 不会提供或自动注入它们。复制示例时请替换为项目自身实现。
:::

:::tip 实用技巧:关闭 Dialog 锁滚动
为防止弹窗打开 / 关闭时页面滚动条消失导致的布局抖动,建议在全局做这行:

```javascript
// 防止 dialog 导致页面滚动条消失抖动
ElementUI.Dialog.props.lockScroll.default = false;
```
:::

---

### 二、标准列表页：cts-search + CtsTable + ctsPagination 三件套

中后台列表页推荐这个结构：搜索栏 + 表格 + 分页，外层用一个 flex 列布局容器（如 `.cts_page`，`height:100%; display:flex; flex-direction:column`）纵向排布。

```vue
<template>
  <div class="cts_page">
    <!-- 搜索栏 -->
    <cts-search
      ref="searchForm"
      :model="formData"
      :rules="rules"
      class="search"
      size="medium"
      :form-span="24"
      label-position="right"
      :search-operation="false"
      :font-width="1">
      <template slot="search-form">
        <cts-search-item label="入口日期" prop="nDate">
          <el-date-picker
            v-model="formData.nDate"
            format="yyyy-MM-dd"
            value-format="yyyyMMdd"
            type="date" />
        </cts-search-item>
        <cts-search-item label="责任路公司" v-if="isXLCol || collapse">
          <el-select v-model="formData.dutyRoadId" filterable clearable>
            <!-- ... -->
          </el-select>
        </cts-search-item>
        <cts-search-item :is-button="true" :col-element-num="colElementNum">
          <div class="g-flex g-flex-end">
            <el-button type="primary" @click="searchHandle">查询</el-button>
            <el-button @click="exportHandle">导出</el-button>
            <el-button
              type="text"
              style="padding: 0"
              v-if="!isXLCol"
              @click="collapse = !collapse">
              <span>{{ collapse ? '收起' : '展开' }}</span>
              <i :class="[collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down']"></i>
            </el-button>
          </div>
        </cts-search-item>
      </template>
    </cts-search>

    <!-- 表格 -->
    <CtsTable
      :loading="isloading"
      :table-data="tableData"
      ref="CtsTable"
      :last-col-auto-width="false"
      :columns="columns" />

    <!-- 分页 -->
    <ctsPagination
      :total="total"
      :page.sync="pageIndex"
      :limit.sync="pageSize"
      align="right"
      @pagination="handleCurrentChange" />
  </div>
</template>

<script>
import resizeSearchMixin from '@/utils/resizeSearchMixin.js';

export default {
  mixins: [resizeSearchMixin],   // 提供 isXLCol
  data() {
    return {
      collapse: false,
      isloading: false,
      tableData: [],
      total: 0,
      pageIndex: 1,
      pageSize: 20,
      formData: { nDate: '', dutyRoadId: '', pageIndex: 1, pageSize: 20 },
      rules: { nDate: [{ required: true, message: '请选择入口日期', trigger: 'change' }] },
      columns: [
        { title: '路公司', field: 'companyName', minWidth: this.$companyWidth, align: this.$companyAlign, showOverflow: 'tooltip' },
        { title: '交易成功数', field: 'fm', sortable: true, showOverflow: 'tooltip' },
        { title: '交易成功率', field: 'pre', sortable: true, showOverflow: 'tooltip' }
      ]
    };
  },
  computed: {
    colElementNum() {
      if (this.collapse) return 7;
      return this.isXLCol ? 7 : 5;
    }
  },
  methods: {
    searchHandle() {
      // 校验通过后再查询：$children[0] 即 cts-search 内部的 el-form
      this.$refs.searchForm.$children[0].validate((valid) => {
        if (valid) this.getList();
      });
    },
    handleCurrentChange(val) {
      this.pageIndex = val.page;
      this.pageSize = val.limit;
      this.getList();
    }
  }
};
</script>
```

:::tip 列表页惯用法
1. **搜索校验**统一用 `this.$refs.searchForm.$children[0].validate(...)`，`$children[0]` 就是 cts-search 内部的 el-form 实例。
2. **列定义放 `data()` 返回值里**；列多、含操作按钮时，可抽到独立工厂函数（如 `columnData` 模块的 `CHECK_QUERY_COLUMN(events)` 工厂，传入事件回调返回 columns 数组），便于复用与维护。
3. **分页字段直接合并进 `formData`**（`pageIndex` / `pageSize` 当表单字段一起提交），而不是单独维护。
4. **路公司列**统一用 `this.$companyWidth` / `this.$companyAlign`，保证全站一致。
:::

---

### 三、CtsTable 进阶应用

#### 1. 前端分页（一次拉全量，slice 切片）

数据量不大时，用前端分页避免反复请求。

```vue
<CtsTable
  ref="CtsTable"
  :loading="loading"
  :table-data="tableData.slice((pageIndex - 1) * pageSize, pageIndex * pageSize)"
  :columns="columns" />

<ctsPagination
  :total="total"
  :page.sync="pageIndex"
  :limit.sync="pageSize"
  align="right"
  @pagination="handleCurrentChange" />
```

```javascript
data() {
  return {
    tableData: [],
    total: 0,           // total = tableData.length
    pageIndex: 1,
    pageSize: 20
  };
},
created() {
  this.getList();
},
methods: {
  getList() {
    request(/* ... */).then(res => {
      this.tableData = res.data || [];
      this.total = this.tableData.length;
    });
  },
  handleCurrentChange(val) {
    this.pageIndex = val.page;
    this.pageSize = val.limit;
    // 前端分页无需重新请求
  }
}
```

#### 2. JSX 渲染列：三元映射 + 条件操作按钮

列的 `slots.default` 用 JSX 返回，便于写条件渲染。

```javascript
columns: [
  { title: '任务名称', field: 'taskName', showOverflow: 'tooltip' },
  {
    title: '任务类别', field: 'taskType', showOverflow: 'tooltip',
    slots: {
      default: ({ row }, h) => {
        return (
          <div>
            {row.taskType === '1' ? '基础数据' : row.taskType === '2' ? '费率数据' : ''}
          </div>
        );
      }
    }
  },
  {
    title: '操作', align: 'left', fixed: 'right', width: 120,
    slots: {
      default: ({ row }, h) => {
        return [
          <div>
            {(row.taskStatus === '0' && (
              <el-button type="text" class="cts_table_btn" onclick={() => this.handleCheck(row)}>审核</el-button>
            )) || ''}
          </div>
        ];
      }
    }
  }
]
```

:::tip JSX 与 h 函数两种写法
- **Options API** 项目里普遍用 JSX（`({ row }, h) => (<div>...</div>)`）。
- **Composition API + TS** 项目里用 `({ row }, h) => h('div', ...)`。
两种都行，本质都是 vxe-table 列 slot 的 `slots.default`。
:::

#### 3. 金额格式化列

把 cts-ui 的 `formateValue` 封装成 `$formatAmount`，表格列里直接调用。

```javascript
// src/utils/formatAmount.js —— 封装 cts-ui 的 formateValue（供业务复用）
export function formatAmount(fields, tableData) {
  if (!tableData || tableData.length === 0) {
    // 单值处理
    if (fields == null || (!fields && fields !== 0) || fields === '-') return fields;
    return this.$formateValue.formatAmount(fields, 2, true, true, ',');
  }
  // 批量处理：遍历表数据，对匹配字段做 $set
  tableData.forEach(item => {
    for (let key in item) {
      if (item[key] == null) item[key] = '';
      if (fields.includes(key)) {
        this.$set(item, key, this.$formateValue.formatAmount(item[key], 2, true, true, ','));
      }
    }
  });
  return tableData;
}

// 表格列 slot 调用
columns: [
  {
    title: '涉及金额（元）', field: 'dFee', align: 'right', showOverflow: 'tooltip',
    slots: { default: ({ row }) => <div>{row.dFee ? this.$formatAmount(row.dFee) : 0}</div> }
  }
]
```

:::tip 格式化链路
表格列 slot → `this.$formatAmount(row.xxx)`（项目封装）→ `this.$formateValue.formatAmount(val, 2, true, true, ',')`（cts-ui 工具）。Composition API 文件用 `proxy.$formatAmount(val)`。
:::

#### 4. 多级表头 + 列持久化 + 运行时动态显隐列

```vue
<CtsTable
  :loading="loading"
  :table-data="tableData"
  :multi="true"
  :table-id="tableId"
  :version="version"
  ref="CtsTable"
  :last-col-auto-width="false"
  :columns="columns" />
```

```javascript
data() {
  return {
    tableId: 'myList.tableID',          // 全局唯一
    version: 1.0,                       // 列变更必更新
    columns: [
      { title: '路公司', field: 'cCompanyName', minWidth: this.$companyWidth, align: 'left', showOverflow: 'tooltip' },
      { title: '门架编码', field: 'vcGantryId', visible: false, width: 150, showOverflow: 'tooltip' },  // 默认隐藏
      { title: '客车', children: [
        { title: '客一流量', field: 'nCntK1', width: 100, showOverflow: 'tooltip' },
        { title: '客二流量', field: 'nCntK2', width: 100, showOverflow: 'tooltip' }
      ]},
      { title: '合计', children: [ { title: '总流量', field: 'allCnt', width: 100 } ] }
    ]
  };
},
methods: {
  // 切换查询类型时动态显隐列
  toggleColumns() {
    this.columns.forEach((item) => {
      if (item.field === 'vcIntervalName' || item.field === 'vcTollIntervalId') {
        item.visible = (this.isType === '0');
      }
    });
    // 改 visible 后必须调 loadColumn 才生效（底层 vxe-table API）
    this.$refs.CtsTable.$refs.xGrid.loadColumn(this.columns);
  }
}
```

:::warning 运行时改列必调 loadColumn
直接修改 `columns[i].visible` 不会触发视图更新，必须调用 `this.$refs.CtsTable.$refs.xGrid.loadColumn(this.columns)` 才会重新渲染列。`$refs.xGrid` 是 cts-table 内部的 vxe-grid 实例。
:::

---

### 四、ctsSlide 滑出面板应用

#### 1. 新增 / 编辑表单（footer slot + 动态标题）

```vue
<ctsSlide
  :title="dialogType === '0' ? '新增' : '编辑'"
  :visible.sync="dialogVisible"
  :mask-closable="false"
  width="55%">
  <div class="modular-view-body">
    <el-form :inline="true" :rules="rules" label-width="120px" :model="dialogForm" ref="dialogForm">
      <el-row>
        <el-col :span="12">
          <el-form-item label="月份：" prop="nmonth">
            <!-- v-if 控制内部组件按需挂载，避免未打开就渲染 -->
            <el-date-picker
              v-if="dialogVisible"
              :disabled="dialogType === '1'"
              v-model="dialogForm.nmonth"
              format="yyyy-MM"
              value-format="yyyyMM"
              :picker-options="pickerOptions"
              type="month" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <div slot="footer" class="modular-view-footer">
    <el-button type="primary" @click="submitDialogForm('0')" size="medium">保 存</el-button>
    <el-button type="primary" @click="submitDialogForm('1')" size="medium">提 交</el-button>
  </div>
</ctsSlide>
```

:::tip 内部表单用 v-if="dialogVisible"
面板未打开时不渲染内部 `el-date-picker` / `el-select`，避免提前初始化与校验闪烁。
:::

#### 2. 详情面板：固定 px 宽度 + 嵌入业务子组件 + 关闭即销毁

```vue
<ctsSlide
  title="核对确认"
  :visible.sync="detailDrawerVisible"
  :mask-closable="false"
  width="1200px">
  <check-drawer ref="checkDrawerRef" v-if="detailDrawerVisible" @getOkData="getOkData" />
</ctsSlide>
```

```javascript
const auditSureF = (val) => {
  request(params).then(({ isError, message, data }) => {
    if (isError) { this.$message.error(message); return; }
    this.detailDrawerVisible = true;
    this.$nextTick(() => {
      // 打开后通过 ref 调用子组件方法注入数据
      data ? this.$refs.checkDrawerRef.getTargetInfo({ ...val, ...data })
           : this.$refs.checkDrawerRef.getTargetInfo({ ...val });
    });
  });
};
const getOkData = (flag) => {
  this.detailDrawerVisible = false;   // 关闭即销毁子组件（v-if）
  if (!flag) return;
  this.pageIndex = 1;
  this.getTableData();
};
```

#### 3. 详情面板内嵌多个 CtsTable（关闭重置）

一个 `ctsSlide` 里嵌 2 个 `CtsTable`，各自独立 `table-id` / `version` / `ref`。

```vue
<ctsSlide title="详情" :visible.sync="detailDrawerStatus" :mask-closable="false" width="1160px">
  <div class="content">
    <div class="table-title">关联流水</div>
    <CtsTable
      :loading="loading"
      :table-data="tableData"
      :last-col-auto-width="false"
      :columns="columns"
      :table-id="tableId"
      :version="version"
      ref="CtsTable"
      class="height-160" />
    <div class="table-title">该车其他通行流水查询</div>
    <CtsTable
      :loading="queryLoading"
      :table-data="queryTableData"
      :last-col-auto-width="false"
      :columns="queryColumns"
      :table-id="queryTableId"
      :version="queryVersion"
      ref="queryCtsTable" />
  </div>
</ctsSlide>
```

```javascript
watch: {
  detailDrawerStatus: {
    handler(val) {
      if (!val) {
        // 关闭时清空数据，下次打开是干净状态
        this.resetDetailInfo();
        this.timeRange.startDate = null;
        this.timeRange.endDate = null;
        this.tableData = [];
        this.queryTableData = [];
      }
    }
  }
},
methods: {
  // 父组件通过这个方法驱动打开并注入数据
  changeDetailDrawerStatus(bool, val) {
    this.detailDrawerStatus = bool;
    // 把 val 字段映射到 detailInfo...
    this.getTableData();
    this.queryF();
  }
}
```

---

### 五、ctsCard 信息分组应用

#### 1. ctsSlide 内多区块 ctsCard 分组展示

`ctsCard` 作为信息分组容器，`title` + `:bordered="false"` + `:padding="0"`，内部 `el-row` + `el-col` 四列 key-value。

```vue
<ctsSlide :visible="dialogVisible" :afterClose="afterCloseHandle" title="车辆详情" :zIndex="1000" width="70%">
  <div class="modular-view-body" style="padding: 0 15px 15px 15px;">
    <el-form label-width="140px" ref="ruleForm" size="small" :model="form">
      <ctsCard title="车辆库信息" :bordered="false" :padding="0">
        <el-row class="line-height-30">
          <el-col :span="6">
            <el-form-item label="车牌：">
              <div class="ellipsis-text">{{ form.license }}_{{ form.licenseColor }}</div>
            </el-form-item>
          </el-col>
          <!-- 其余 el-col... -->
        </el-row>
      </ctsCard>
      <ctsCard title="发行信息" :bordered="false" :padding="0" v-if="showIssueBox">
        <el-row class="publish-pic">
          <el-form-item label="电子档案：">
            <template v-for="(item, index) in issueVehicleInfo.drivingLicenseIsPic">
              <el-image v-if="item" :key="index" lazy
                :preview-src-list="issueVehicleInfo.drivingLicenseIsPic" :src="item" />
            </template>
          </el-form-item>
        </el-row>
      </ctsCard>
      <ctsCard title="通行流水" :bordered="false" :padding="0">
        <!-- ... -->
      </ctsCard>
    </el-form>
  </div>
</ctsSlide>
```

#### 2. 自定义 title slot + 内嵌 CtsTable 日志

```vue
<!-- 常用组合：icon radious :bordered="false" -->
<ctsCard :style="{ width: '100%', height: '100%' }" icon radious :bordered="false">
  <div slot="title">
    <span>确认信息</span>
    <span v-if="targetInfo.dataSource == 7" style="color: red">（当前确认的是待确认通行流水）</span>
  </div>
  <!-- 表单内容... -->
</ctsCard>

<!-- ctsCard 内嵌 CtsTable 做日志列表 -->
<ctsCard title="日志列表" :style="{ width: '100%' }" icon radious :bordered="false">
  <CtsTable :loading="isLoading" :table-data="tableData" :last-col-auto-width="false" :columns="columns" />
</ctsCard>
```

```scss
// 覆盖 ctsCard 内边距
::v-deep .cts-card__body { margin: 4px; background: #fff; padding-bottom: 0; padding-top: 4px; }
::v-deep .cts-card__header { padding: 4px 12px; }
```

---

### 六、ctsDialog 弹窗应用

#### 1. 小型表单弹窗（customDialogClass 穿透样式）

```vue
<ctsDialog
  :visible.sync="dialogVisible"
  customDialogClass="custom-flow-dialog"
  :title="dialogTitle"
  width="520px"
  size="small"
  :close-on-click-modal="false"
  @cancel="closedHandle"
  @closed="closedHandle"
  @confirm="applySubmit">
  <div style="padding: 10px 0;">
    <el-form size="small" class="custom_form" :model="form" status-icon
      ref="ruleForm" :rules="rulesForm" label-width="100px">
      <el-form-item label="路公司" prop="companyId">
        <company-select :defaultCompanyId="form.companyId" size="small" width="100%" />
      </el-form-item>
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="form.mobile" placeholder="请输入11位手机号" maxlength="11" clearable show-word-limit />
      </el-form-item>
    </el-form>
  </div>
</ctsDialog>
```

```javascript
applySubmit() {
  this.$refs['ruleForm'].validate((valid) => {
    if (!valid) return;
    request({ url: this.$interfaces['xxxConfig'].url, method: 'post', data: { ...this.form, status } })
      .then((res) => {
        if (res.code === 0 || res.code === 200) {
          this.$message.success(res.data || '操作成功');
          this.dialogVisible = false;
          this.$emit('configSuccessEvent');
        } else {
          this.$message.error(res.message || '操作失败');
        }
      });
  });
}
```

:::tip customDialogClass 的作用
`customDialogClass` 是 cts 扩展类名，会拼到 el-dialog 的 `custom-class` 上。配合**非 scoped 的 `<style lang="scss">`** 可穿透定制弹窗内部样式（如 `.custom_form { ... }`）。也用于触发流式 / 全屏高度模式（`custom-flow-dialog` / `custom-full-dialog`）。
:::

#### 2. props 双向同步模式（支持 v-model）

内部维护 ref + watch 双向同步，支持父组件 `v-model` 或 `:dialogVisible.sync`。

```vue
<ctsDialog
  :visible.sync="innerDialogVisible"
  customDialogClass="custom-flow-dialog detail-dialog-v4"
  title="核对确认"
  width="1300px"
  :close-on-click-modal="false"
  @cancel="cancel"
  @confirm="markSure"
  top="0px" />
```

```javascript
// Composition API 写法
const props = defineProps({ dialogVisible: Boolean });
const emit = defineEmits(['update:dialogVisible', 'closeDialog']);

const innerDialogVisible = ref(props.dialogVisible);
watch(() => props.dialogVisible, (val) => { innerDialogVisible.value = val; });
watch(innerDialogVisible, (val) => {
  if (!val) emit('closeDialog');      // 关闭时通知父组件
  emit('update:dialogVisible', val); // 支持 .sync / v-model
});
const cancel = () => { innerDialogVisible.value = false; };
const markSure = () => { innerDialogVisible.value = false; };
```

:::tip top="0px" 做全屏式弹窗
配合 `customDialogClass` 把 `top` 设为 `0px`，弹窗顶到屏幕顶部，配合大 `width` 可做全屏式详情弹窗。
:::

---

### 七、工具函数应用

#### formateValue（金额格式化）

最常见于表格金额列，见上文「金额格式化列」。封装链路：

```
表格列 slot → this.$formatAmount(row.xxx)  → this.$formateValue.formatAmount(val, 2, true, true, ',')
```

#### activityJump（业务系统跳转）

用于登出后跳回门户 / 用户中心——**不挂 prototype，直接用静态方法**。

```javascript
import { activityJump } from 'cts-ui';

// 登出 / 返回门户
function backPortal() {
  activityJump.Instance({
    options: { systemId: 'my-system' },
    // 目标门户地址，可按环境判断
    src: location.origin
  });
}
```

#### querystring 与 v-transfer-dom

:::warning 较少使用
`querystring` 工具与 `v-transfer-dom` 指令在多数业务项目中使用较少。`v-transfer-dom` 仅由 `cts-ui` 导出，业务项目需要自行通过 `Vue.directive('transfer-dom', TransferDom)` 注册后才能使用。它们的纯 API 说明见 [utils.md](./utils.md) 与 [directives.md](./directives.md)。
:::

---

### 八、Composition API（@vue/composition-api）下的写法

部分新页面用 `defineComponent` + `setup()` + `reactive`。要点：

- `cts-search` / `cts-search-item` / `CtsTable` / `ctsPagination` 的模板写法与 Options API **完全一致**。
- 通过 `useCommon()` 拿到 `proxy`（等价 this），用 `proxy.$message` / `proxy.$formatAmount` / `proxy.$interfaces` / `proxy.$refs`。
- 状态用 `reactive`，`cts-search` 的 `:model` / `:rules` 直接绑 reactive 对象。
- 列 slot 用 h 函数写法：`({ row }, h) => h('div', formatFeeShow(row.dfee))`。

```vue
<cts-search class="search" size="medium" :model="formInfo" :rules="rules"
  :formSpan="24" label-position="right" :searchOperation="false" :fontWidth="1">
  <template slot="search-form">
    <cts-search-item label="车牌号码" prop="vehicleCode">
      <el-input v-model.trim="formInfo.vehicleCode" placeholder="请输入车牌号码" clearable />
    </cts-search-item>
    <cts-search-item label="通行日期" prop="startDate">
      <dateRangePicker
        :startDate="formInfo.startDate"
        :endDate="formInfo.endDate"
        :date-props="dateProps"
        @change="dateChange" />
    </cts-search-item>
    <cts-search-item :is-button="true" :col-element-num="5">
      <div class="g-flex flex-row">
        <el-button @click="queryF" type="primary">查询</el-button>
      </div>
    </cts-search-item>
  </template>
</cts-search>
```

```javascript
const pageInfo = reactive({
  formInfo: { startDate: '', endDate: '', vehicleCode: '', payId: '', orderId: '' },
  // 限制不可选未来日期
  dateProps: {
    pickerOptions: { disabledDate(time) { return time.getTime() > dayjs().endOf('day').valueOf(); } },
    clearable: false
  },
  rules: { startDate: [{ required: true, message: '请选择通行日期', trigger: 'change' }] },
  disputedDataTotal: 0,
  disputedDataPageIndex: 1,
  disputedDataPageSize: 20
});
const disputedDataHandleCurrentChange = (val) => {
  pageInfo.disputedDataPageSize = val.limit;
  pageInfo.disputedDataPageIndex = val.page;
  getDisputedData(val.page);
};
return { ...toRefs(pageInfo), queryF, disputedDataHandleCurrentChange, dateChange };
```

---

### 九、最佳实践速查

| 场景 | 推荐做法 |
| --- | --- |
| 标准列表页 | `cts-search` + `CtsTable` + `ctsPagination` 三件套，外层 flex 列布局容器 |
| 搜索校验 | `this.$refs.searchForm.$children[0].validate(...)` |
| 列定义 | 放 `data()` 返回值；列多含操作按钮时抽到独立工厂函数 |
| 路公司列 | `minWidth: this.$companyWidth` + `align: this.$companyAlign` |
| 金额列 | slot 里 `this.$formatAmount(row.xxx)` |
| 前端分页 | `:table-data="tableData.slice((p-1)*size, p*size)"`，`total = tableData.length` |
| 列持久化 | `:table-id` + `:version`，列变更必更新 version |
| 运行时显隐列 | 改 `columns[i].visible` 后调 `this.$refs.CtsTable.$refs.xGrid.loadColumn(this.columns)` |
| 详情面板 | `ctsSlide` + 固定 px `width` + `v-if="visible"` 内部组件按需挂载 + `watch` 关闭重置 |
| 弹窗表单 | `ctsDialog` + `:close-on-click-modal="false"` + `customDialogClass` 穿透样式 |
| 弹窗全屏 | `top="0px"` + `customDialogClass="custom-full-dialog"` |
| 信息分组 | `ctsCard` + `:bordered="false" :padding="0"` + 内部 `el-row/el-col` |
| 防 dialog 抖动 | `ElementUI.Dialog.props.lockScroll.default = false` |
| Composition API | 组件模板写法不变，状态用 `reactive`，列 slot 用 h 函数 |
