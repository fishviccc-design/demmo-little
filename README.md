# 自留地

> 说你想说的，趁你还想说的时候。

一个纯静态博客。零构建、零依赖、零后端。

---

## 本地预览

双击 `index.html` 即可打开，但部分浏览器会拦截本地 JS 加载，推荐起一个简单服务器：

```bash
# 方式一：Node（推荐）
node .workbuddy/serve.js
# 访问 http://localhost:5178/

# 方式二：Python
python -m http.server 8000
# 访问 http://localhost:8000/

# 方式三：VS Code 装一个 Live Server 插件右键 index.html
```

## 让手机也能访问——三个方案

### 方案 A：GitHub Pages（免费、永久、推荐 ⭐⭐⭐⭐⭐）

给你一个永久在线的网址 `https://你的用户名.github.io/ziliudi/`，手机电脑都能访问，自带 HTTPS。

**三步上线**：

1. **登录 [github.com](https://github.com)**（没账号就注册一个，2 分钟）

2. **新建仓库**：点右上角 `+` → `New repository`
   - Repository name 填 `ziliudi`（或你喜欢的名字）
   - 勾选 `Public`（免费版必须公开）
   - 不要勾 "Add README"
   - 点 `Create repository`

3. **上传代码**（二选一）：

   **懒人法（GitHub 网页上传）**：
   - 在仓库页面点 "uploading an existing file"
   - 把项目目录里的 `index.html` / `styles.css` / `app.js` / `articles.js` 拖进去
   - 点最下面 `Commit changes`

   **命令行法**（以后更新方便）：
   ```bash
   cd 项目目录
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/ziliudi.git
   git push -u origin main
   ```

4. **开启 Pages**：仓库页面 → `Settings` → 左侧 `Pages` → Source 选 `main` 分支 `/ (root)` → Save

   等 1-2 分钟，页面上会显示：
   > ✅ Your site is live at https://你的用户名.github.io/ziliudi/

   **这个就是手机能打开的网址。**

---

### 方案 B：Vercel（免费、更快、有自定义域名）

步骤更少，也更快：

1. 用 GitHub 账号登录 [vercel.com](https://vercel.com)
2. 点 `Add New...` → `Project`
3. 选刚才创建的 `ziliudi` 仓库 → `Import`
4. 所有选项保持默认 → `Deploy`

30 秒后给你一个 `https://ziliudi-xxx.vercel.app` 的网址，手机直接打开。

---

### 方案 C：内网穿透（临时预览用）

仅用于**临时让手机看看效果**，电脑关了网址就失效。

```bash
# 1. 安装 ngrok（https://ngrok.com 下载）
# 2. 本地先跑起来
node .workbuddy/serve.js

# 3. 另开一个终端
ngrok http 5178
```

会给你一个 `https://xxxx.ngrok.io` 的临时网址，手机浏览器打开即可。关闭终端就失效。

---

## 项目结构

```
ziliudi/
├── index.html          # 单页入口
├── styles.css          # 样式
├── app.js              # 路由 + 渲染 + 编辑器
├── articles.js         # 文章数据（加新文章改这里）
├── README.md           # 本文件
└── .workbuddy/         # 本地开发用，不用部署
    └── serve.js        # 本地预览服务器
```

## 加一篇新文章

打开 `articles.js`，往数组里 push 一条：

```js
{
  slug: "my-new-post",           // URL 里的标识，用英文
  title: "标题",
  date: "2026-04-22",             // YYYY-MM-DD
  tags: ["标签1", "标签2"],
  excerpt: "首页显示的摘要",
  content: `\n正文用 Markdown 写\n\n## 小标题\n段落…\n`
}
```

或者直接用站内右下角的 ✏️ 按钮在网页里写，写完可导出 Markdown。

## 技术栈

- 纯 HTML + CSS + JavaScript，零构建
- [marked.js](https://marked.js.org/) 做 Markdown 渲染
- [highlight.js](https://highlightjs.org/) 做代码高亮
- Google Fonts（思源宋体 + Inter）
- LocalStorage 存本地草稿和本地发布的文章
