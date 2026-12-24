(() => {
  "use strict";

  const ROLE_LABELS = { admin: "管理员", teacher: "教师", student: "学生" };
  let currentUser = null;
  let courses = [];

  const $ = sel => document.querySelector(sel);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);

  function fmtSize(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
    return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  function fmtTime(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("zh-CN", { hour12: false });
  }

  async function api(url, opts = {}) {
    const resp = await fetch(url, { credentials: "same-origin", ...opts });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data.detail || `请求失败 (${resp.status})`);
    return data;
  }

  function setStatus(el, msg, isOk = false) {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("ok", Boolean(isOk));
  }

  function switchTab(name) {
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.setAttribute("aria-selected", String(btn.dataset.tab === name));
    });
    ["resources", "users", "wishes", "backups"].forEach(t => {
      const panel = $(`#tab-${t}`);
      if (panel) panel.hidden = t !== name;
    });
    if (name === "resources") loadResources();
    if (name === "users") loadUsers();
    if (name === "wishes") loadWishes();
    if (name === "backups") loadBackups();
  }

  async function initSession() {
    try {
      const data = await api("/api/auth/me");
      currentUser = data.user;
    } catch {
      currentUser = null;
    }
    renderView();
  }

  function renderView() {
    const loginView = $("#login-view");
    const deniedView = $("#denied-view");
    const consoleView = $("#console-view");
    const pill = $("#admin-user-pill");
    const logoutBtn = $("#admin-logout-btn");

    if (!currentUser) {
      loginView.hidden = false;
      deniedView.hidden = true;
      consoleView.hidden = true;
      pill.hidden = true;
      logoutBtn.hidden = true;
      return;
    }

    pill.hidden = false;
    logoutBtn.hidden = false;
    pill.textContent = `${currentUser.display_name}（${ROLE_LABELS[currentUser.role] || currentUser.role}）`;

    if (!["admin", "teacher"].includes(currentUser.role)) {
      loginView.hidden = true;
      deniedView.hidden = false;
      consoleView.hidden = true;
      return;
    }

    loginView.hidden = true;
    deniedView.hidden = true;
    consoleView.hidden = false;

    const isAdmin = currentUser.role === "admin";
    document.querySelectorAll("[data-admin-only]").forEach(el => {
      el.hidden = !isAdmin;
    });
    $("#stats-grid").hidden = !isAdmin;

    loadCourses().then(() => loadResources());
    if (isAdmin) loadStats();
  }

  async function loadCourses() {
    const data = await api("/api/courses");
    courses = data.courses || [];
    $("#upload-course").innerHTML = courses.map(c =>
      `<option value="${esc(c.slug)}">${esc(c.title)}</option>`
    ).join("");
    $("#filter-course").innerHTML = `<option value="">全部课程</option>` + courses.map(c =>
      `<option value="${esc(c.slug)}">${esc(c.title)}</option>`
    ).join("");
  }

  async function loadStats() {
    try {
      const s = await api("/api/admin/stats");
      $("#stats-grid").innerHTML = `
        <div class="stat-card"><span>累计访问量</span><strong>${Number(s.visits).toLocaleString("zh-CN")}</strong></div>
        <div class="stat-card"><span>新增上传资源</span><strong>${s.resources_count}</strong></div>
        <div class="stat-card"><span>系统账号数</span><strong>${s.users_count}</strong></div>
        <div class="stat-card"><span>数据库大小</span><strong>${fmtSize(s.db_size_bytes)}</strong><small>剩余磁盘 ${fmtSize(s.disk_free_bytes)}</small></div>
        <div class="stat-card"><span>自动备份</span><strong>${s.backups_count} 份</strong><small>${esc(s.auto_backup_schedule)}</small></div>
      `;
    } catch {}
  }

  async function loadResources() {
    const course = $("#filter-course").value;
    const qs = new URLSearchParams({ include_hidden: "1" });
    if (course) qs.set("course", course);
    const data = await api(`/api/resources?${qs}`);
    const list = data.resources || [];
    const tbody = $("#resources-tbody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#6d5f57;padding:24px">暂无已上传资源。</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(r => {
      const isPublished = r.status === "published";
      return `<tr>
        <td><a href="${esc(r.url)}" target="_blank" rel="noopener" style="color:#862a29;font-weight:600">${esc(r.title)}</a></td>
        <td>${esc(r.course_title)}</td>
        <td>${esc(r.type)}</td>
        <td>${fmtSize(r.file_size)}</td>
        <td><span class="badge ${isPublished ? "ok" : "muted"}">${isPublished ? "已发布" : "已隐藏"}</span></td>
        <td>${esc(r.uploaded_by_name || "-")}</td>
        <td>${fmtTime(r.created_at)}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn light sm" data-toggle-res="${r.id}" data-next-status="${isPublished ? "hidden" : "published"}">${isPublished ? "隐藏" : "发布"}</button>
            <button type="button" class="btn danger sm" data-del-res="${r.id}" data-res-title="${esc(r.title)}">删除</button>
          </div>
        </td>
      </tr>`;
    }).join("");
  }

  async function loadUsers() {
    const data = await api("/api/admin/users");
    const list = data.users || [];
    $("#users-tbody").innerHTML = list.map(u => {
      const isSelf = currentUser && u.id === currentUser.id;
      return `<tr>
        <td><strong>${esc(u.username)}</strong></td>
        <td>${esc(u.display_name)}</td>
        <td><span class="badge">${esc(ROLE_LABELS[u.role] || u.role)}</span></td>
        <td><span class="badge ${u.is_active ? "ok" : "muted"}">${u.is_active ? "正常" : "已停用"}</span></td>
        <td>${fmtTime(u.created_at)}</td>
        <td>
          <div class="row-actions">
            ${isSelf ? `<span class="note">当前账号</span>` : `
              <button type="button" class="btn light sm" data-toggle-user="${u.id}" data-next-active="${u.is_active ? "0" : "1"}">${u.is_active ? "停用" : "启用"}</button>
              <button type="button" class="btn danger sm" data-del-user="${u.id}" data-user-name="${esc(u.username)}">删除</button>
            `}
          </div>
        </td>
      </tr>`;
    }).join("");
  }

  async function loadWishes() {
    const data = await api("/api/admin/wishes");
    const list = data.wishes || [];
    const tbody = $("#wishes-tbody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#6d5f57;padding:24px">暂无祝福记录。</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(w => `<tr>
      <td>${esc(w.message)}</td>
      <td>${w.views}</td>
      <td>${fmtTime(w.created_at)}</td>
      <td><button type="button" class="btn danger sm" data-del-wish="${w.id}">删除</button></td>
    </tr>`).join("");
  }

  async function loadBackups() {
    const data = await api("/api/admin/backups");
    const list = data.backups || [];
    const tbody = $("#backups-tbody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#6d5f57;padding:24px">暂无备份文件。</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(b => `<tr>
      <td><code>${esc(b.filename)}</code></td>
      <td>${fmtSize(b.size)}</td>
      <td>${fmtTime(b.created_at)}</td>
      <td><a class="btn light sm" href="/api/admin/backups/${encodeURIComponent(b.filename)}">下载</a></td>
    </tr>`).join("");
  }

  // 登录表单
  $("#admin-login-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = $("#admin-login-status");
    setStatus(status, "正在登录…");
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.elements.username.value.trim(),
          password: form.elements.password.value
        })
      });
      currentUser = data.user;
      form.reset();
      setStatus(status, "");
      renderView();
    } catch (err) {
      setStatus(status, err.message);
    }
  });

  // 退出
  $("#admin-logout-btn").addEventListener("click", async () => {
    try { await api("/api/auth/logout", { method: "POST" }); } catch {}
    currentUser = null;
    renderView();
  });

  // Tab 切换
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  $("#filter-course").addEventListener("change", loadResources);

  // 上传文件（带进度条）
  $("#upload-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = $("#upload-file");
    if (!fileInput.files.length) return;
    const status = $("#upload-status");
    const submitBtn = $("#upload-submit-btn");
    const progressBox = $("#upload-progress-box");
    const progressBar = $("#upload-progress-bar");
    const progressText = $("#upload-progress-text");

    const fd = new FormData(form);
    submitBtn.disabled = true;
    progressBox.hidden = false;
    progressBar.style.width = "0%";
    progressText.textContent = "准备上传…";
    setStatus(status, "");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/resources");
    xhr.withCredentials = true;
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        progressBar.style.width = `${pct}%`;
        progressText.textContent = `已上传 ${pct}%（${fmtSize(e.loaded)} / ${fmtSize(e.total)}）`;
      }
    };
    xhr.onload = () => {
      submitBtn.disabled = false;
      let resp = {};
      try { resp = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) {
        setStatus(status, "上传成功，已发布到对应课程页面。", true);
        progressBar.style.width = "100%";
        form.reset();
        loadResources();
        if (currentUser?.role === "admin") loadStats();
      } else {
        setStatus(status, resp.detail || `上传失败 (${xhr.status})`);
      }
    };
    xhr.onerror = () => {
      submitBtn.disabled = false;
      setStatus(status, "网络中断，上传失败，请重试。");
    };
    xhr.send(fd);
  });

  // 新增账号
  $("#create-user-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = $("#create-user-status");
    setStatus(status, "正在创建…");
    try {
      await api("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.elements.username.value.trim(),
          display_name: form.elements.display_name.value.trim(),
          role: form.elements.role.value,
          password: form.elements.password.value
        })
      });
      setStatus(status, "账号已创建。", true);
      form.reset();
      loadUsers();
      loadStats();
    } catch (err) {
      setStatus(status, err.message);
    }
  });

  // 祝福刷新与手动备份
  $("#refresh-wishes-btn").addEventListener("click", loadWishes);
  $("#trigger-backup-btn").addEventListener("click", async () => {
    const btn = $("#trigger-backup-btn");
    const status = $("#backup-status");
    btn.disabled = true;
    setStatus(status, "正在生成数据库快照…");
    try {
      const data = await api("/api/admin/backups", { method: "POST" });
      setStatus(status, `备份成功：${data.backup.filename}`, true);
      loadBackups();
      loadStats();
    } catch (err) {
      setStatus(status, err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // 表格事件委托
  document.addEventListener("click", async event => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.toggleRes) {
      try {
        await api(`/api/resources/${btn.dataset.toggleRes}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: btn.dataset.nextStatus })
        });
        loadResources();
      } catch (err) { alert(err.message); }
    }
    if (btn.dataset.delRes) {
      if (!confirm(`确定删除资源《${btn.dataset.resTitle}》？该操作会同时删除服务器上的文件。`)) return;
      try {
        await api(`/api/resources/${btn.dataset.delRes}`, { method: "DELETE" });
        loadResources();
        if (currentUser?.role === "admin") loadStats();
      } catch (err) { alert(err.message); }
    }
    if (btn.dataset.toggleUser) {
      try {
        await api(`/api/admin/users/${btn.dataset.toggleUser}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_active: btn.dataset.nextActive === "1" })
        });
        loadUsers();
      } catch (err) { alert(err.message); }
    }
    if (btn.dataset.delUser) {
      if (!confirm(`确定删除账号 ${btn.dataset.userName}？`)) return;
      try {
        await api(`/api/admin/users/${btn.dataset.delUser}`, { method: "DELETE" });
        loadUsers();
        loadStats();
      } catch (err) { alert(err.message); }
    }
    if (btn.dataset.delWish) {
      if (!confirm("确定删除这条祝福？")) return;
      try {
        await api(`/api/admin/wishes/${btn.dataset.delWish}`, { method: "DELETE" });
        loadWishes();
        loadStats();
      } catch (err) { alert(err.message); }
    }
  });

  initSession();
})();
