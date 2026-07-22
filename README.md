# cts-ui Agent Skill

适用于 Codex、Claude Code、Trae 等兼容 Agent Skills 的 `cts-ui` Vue 2 组件库知识技能。Skill 自带可移植的组件文档快照，不依赖软链接。

## 安装

发布到 GitHub 后，将 `<owner>/<repo>` 替换为实际仓库地址：

```bash
# 当前项目安装：默认项目级
npx skills add <owner>/<repo> --skill cts-ui --agent codex --copy

# 用户级安装：后续任意项目可用
npx skills add <owner>/<repo> \
  --skill cts-ui \
  --agent codex \
  --agent claude-code \
  --agent trae \
  --global \
  --copy \
  --yes
```

`--copy` 强制使用普通文件复制，避免创建软链接。

## 仓库结构

```text
skills/cts-ui/
├── SKILL.md
└── references/docs/cts-ui/
```

`skills/cts-ui/SKILL.md` 是入口；`references/docs/cts-ui/` 是随 skill 分发的文档快照。

## 维护与发布

1. 在 cts-ui 源码仓库先更新权威文档 `docs/cts-ui/`。
2. 同一变更中同步 `skills/cts-ui/references/docs/cts-ui/`。
3. 执行 `npm run verify`。
4. 提交、推送 GitHub，并创建语义化 tag / Release，例如 `v1.2.0`。

```bash
npm run verify
git tag v1.2.0
git push origin main --tags
```

GitHub Actions 会在 push 和 pull request 时自动执行结构校验。发布前不应只修改快照而不回写 cts-ui 源码仓库中的权威文档。
