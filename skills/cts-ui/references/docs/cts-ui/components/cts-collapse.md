## CtsCollapse 折叠面板

基于 [element-ui](https://element.eleme.io/) 的 `el-collapse-transition` 实现的折叠面板，由 `cts-collapse` 容器与若干 `cts-collapse-item` 组成。支持手风琴模式与展开收起动画。

### 基本用法

```vue
<template>
  <cts-collapse v-model="activeNames">
    <cts-collapse-item title="一致性 Consistency" name="1">
      <div>与现实生活一致：与现实生活的流程、逻辑保持一致，遵循用户习惯。</div>
    </cts-collapse-item>
    <cts-collapse-item title="反馈 Feedback" name="2">
      <div>控制反馈：通过界面样式和交互动效让用户可以清晰感知自己的操作。</div>
    </cts-collapse-item>
  </cts-collapse>
</template>

<script>
export default {
  data() {
    return { activeNames: ['1'] };
  }
};
</script>
```

### 手风琴模式

`accordion` 为 `true` 时，每次只能展开一个面板：

```vue
<cts-collapse v-model="activeName" accordion>
  <cts-collapse-item title="面板一" name="1">内容一</cts-collapse-item>
  <cts-collapse-item title="面板二" name="2">内容二</cts-collapse-item>
</cts-collapse>
```

## CtsCollapseItem 折叠项

`cts-collapse` 的子项。

### Props

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 面板标题 | string | — |
| name | 唯一标志，用于 `v-model` 匹配 | string / number | 当前组件 `_uid` |
| disabled | 是否禁用 | boolean | `false` |

### Slots

| name | 说明 |
| --- | --- |
| default | 面板内容 |
| title | 自定义面板标题（优先于 `title` prop） |
| extra | 标题右侧的额外内容（点击不触发展开） |

### CtsCollapse Props

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value / v-model | 当前激活的面板 name 数组（手风琴模式下为单个 name） | Array / String / Number | `[]` |
| accordion | 是否手风琴模式 | boolean | `false` |

### CtsCollapse Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| change | 激活面板变化时触发。手风琴模式下返回单个 name，否则返回数组 | activeNames |
| input | `v-model` 同步事件 | activeNames |

### 注意事项

- `cts-collapse-item` 的 `name` 若不传，默认取组件实例 `_uid`（随机），此时如需 `v-model` 控制展开态，务必显式传 `name`。
- `cts-collapse-item` 内部通过 `inject: ['collapse']` 与父级 `cts-collapse` 的 `provide` 通信，请勿脱离 `cts-collapse` 单独使用。
