# Personal Hub

个人知识库与资讯门户（VitePress + Cloudflare Pages），包含 4 个核心模块：

1. **拥抱AI** (`docs/ai/`) —— AI 学习笔记、Prompt 框架与效率工具沉淀。
2. **English-Inquisitor** (`docs/english/`) —— 英语词汇微差辨析与外刊精读专栏。
3. **杂七杂八** (`docs/misc/`) —— 日常随笔、折腾备忘与私人收藏。
4. **NewsNow 实时热榜** (`docs/newsnow/`) —— 联动独立部署的 [`newsnext/newsnow`](https://github.com/newsnext/newsnow)。

## 本地开发与构建

> Windows PowerShell 若禁止执行 `.ps1` 脚本，请使用 `npm.cmd`。

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
```

## 部署指南

详细步骤与 Cloudflare Pages 构建参数请查看 [DEPLOY_CLOUDFLARE.md](./DEPLOY_CLOUDFLARE.md)。
