/**
 * 慢日子 · 主逻辑
 * - Hash 路由：#/ / #/post/:slug / #/tags / #/tag/:name / #/about
 * - Markdown 渲染（marked + highlight.js）
 * - 搜索 & 标签过滤
 * - 本地写作：FAB + 浮层编辑器 + localStorage 持久化 + 导出 Markdown
 */
(function () {
  const app = document.getElementById("app");
  const navLinks = document.querySelectorAll(".nav-links a");

  // ---------- 本地存储 ----------
  const STORAGE_KEY = "slow-days:local-posts";
  const DRAFT_KEY = "slow-days:draft";

  const LocalStore = {
    list() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
      catch (e) { return []; }
    },
    save(posts) { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); },
    add(post) {
      const list = this.list();
      list.push(post);
      this.save(list);
    },
    remove(slug) {
      this.save(this.list().filter(p => p.slug !== slug));
    },
    exists(slug) {
      return this.list().some(p => p.slug === slug);
    },

    getDraft() {
      try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); }
      catch (e) { return null; }
    },
    saveDraft(d) { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); },
    clearDraft() { localStorage.removeItem(DRAFT_KEY); }
  };

  // ---------- 合并文章列表 ----------
  function getAllArticles() {
    const builtin = (window.ARTICLES || []).map(a => ({ ...a, _local: false }));
    const local = LocalStore.list().map(a => ({ ...a, _local: true }));
    return builtin.concat(local).sort((a, b) => b.date.localeCompare(a.date));
  }

  // 配置 marked
  marked.setOptions({
    breaks: true,
    gfm: true,
    highlight: function (code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try { return hljs.highlight(code, { language: lang }).value; } catch (e) {}
      }
      try { return hljs.highlightAuto(code).value; } catch (e) {}
      return code;
    }
  });

  // ---------- 工具函数 ----------
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const formatDate = (d) => { const [y, m, day] = d.split("-"); return `${y}.${m}.${day}`; };
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  function findArticle(slug) { return getAllArticles().find(a => a.slug === slug); }
  function prevOf(slug) {
    const arr = getAllArticles();
    const i = arr.findIndex(a => a.slug === slug);
    return i < arr.length - 1 ? arr[i + 1] : null;
  }
  function nextOf(slug) {
    const arr = getAllArticles();
    const i = arr.findIndex(a => a.slug === slug);
    return i > 0 ? arr[i - 1] : null;
  }

  function allTags() {
    const map = {};
    getAllArticles().forEach(a => (a.tags || []).forEach(t => map[t] = (map[t] || 0) + 1));
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }

  // slug 生成：中文转拼音不靠谱，直接用时间戳 + 随机字符
  function generateSlug(title) {
    const ascii = (title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    const stamp = Date.now().toString(36);
    return ascii ? `${ascii}-${stamp}` : `note-${stamp}`;
  }

  // 自动摘要：从正文里抽前 80 个字
  function autoExcerpt(content) {
    const plain = (content || "")
      .replace(/```[\s\S]*?```/g, "")        // 去掉代码块
      .replace(/[#>*_`\[\]()~\-]/g, "")       // 去掉 markdown 标记
      .replace(/\n+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return plain.length > 80 ? plain.slice(0, 80) + "…" : plain;
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  // ---------- 渲染：文章列表项 ----------
  function renderPostItem(a) {
    const tags = (a.tags || []).map(t =>
      `<a href="#/tag/${encodeURIComponent(t)}" class="tag">${escapeHtml(t)}</a>`
    ).join("");
    const badge = a._local ? `<span class="draft-badge">本地</span>` : "";
    return `
      <li class="post-item">
        <div class="post-meta">
          <span>${formatDate(a.date)}</span>
          <span class="dot"></span>
          <span>${(a.tags && a.tags[0]) || "随笔"}</span>
        </div>
        <h2 class="post-title">
          <a href="#/post/${encodeURIComponent(a.slug)}">${escapeHtml(a.title)}</a>${badge}
        </h2>
        <p class="post-excerpt">${escapeHtml(a.excerpt || "")}</p>
        <div class="post-tags">${tags}</div>
      </li>
    `;
  }

  // ---------- 页面：首页 ----------
  function renderHome() {
    const articles = getAllArticles();
    const listHtml = articles.length
      ? articles.map(renderPostItem).join("")
      : `<div class="empty"><div class="empty-icon">✒️</div><p>这儿还没动静。点右下角的红按钮，说两句。</p></div>`;

    app.innerHTML = `
      <section class="hero">
        <p class="hero-sub">a place of your own</p>
        <h1 class="hero-title">自留地</h1>
        <p class="hero-desc">说你想说的，<span class="accent">趁你还想说的时候</span>。</p>
      </section>

      <div class="search-box">
        <span class="search-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3-3"></path></svg>
        </span>
        <input type="text" id="search" class="search-input" placeholder="翻翻以前说过什么…" autocomplete="off" />
      </div>

      <ul class="post-list" id="post-list">${listHtml}</ul>
      <div id="empty-state"></div>
    `;

    const input = document.getElementById("search");
    const list = document.getElementById("post-list");
    const emptyState = document.getElementById("empty-state");
    input.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      const all = getAllArticles();
      if (!q) {
        list.innerHTML = all.map(renderPostItem).join("");
        emptyState.innerHTML = "";
        return;
      }
      const filtered = all.filter(a =>
        a.title.toLowerCase().includes(q) ||
        (a.excerpt || "").toLowerCase().includes(q) ||
        (a.content || "").toLowerCase().includes(q) ||
        (a.tags || []).some(t => t.toLowerCase().includes(q))
      );
      if (filtered.length) {
        list.innerHTML = filtered.map(renderPostItem).join("");
        emptyState.innerHTML = "";
      } else {
        list.innerHTML = "";
        emptyState.innerHTML = `
          <div class="empty">
            <div class="empty-icon">✒️</div>
            <p>没说过 "${escapeHtml(q)}" 这种话</p>
            <p style="font-size:13px;margin-top:8px;">换个词试试</p>
          </div>
        `;
      }
    });
  }

  // ---------- 页面：文章详情 ----------
  function renderPost(slug) {
    const a = findArticle(slug);
    if (!a) return renderNotFound();

    const html = marked.parse(a.content || "");
    const tagsHtml = (a.tags || []).map(t =>
      `<a href="#/tag/${encodeURIComponent(t)}" class="tag">${escapeHtml(t)}</a>`
    ).join("");

    const prev = prevOf(slug);
    const next = nextOf(slug);
    const navPrev = prev
      ? `<a href="#/post/${encodeURIComponent(prev.slug)}" class="post-nav-item">
           <div class="post-nav-label">← 更早说过</div>
           <div class="post-nav-title">${escapeHtml(prev.title)}</div>
         </a>`
      : `<div class="post-nav-item post-nav-empty"></div>`;
    const navNext = next
      ? `<a href="#/post/${encodeURIComponent(next.slug)}" class="post-nav-item next">
           <div class="post-nav-label">后来又说 →</div>
           <div class="post-nav-title">${escapeHtml(next.title)}</div>
         </a>`
      : `<div class="post-nav-item post-nav-empty"></div>`;

    const localBadge = a._local ? `<span class="draft-badge">本地</span>` : "";
    const localActions = a._local
      ? `<button class="export-btn" id="btn-export">⬇ 导出 Markdown</button>
         <button class="export-btn delete-btn" id="btn-delete">🗑 删除</button>`
      : "";

    app.innerHTML = `
      <article class="article">
        <a href="#/" class="back-link">← 回首页</a>

        <header class="article-header">
          <div class="article-meta">
            <span>${formatDate(a.date)}</span>
            <span>·</span>
            <span>${(a.tags && a.tags[0]) || "随笔"}</span>
          </div>
          <h1 class="article-title">${escapeHtml(a.title)}${localBadge}</h1>
          ${localActions ? `<div style="margin-top:20px;">${localActions}</div>` : ""}
        </header>

        <div class="article-body">${html}</div>

        <footer class="article-footer">
          <div class="article-tags">${tagsHtml}</div>
          <div class="post-nav">
            ${navPrev}
            ${navNext}
          </div>
        </footer>
      </article>
    `;

    document.querySelectorAll("pre code").forEach(block => {
      try { hljs.highlightElement(block); } catch (e) {}
    });

    if (a._local) {
      document.getElementById("btn-export").addEventListener("click", () => exportMarkdown(a));
      document.getElementById("btn-delete").addEventListener("click", () => {
        if (confirm(`确定要删掉《${a.title}》吗？删了就没了。`)) {
          LocalStore.remove(a.slug);
          toast("删了");
          location.hash = "#/";
        }
      });
    }
  }

  // ---------- 页面：标签云 ----------
  function renderTags(activeTag) {
    const tags = allTags();
    const total = getAllArticles().length;
    const cloudHtml = tags.map(([t, c]) => {
      const active = activeTag === t ? " active" : "";
      return `<a href="#/tag/${encodeURIComponent(t)}" class="tag-cloud-item${active}">${escapeHtml(t)}<span class="count">${c}</span></a>`;
    }).join("");

    let filteredListHtml = "";
    if (activeTag) {
      const filtered = getAllArticles().filter(a => (a.tags || []).includes(activeTag));
      filteredListHtml = `
        <h3 class="tag-section-title"><span class="accent"># ${escapeHtml(activeTag)}</span> · 共 ${filtered.length} 篇</h3>
        <ul class="post-list">${filtered.map(renderPostItem).join("")}</ul>
      `;
    } else {
      filteredListHtml = `
        <h3 class="tag-section-title">全部文章 · 共 ${total} 篇</h3>
        <ul class="post-list">${getAllArticles().map(renderPostItem).join("")}</ul>
      `;
    }

    app.innerHTML = `
      <section class="tags-header">
        <h1 class="tags-title">标签</h1>
        <p class="tags-subtitle">说过的话，大致按类归一下</p>
      </section>

      <div class="tag-cloud">
        <a href="#/tags" class="tag-cloud-item${activeTag ? "" : " active"}">全部<span class="count">${total}</span></a>
        ${cloudHtml}
      </div>

      ${filteredListHtml}
    `;
  }

  // ---------- 页面：关于 ----------
  function renderAbout() {
    app.innerHTML = `
      <section class="about">
        <div class="about-avatar">地</div>
        <h1>关于这里</h1>
        <p class="about-slogan">说你想说的，趁你还想说的时候</p>

        <div class="about-body">
          <p>这是一块自留地。</p>

          <p>不是社交平台，不给谁看，不赚谁的钱，也不讨好谁。想写就写，写完就走，回头看不看都行。</p>

          <h2>为什么叫自留地</h2>
          <p>从前农民家家户户除了公家的地，还能有一小块自己的。种什么都行，不交公粮。</p>

          <p>现在的互联网，几乎哪哪都是公家的。你说一句话，先要看它能不能过审，再要看有没有人点赞，最后还要担心会不会惹什么麻烦。</p>

          <p>所以留一块地给自己。就一块。</p>

          <h2>规矩只有一条</h2>
          <p><strong>说你想说的，趁你还想说的时候。</strong></p>

          <p>很多话，这个月说得出口，下个月就说不出了。不是变成熟了，是被磨钝了。</p>

          <p>趁没钝的时候，先说出来，存着。</p>

          <h2>怎么用</h2>
          <p>右下角那个红色的按钮，点一下就能写。写的东西只存在你这台电脑的浏览器里——你不导出，没人看得见，连我也看不见。</p>
          <p>想带走的话，每篇都能导出成 Markdown 文件。</p>
        </div>

        <div class="about-contacts">
          <a href="mailto:hello@example.com" class="about-contact">✉ 邮件</a>
          <a href="#" class="about-contact">📝 RSS</a>
        </div>
      </section>
    `;
  }

  function renderNotFound() {
    app.innerHTML = `
      <div class="empty" style="padding:160px 0;">
        <div class="empty-icon">✒️</div>
        <p style="font-family:var(--serif);font-size:20px;margin-bottom:8px;font-weight:600;">这话我没说过</p>
        <p style="font-size:13px;color:var(--text-mute);margin-bottom:24px;">你要找的那篇不在这儿</p>
        <a href="#/" class="back-link" style="justify-content:center;">← 回首页</a>
      </div>
    `;
  }

  // ---------- 路由 ----------
  function route() {
    const hash = location.hash.replace(/^#/, "") || "/";
    let active = "home";

    if (hash === "/" || hash === "") {
      renderHome();
    } else if (hash.startsWith("/post/")) {
      renderPost(decodeURIComponent(hash.slice("/post/".length)));
    } else if (hash === "/tags") {
      renderTags(null); active = "tags";
    } else if (hash.startsWith("/tag/")) {
      renderTags(decodeURIComponent(hash.slice("/tag/".length))); active = "tags";
    } else if (hash === "/about") {
      renderAbout(); active = "about";
    } else {
      renderNotFound();
    }

    navLinks.forEach(a => a.classList.toggle("active", a.dataset.route === active));
    scrollTop();
  }

  // ---------- 编辑器浮层 ----------
  const modal = document.getElementById("editor-modal");
  const fab = document.getElementById("fab-write");
  const fTitle = document.getElementById("f-title");
  const fTags = document.getElementById("f-tags");
  const fExcerpt = document.getElementById("f-excerpt");
  const fContent = document.getElementById("f-content");
  const previewBtn = document.getElementById("toggle-preview");
  const previewPane = document.getElementById("preview-pane");
  const saveBtn = document.getElementById("btn-save");
  const clearBtn = document.getElementById("btn-clear-draft");
  const autosaveTip = document.getElementById("autosave-tip");

  function openModal() {
    const draft = LocalStore.getDraft();
    if (draft) {
      fTitle.value = draft.title || "";
      fTags.value = draft.tags || "";
      fExcerpt.value = draft.excerpt || "";
      fContent.value = draft.content || "";
      autosaveTip.textContent = "接着上次写";
    } else {
      fTitle.value = ""; fTags.value = ""; fExcerpt.value = ""; fContent.value = "";
      autosaveTip.textContent = "";
    }
    previewPane.hidden = true;
    previewBtn.classList.remove("active");
    previewBtn.textContent = "预览";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    setTimeout(() => fTitle.focus(), 100);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  // 打开
  fab.addEventListener("click", openModal);

  // 关闭：点遮罩 / 关闭按钮 / 取消按钮
  modal.addEventListener("click", (e) => {
    if (e.target.dataset.close !== undefined) closeModal();
  });

  // Esc 关闭
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    // Ctrl/Cmd + Enter 快速保存
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && modal.classList.contains("open")) {
      e.preventDefault();
      saveBtn.click();
    }
  });

  // 自动保存草稿（input 事件，300ms 节流）
  let draftTimer = null;
  function scheduleDraftSave() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      const hasContent = fTitle.value.trim() || fContent.value.trim();
      if (!hasContent) { LocalStore.clearDraft(); autosaveTip.textContent = ""; return; }
      LocalStore.saveDraft({
        title: fTitle.value, tags: fTags.value, excerpt: fExcerpt.value, content: fContent.value
      });
      const t = new Date();
      autosaveTip.textContent = `自动存了 · ${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`;
    }, 400);
  }
  [fTitle, fTags, fExcerpt, fContent].forEach(el => el.addEventListener("input", scheduleDraftSave));

  // 预览切换
  previewBtn.addEventListener("click", () => {
    const shown = !previewPane.hidden;
    if (shown) {
      previewPane.hidden = true;
      previewBtn.classList.remove("active");
      previewBtn.textContent = "预览";
    } else {
      const content = fContent.value.trim();
      previewPane.innerHTML = content
        ? marked.parse(content)
        : `<div class="preview-empty">正文还没写，预览啥？</div>`;
      previewPane.hidden = false;
      previewBtn.classList.add("active");
      previewBtn.textContent = "收起预览";
      previewPane.querySelectorAll("pre code").forEach(b => { try { hljs.highlightElement(b); } catch (e) {} });
    }
  });

  // 清空草稿
  clearBtn.addEventListener("click", () => {
    if (!confirm("正在写的全删？")) return;
    fTitle.value = ""; fTags.value = ""; fExcerpt.value = ""; fContent.value = "";
    LocalStore.clearDraft();
    autosaveTip.textContent = "清空了";
    previewPane.hidden = true;
    previewBtn.classList.remove("active");
    previewBtn.textContent = "预览";
  });

  // 保存并发布
  saveBtn.addEventListener("click", () => {
    const title = fTitle.value.trim();
    const content = fContent.value.trim();
    if (!title) { toast("没标题怎么知道你在说啥"); fTitle.focus(); return; }
    if (!content) { toast("正文空的，没话就别发"); fContent.focus(); return; }

    const tagsRaw = fTags.value.trim();
    const tags = tagsRaw
      ? tagsRaw.split(/[,，、]+/).map(s => s.trim()).filter(Boolean)
      : ["随笔"];
    const excerpt = fExcerpt.value.trim() || autoExcerpt(content);

    const post = {
      slug: generateSlug(title),
      title, date: todayStr(), tags, excerpt, content
    };

    LocalStore.add(post);
    LocalStore.clearDraft();
    closeModal();
    toast("说完了，在这儿留着");

    // 跳到详情页
    location.hash = `#/post/${encodeURIComponent(post.slug)}`;
    if (location.hash === `#/post/${encodeURIComponent(post.slug)}`) route();
  });

  // ---------- 导出 Markdown ----------
  function exportMarkdown(post) {
    const frontmatter = [
      "---",
      `title: ${post.title}`,
      `date: ${post.date}`,
      `tags: [${(post.tags || []).join(", ")}]`,
      `excerpt: ${post.excerpt || ""}`,
      "---",
      "",
      post.content || ""
    ].join("\n");

    const blob = new Blob([frontmatter], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.date}-${post.slug}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("下载了");
  }

  // ---------- 启动 ----------
  window.addEventListener("hashchange", route);
  window.addEventListener("DOMContentLoaded", route);
  if (document.readyState !== "loading") route();
})();
