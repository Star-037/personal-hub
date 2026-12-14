# Cloudflare Pages 双项目联动部署手册

本方案通过 **GitHub 关联 Cloudflare Pages 自动构建**，包含两个独立但导航打通的站点：
1. **子项目**：Fork [`newsnext/newsnow`](https://github.com/newsnext/newsnow)（基础轻量版：免数据库、免登录，开箱浏览全网实时热榜）。
2. **主站**：本仓库 `personal-hub`（包含 **拥抱AI**、**English-Inquisitor**、**杂七杂八** 以及 **NewsNow 实时热榜入口**）。

> 建议**先部署 NewsNow 子项目**拿到它的 `*.pages.dev` 域名，再将其填入主站的环境变量中一起上线。

---

## 第一步：部署 `newsnext/newsnow`（基础轻量版）

1. 打开浏览器访问 [`https://github.com/newsnext/newsnow`](https://github.com/newsnext/newsnow)，点击右上角 **Fork**，将仓库 Fork 到你自己的 GitHub 账号下。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，进入 **Workers & Pages** → **Create** → 选择 **Pages** → **Connect to Git**。
3. 授权并选择你刚才 Fork 的 `newsnow` 仓库，进入构建配置页，严格填写以下参数：

| 配置项 | 填写值 |
| --- | --- |
| **Project name** | 例如 `my-newsnow`（将生成 `https://my-newsnow.pages.dev`） |
| **Production branch** | `main`（与 Fork 仓库默认分支保持一致） |
| **Framework preset** | `None` |
| **Build command** | `pnpm run build` |
| **Build output directory** | `dist/output/public` |
| **Environment variables** | 添加 `NODE_VERSION` = `20` |

4. 点击 **Save and Deploy**，等待构建完成，记下分配的访问地址（如 `https://my-newsnow.pages.dev`）。

> 提示：由于你选择的是基础轻量版，无需创建 Cloudflare D1 数据库，也无需配置 GitHub OAuth 登录环境变量，直接访问即可使用。

---

## 第二步：将主站 `personal-hub` 推送到 GitHub

1. 在 GitHub 上新建一个空仓库（例如 `personal-hub`，不要勾选自动生成 README）。
2. 在本机执行以下任一方式上传代码：
   - **方式 A（推荐，使用辅助脚本）**：
     ```powershell
     cd "C:\Users\PC202\.gemini\antigravity\scratch\personal-hub"
     .\scripts\publish-github.ps1
     ```
     若本机尚未安装 `git`，脚本会提示通过 `winget install --id Git.Git -e --source winget` 安装。
   - **方式 B（图形界面）**：使用 **GitHub Desktop** 添加本地文件夹 `C:\Users\PC202\.gemini\antigravity\scratch\personal-hub` 并 Publish 到 GitHub。

---

## 第三步：在 Cloudflare Pages 部署主站并绑定 NewsNow

1. 回到 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 选择你刚推送的 `personal-hub` 仓库，填写构建参数：

| 配置项 | 填写值 |
| --- | --- |
| **Project name** | 例如 `personal-hub` |
| **Production branch** | `main` |
| **Framework preset** | `None` |
| **Build command** | `npm run build` |
| **Build output directory** | `docs/.vitepress/dist` |
| **Environment variables** | `NODE_VERSION` = `20` <br> `VITE_NEWSNOW_URL` = `第一步得到的 NewsNow 地址`（如 `https://my-newsnow.pages.dev`） |

3. 点击 **Save and Deploy**。构建完成后，访问主站的 `/newsnow/` 页面即可直接看到内嵌与全屏打开的实时热榜；前 3 个模块（拥抱AI、English-Inquisitor、杂七杂八）也全部就绪。

---

## 日常更新与写文章流程

1. **新增文章**：直接在对应目录添加 `.md` 文件：
   - 拥抱AI：`docs/ai/你的文章.md`
   - English-Inquisitor：`docs/english/你的文章.md`
   - 杂七杂八：`docs/misc/你的文章.md`
2. **更新左侧目录**：打开 `docs/.vitepress/config.mts`，在对应路径的 `sidebar` 数组中添加 `{ text: '文章标题', link: '/模块/你的文章' }`。
3. **本地预览**（Windows PowerShell 下请使用 `npm.cmd`）：
   ```powershell
   npm.cmd run dev
   ```
4. **发布上线**：提交并推送到 GitHub `main` 分支，Cloudflare Pages 会在约 1 分钟内自动完成重构建并更新线上站点。
