## CtsSlide 滑出面板

从屏幕右侧滑出的面板组件，常用于详情查看、抽屉式操作。支持遮罩点击关闭、加载态、宽度自定义。

### 基本用法

:::tip 真实应用案例
滑出面板的应用案例（新增/编辑表单、详情面板嵌业务子组件、详情内嵌多个 CtsTable + 关闭重置）见 [应用说明 - ctsSlide 滑出面板应用](../application-guide.md#si-ctsslide-hua-chu-mian-ban-ying-yong)。
:::

```vue
<template>
  <div>
    <el-button @click="visible = true">打开面板</el-button>
    <cts-slide
      :visible.sync="visible"
      title="详情"
      :mask-closable="true"
      width="50%">
      <div>面板内容</div>
      <template #footer>
        <div style="text-align: right;">
          <el-button @click="visible = false">关闭</el-button>
        </div>
      </template>
    </cts-slide>
  </div>
</template>

<script>
export default {
  data() {
    return { visible: false };
  }
};
</script>
```

### Props

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| visible | 是否显示，支持 `.sync` | boolean | `false` |
| title | 标题 | string | `标题` |
| width | 面板宽度 | string | `68%` |
| z-index | 层级 | number | `999` |
| mask-closable | 点击遮罩是否关闭 | boolean | `false` |
| loading | 是否加载中（显示 loading 遮罩并锁定滚动） | boolean | `false` |
| close | Vue transition 的 `leave` 钩子；点击关闭后进入离场动画时调用 | Function | `() => ''` |
| before-close | Vue transition 的 `beforeLeave` 钩子 | Function | `() => ''` |
| after-close | Vue transition 的 `afterLeave` 钩子 | Function | `() => ''` |
| styles | 保留字段；当前版本未绑定到任何节点 | object | — |
| custom-class | 自定义类名 | string | `''` |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| update:visible | `visible` 变化同步（`.sync`） | boolean |
| open | 面板打开时触发 | — |
| close | 面板关闭时触发（点击关闭按钮或遮罩） | — |

### Slots

| name | 说明 |
| --- | --- |
| default | 面板内容 |
| footer | 面板底部 |

### 全局默认值配置

`cts-slide` 提供一个静态方法 `setDefaults`，可覆盖内部的 open / close 行为配置（如打开 / 关闭时是否锁定 body 滚动）：

```javascript
import { ctsSlide } from 'cts-ui';
ctsSlide.setDefaults({
  open: function () { document.body.style.overflow = 'hidden'; },
  close: function () { document.body.style.overflow = ''; }
});
```

:::tip 也可在 Vue.use 时传入
`cts-slide` 的 `install` 会调用 `setDefaults(opts)`，所以默认值也可以在注册组件时直接传入：

```javascript
import Vue from 'vue';
import { ctsSlide } from 'cts-ui';
Vue.use(ctsSlide, {
  open: function () { document.body.style.overflow = 'hidden'; },
  close: function () { document.body.style.overflow = ''; }
});
```

这与单独调用 `ctsSlide.setDefaults(...)` 等价。
:::

:::tip 默认行为
组件内部默认会在打开时 `document.body.style.overflow = 'hidden'` 锁定滚动，关闭时还原。`setDefaults` 可覆盖此行为。
:::

### 注意事项

- 关闭按钮与遮罩点击会触发组件事件 `close`；`close` prop 则是 transition 的 `leave` 钩子，两者含义不同。业务关闭逻辑建议监听 `@close`。
- `styles` 已声明但当前不会生效；需要定制样式时请使用 `custom-class` 配合全局样式。
- 根容器 `z-index` 由 `z-index` prop（默认 999）控制；其内部遮罩和面板虽各自设置为 `1090`，但仍受根容器层叠上下文约束，不能视为全局层级 1090。
- 组件打开 / 关闭使用 `slide-fade` 过渡动画（0.3s，从右侧 `translateX(100%)` 滑入）。
