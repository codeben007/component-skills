## CtsPagination 分页

基于 [element-ui](https://element.eleme.io/) 的 `el-pagination` 二次封装的组件，常搭配 [`cts-table`](./cts-table.md) 使用。通过 `page` / `limit` 双向绑定，并在分页变化时统一抛出 `pagination` 事件。

### 基本用法

:::tip 真实应用案例
分页的应用案例（与 CtsTable 联动、前端分页 slice 切片、`page`/`limit` 合并进 formData、自定义每页条数 `[20,100,200,500]`）见 [应用说明 - 标准列表页](../application-guide.md#er-biao-zhun-lie-biao-ye-cts-search-ctstable-ctspagination-san-jian-tao)。
:::

```vue
<template>
  <cts-pagination
    :total="pageInfo.total"
    :page.sync="pageInfo.pageIndex"
    :limit.sync="pageInfo.pageSize"
    align="right"
    layout="total, prev, pager, next, jumper"
    @pagination="handleCurrentChange" />
</template>

<script>
export default {
  data() {
    return {
      pageInfo: { total: 100, pageIndex: 1, pageSize: 10 }
    };
  },
  methods: {
    handleCurrentChange(page) {
      this.pageInfo.pageIndex = page.page;
      this.pageInfo.pageSize = page.limit;
      // 重新拉取列表数据
      this.loadData();
    }
  }
};
</script>
```

:::tip 与 cts-table 搭配
`cts-pagination` 与 `cts-table` 无强绑定关系，由业务自行在 `pagination` 事件中更新 `tableData`。
:::

### Props

| 名称 | 说明 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| page | 当前页数，支持 `.sync` | number | `1` | — |
| limit | 每页显示条目数，支持 `.sync` | number | `10` | — |
| total | 总条目数 | number | `0` | — |
| page-sizes | 每页显示条数可选列表 | array | `[10, 20, 50]` | — |
| layout | 组件布局，子组件名用逗号分隔 | string | `total, sizes, prev, pager, next, jumper` | — |
| background | 是否显示背景色 | boolean | `false` | — |
| align | 对齐方式 | string | `right` | `left` / `right` / `center` |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| pagination | 页码或每页条数变化时触发 | `{ page: 当前页码, limit: 每页条数 }` |
| update:page | `page` 变化同步（`.sync`） | page |
| update:limit | `limit` 变化同步（`.sync`） | limit |

:::tip
`pagination` 事件在 `size-change` 与 `current-change` 时都会触发，业务侧无需分别监听 `size-change` / `current-change`。
:::
