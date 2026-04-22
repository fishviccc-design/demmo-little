# 部署指南 · 命令行法

> 一次配置，终身使用。以后改文章 → 3 条命令推上线。

---

## 🎯 最终效果

上线后你会得到一个网址：`https://你的用户名.github.io/ziliudi/`

- 全网可访问（手机、电脑、朋友的设备都行）
- 免费、永久在线
- 自带 HTTPS
- 每次 `git push` 后 30 秒自动更新

---

## Part A：一次性配置（只做一次）

### Step 0：装 Git

- 下载：<https://git-scm.com/download/win>
- 全部默认选项安装（点 10 次 Next）
- 装完**重启 PowerShell 或 IDE**
- 验证：`git --version` 能看到版本号即成功

### Step 1：配置 Git 身份

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

> 💡 推荐用 GitHub 的匿名邮箱：GitHub → Settings → Emails → 勾选 "Keep my email addresses private"，会得到一个 `xxx@users.noreply.github.com`

### Step 2：在 GitHub 建仓库

1. 登录 <https://github.com>
2. 右上角 `+` → **New repository**
3. 填写：
   - Repository name：`ziliudi`
   - Visibility：**Public**（免费版必须公开）
   - 其余选项**不要勾**（README / .gitignore / license 都留空）
4. Create repository

### Step 3：本地初始化 + 首次推送

```powershell
# 进项目目录
cd c:\Users\devizhang\WorkBuddy\20260420115943

# 初始化 git
git init
git branch -M main

# 关联远端（把 YOUR_USERNAME 替换成你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/ziliudi.git

# 首次提交 + 推送
git add .
git commit -m "first commit: 自留地上线"
git push -u origin main
```

**推送时会弹浏览器要授权**——登录 GitHub 点同意就行，之后这台电脑永久免登录。

### Step 4：开启 GitHub Pages

1. GitHub 仓库页面 → **Settings**
2. 左侧栏 → **Pages**
3. Source：**Deploy from a branch**
4. Branch：**main** / **/ (root)** → **Save**
5. 等 1-2 分钟，页面顶部会显示网址：
   > ✅ Your site is live at https://YOUR_USERNAME.github.io/ziliudi/

**这就是你的网址。**

---

## Part B：日常更新（重点！）

以后**改任何东西**都只要这 3 条命令：

```powershell
cd c:\Users\devizhang\WorkBuddy\20260420115943

git add .
git commit -m "写了啥改了啥"
git push
```

### 典型场景

**加一篇新文章**：
```powershell
# 1. 改 articles.js，push 一条新文章
# 2. 然后 ↓
git add .
git commit -m "加了一篇：XXX"
git push
```

**改了样式**：
```powershell
git add .
git commit -m "调整字号和配色"
git push
```

**改了文案**：
```powershell
git add .
git commit -m "改了关于页文案"
git push
```

每次 push 后刷新手机浏览器，30 秒内生效。

---

## Part C：常见问题

### `git: command not found`
Git 没装好，或者没重启终端。重启 PowerShell 再试。

### `Authentication failed`
GitHub 2021 年起禁用密码登录。两种解法：

**解法 1（推荐）：用 Git Credential Manager**
Windows 版 Git 默认装了这个，第一次 push 会自动弹浏览器授权，配好一劳永逸。

**解法 2：用 Personal Access Token**
1. GitHub → 右上角头像 → Settings → Developer settings
2. Personal access tokens → Tokens (classic) → Generate new token (classic)
3. 勾 `repo` 权限 → Generate
4. 复制 token（格式 `ghp_xxxxx`）
5. 下次 push 要密码时，**粘贴这个 token**（不是 GitHub 登录密码）

### `fatal: remote origin already exists`
说明你已经加过远端了。移除再重加：
```powershell
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/ziliudi.git
```

### `Your branch is behind origin/main`
本地没有远端的最新改动。先拉取再推送：
```powershell
git pull --rebase
git push
```

### 推送成功但网站没更新
- 等 1-2 分钟，GitHub Pages 构建需要时间
- 仓库页面 → Actions 标签页可以看构建状态
- 手机浏览器强制刷新（iOS Safari 长按刷新按钮）

### 我想换个网址名字
- 改仓库名：Settings → 最顶部 Repository name → Rename
- 网址会跟着变成 `https://YOUR_USERNAME.github.io/新名字/`

### 我想用自己的域名（比如 ziliudi.com）
- 买域名（阿里云/Namecheap 都行，约 50-100 元/年）
- 仓库 Settings → Pages → Custom domain 填你的域名
- 域名控制台加一条 CNAME 记录指向 `YOUR_USERNAME.github.io`
- 自动免费续签 HTTPS

---

## Part D：心智模型（搞懂这几个概念就通了）

| 概念 | 一句话解释 |
|---|---|
| **Git** | 本地管理代码版本的工具（像你的本子记录每次改动） |
| **GitHub** | 放 Git 仓库的云端平台（像一个公共图书馆） |
| **Repository (repo)** | 一个项目的所有代码 + 历史（就是一个仓库/一本书） |
| **远端 (remote/origin)** | GitHub 上的仓库地址（你本子的云端备份） |
| **commit** | 一次保存（你在本子上写了一页） |
| **push** | 把本地保存上传到云端（把本子拍照上传） |
| **GitHub Pages** | GitHub 提供的静态网站托管服务（免费、永久） |
| **main 分支** | 主线代码（相当于"正式稿"这条线） |

---

## 一句话总结

**配置一次，以后改东西永远就三条：**

```powershell
git add .
git commit -m "说明"
git push
```
