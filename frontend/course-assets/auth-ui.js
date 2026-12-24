(() => {
  "use strict";

  const ROLE_LABELS = {
    admin: "管理员",
    teacher: "教师",
    student: "学生"
  };

  let currentUser = null;
  const authBtn = document.getElementById("nav-auth-btn");
  const adminLink = document.getElementById("nav-admin-link");
  const isHttp = location.protocol === "http:" || location.protocol === "https:";

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function updateHeader() {
    if (!authBtn) return;
    if (currentUser) {
      authBtn.textContent = currentUser.display_name || currentUser.username;
      authBtn.classList.add("is-logged-in");
      authBtn.setAttribute("aria-label", `当前已登录：${currentUser.display_name}，点击查看账号`);
      if (adminLink) {
        adminLink.hidden = !["admin", "teacher"].includes(currentUser.role);
      }
    } else {
      authBtn.textContent = "登录";
      authBtn.classList.remove("is-logged-in");
      authBtn.setAttribute("aria-label", "登录资源库账号");
      if (adminLink) adminLink.hidden = true;
    }
  }

  async function refreshSession() {
    if (!isHttp) return null;
    try {
      const resp = await fetch("/api/auth/me", { credentials: "same-origin" });
      if (!resp.ok) {
        currentUser = null;
      } else {
        const data = await resp.json();
        currentUser = data.user || null;
      }
    } catch {
      currentUser = null;
    }
    updateHeader();
    window.dispatchEvent(new CustomEvent("rl-auth-changed", { detail: currentUser }));
    return currentUser;
  }

  function openLoginModal() {
    if (typeof showDialog !== "function") return;
    showDialog("账号登录", `
      <form id="rl-login-form" class="auth-dialog-form">
        <p class="auth-note">本系统不开放自助注册，账号由学院管理员统一分配。</p>
        <label>账号
          <input type="text" name="username" autocomplete="username" required maxlength="64" placeholder="请输入分配的账号">
        </label>
        <label>密码
          <input type="password" name="password" autocomplete="current-password" required maxlength="128" placeholder="请输入密码">
        </label>
        <p id="rl-login-status" class="auth-status" role="status" aria-live="polite"></p>
        <div class="actions">
          <button type="submit" class="btn solid" id="rl-login-submit">登录</button>
        </div>
      </form>
    `);
    const form = document.getElementById("rl-login-form");
    const status = document.getElementById("rl-login-status");
    const submit = document.getElementById("rl-login-submit");
    if (!form) return;
    form.elements.username.focus();
    form.addEventListener("submit", async event => {
      event.preventDefault();
      submit.disabled = true;
      status.textContent = "正在验证…";
      try {
        const resp = await fetch("/api/auth/login", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: form.elements.username.value.trim(),
            password: form.elements.password.value
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          status.textContent = data.detail || "登录失败，请检查账号和密码。";
          return;
        }
        currentUser = data.user || null;
        updateHeader();
        window.dispatchEvent(new CustomEvent("rl-auth-changed", { detail: currentUser }));
        if (typeof modal !== "undefined" && modal.open) modal.close();
      } catch {
        status.textContent = "无法连接服务器，请稍后重试。";
      } finally {
        submit.disabled = false;
      }
    });
  }

  function openAccountModal() {
    if (!currentUser || typeof showDialog !== "function") return;
    const canManage = ["admin", "teacher"].includes(currentUser.role);
    showDialog("当前账号", `
      <div class="auth-profile-card">
        <div>
          <strong>${esc(currentUser.display_name)}</strong>
          <span class="auth-role-badge">${esc(ROLE_LABELS[currentUser.role] || currentUser.role)}</span>
        </div>
        <p class="auth-note">账号：${esc(currentUser.username)}</p>
        <div class="actions">
          ${canManage ? '<a class="btn solid" href="admin.html">进入管理后台</a>' : ""}
          <button type="button" class="btn light" id="rl-logout-btn">退出登录</button>
        </div>
      </div>
    `);
    const logoutBtn = document.getElementById("rl-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        logoutBtn.disabled = true;
        try {
          await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        } catch {}
        currentUser = null;
        updateHeader();
        window.dispatchEvent(new CustomEvent("rl-auth-changed", { detail: null }));
        if (typeof modal !== "undefined" && modal.open) modal.close();
      });
    }
  }

  if (authBtn) {
    authBtn.addEventListener("click", () => {
      if (currentUser) openAccountModal();
      else openLoginModal();
    });
  }

  function formatSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  window.loadUploadedCourseResources = async function loadUploadedCourseResources(course, pageEl) {
    if (!isHttp || !course?.material?.slug || !pageEl) return;
    try {
      const resp = await fetch(`/api/resources?course=${encodeURIComponent(course.material.slug)}`);
      if (!resp.ok) return;
      const data = await resp.json();
      const list = Array.isArray(data.resources) ? data.resources : [];
      if (!list.length) return;
      const catalogHost = pageEl.querySelector("#course-entries")?.parentElement;
      if (!catalogHost) return;
      let block = catalogHost.querySelector(".uploaded-resources-block");
      if (!block) {
        block = document.createElement("section");
        block.className = "uploaded-resources-block";
        block.setAttribute("aria-label", "新增上传资源");
        catalogHost.appendChild(block);
      }
      const icons = { video: "▶", audio: "♪", image: "图", document: "文" };
      block.innerHTML = `
        <h3>新增上传资源（${list.length}）</h3>
        <div class="uploaded-resources-list">
          ${list.map(item => `
            <a class="catalog-entry" href="${esc(item.url)}" target="_blank" rel="noopener">
              <span class="entry-icon ${esc(item.kind)}" aria-hidden="true">${icons[item.kind] || "文"}</span>
              <span class="entry-copy">
                <small>${esc(item.type)}${item.file_size ? ` · ${formatSize(item.file_size)}` : ""}${item.uploaded_by_name ? ` · ${esc(item.uploaded_by_name)}` : ""}</small>
                <strong>${esc(item.title)}</strong>
                ${item.description ? `<span>${esc(item.description)}</span>` : ""}
              </span>
              <span class="entry-action">打开 <span aria-hidden="true">↗</span></span>
            </a>
          `).join("")}
        </div>
      `;
    } catch {}
  };

  window.rlAuth = {
    getUser: () => currentUser,
    refreshSession,
    openLoginModal
  };

  refreshSession();
})();
