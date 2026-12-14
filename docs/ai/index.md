# 拥抱AI

这里记录我个人学习、使用 AI 及大模型工具过程中的思考、经验与实践沉淀。

## 专栏导航

- [我的 AI 日常学习与工作流实践](/ai/llm-workflow)：提示词框架、代码/文档辅助工作流与复盘模板。
- [AI Agent 与效率工具探索记录](/ai/agents-and-tools)：常见 Agent 工具、MCP 生态与自动化效率实验。

## 如何新增一篇 AI 笔记

1. 在 `docs/ai/` 目录下新建一个 Markdown 文件，例如 `docs/ai/rag-notes.md`。
2. 在 `docs/.vitepress/config.mts` 的 `sidebar['/ai/']` 中添加一行菜单项：
   ```ts
   { text: 'RAG 检索实践笔记', link: '/ai/rag-notes' }
   ```
3. 提交并 `git push` 到 GitHub，Cloudflare Pages 会自动完成构建并上线。
