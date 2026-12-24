# 课程思政资源库（前后端分离版）

湖南信息学院管理学院 · 课程思政资源库服务器部署仓库。

- **仓库只包含代码与轻量静态资源（约 27 MB）**，不包含 9.6 GB 存量音视频和历史 `.zip` 包。
- **已完全移除 DeepSeek / AI 问答功能**（课程教学案例文本中的相关内容保留不动）。
- **免命令行日常运维**：账号创建、资源上传、祝福墙管理、SQLite 在线自动备份与下载全部在 **Web 管理后台（`/admin.html`）** 完成。
- **无开放注册、暂不提供修改密码功能**，由管理员统一创建和停用账号。

## 目录结构

```text
resource-library/
├── frontend/          # 前端静态页面（index.html、admin.html、course-assets/）
├── backend/           # FastAPI 后端 API（SQLite WAL + JWT + 自动备份 + Edge-TTS）
├── deploy/            # nginx.conf、docker-compose.yml、.env.example
└── scripts/           # sync_media.sh（rsync 断点续传 9.6GB 大媒体）
```

## 服务器目录规划（推荐）

```text
/srv/resource-library/    # 本 Git 仓库（代码升级只需 git pull）
/data/resource-library/   # 持久化数据（永不进 Git）
├── media/                # 一次性同步的存量视频、audio-cache、pdf-pages、figures、originals
├── uploads/              # 教师/管理员后台上传的新资源
├── db/                   # SQLite 数据库与自动生成的 .jwt_secret
└── backups/              # 每天自动生成的 .sqlite3.gz 压缩快照（保留 30 份）
```

## 首次部署步骤

### 1. 拉取代码并准备环境变量
```bash
git clone git@github.com:20070316lbw-netizen/resource-library.git /srv/resource-library
sudo mkdir -p /data/resource-library/{media,uploads,db,backups}
cp /srv/resource-library/deploy/.env.example /srv/resource-library/deploy/.env
# 编辑 deploy/.env，务必修改 INIT_ADMIN_PASSWORD
```

### 2. 启动后端服务

**方式 A：不装 Docker，直接用 `venv + systemd`（推荐，更轻量）**
```bash
# Ubuntu / Debian 如缺 venv 可先装：sudo apt install -y python3-venv
python3 -m venv /srv/resource-library/backend/.venv
/srv/resource-library/backend/.venv/bin/pip install -r /srv/resource-library/backend/requirements.txt

sudo cp /srv/resource-library/deploy/resource-library-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now resource-library-api
sudo systemctl status resource-library-api
```

**方式 B：使用 Docker Compose（如果已装 Docker）**
```bash
cd /srv/resource-library/deploy
docker compose up -d --build
```
后端仅监听 `127.0.0.1:8000`，由 Nginx 统一对外反代。

### 3. 配置现有 Nginx（“软缝合”大媒体）
将 [deploy/nginx.conf](deploy/nginx.conf) 放入 `/etc/nginx/conf.d/resource-library.conf`（按需修改 `server_name` 或合入现有 HTTPS 配置），然后执行：
```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 4. 一次性同步存量 9.6 GB 媒体（在本地 Mac 运行）
```bash
chmod +x scripts/sync_media.sh
./scripts/sync_media.sh root@你的服务器IP
```

## 日常使用与更新

- **打开后台**：访问 `http(s)://你的域名或IP/admin.html`，用学院分配的管理员账号登录（首次部署管理员由 `.env` 的 `INIT_ADMIN_*` 初始化）。
- **创建账号**：后台 → 账号管理 → 新增账号（支持 `teacher`、`student`、`admin`）。
- **上传资源**：后台 → 资源上传与管理，选择课程和文件即可（支持进度条，自动发布到对应课程页底部「新增上传资源」区域）。
- **数据备份**：系统每天自动使用 SQLite 在线备份接口生成 `.sqlite3.gz` 快照；也可在后台 → 数据备份与状态 手动「立即创建备份」并下载到本机。
- **升级代码**：
  ```bash
  cd /srv/resource-library && git pull
  # systemd 方式：
  /srv/resource-library/backend/.venv/bin/pip install -r backend/requirements.txt
  sudo systemctl restart resource-library-api
  # Docker 方式：cd deploy && docker compose up -d --build
  ```
  因为媒体、上传文件和数据库都在 `/data/resource-library/`，升级代码不会影响任何数据。

## 首页学习登录

- 首页 hero 下方内置「学习登录 · 账号中心」登录区，学生、教师与管理员统一使用 `/api/auth/login` 登录；页头「登录」按钮弹窗与首页登录卡状态实时同步。
- 登录后：管理员/教师显示「进入管理后台」，学生显示「继续学习」；支持退出登录，页面刷新后保持登录状态。
- 不开放自助注册，学生/教师账号由管理员在后台「账号管理」创建；管理员账号由学院统一分配。
- 后端已提供学习记录接口 `GET/PUT /api/me/progress`（按用户 + 命名空间保存 JSON）；当前前端学习进度仍保存在浏览器本地（localStorage），后续接入该接口即可按账号记录学习情况。
- 相关文件：`frontend/index.html`（登录区结构）、`frontend/course-assets/auth-ui.js`（登录/登出与状态同步）、`frontend/course-assets/auth-ui.css`（登录区样式）。

## 维护模式（服务器维护页）

维护页位于 `/srv/maintenance`，可通过一条命令切换整站显示“服务器维护中”，期间仍可继续操作后端数据与媒体文件：

```bash
# 首次安装（仓库更新后也可重新执行）
sudo bash /srv/resource-library/deploy/install-maintenance.sh

# 开启维护模式（网站显示维护页）
sudo resource-library-maintenance on

# 维护完成，恢复正式站点
sudo resource-library-maintenance off

# 查看当前状态
sudo resource-library-maintenance status

# 仓库 deploy/nginx.conf 更新后，刷新正式配置并应用
sudo resource-library-maintenance refresh-normal && sudo resource-library-maintenance off
```

- 维护页带 30 秒自动刷新，恢复后会自行跳回正式站点；手机端与桌面端均已适配。
- 维护模式通过替换 `/etc/nginx/conf.d/resource-library.conf` 实现，原正式配置保存在 `/etc/nginx/maintenance/resource-library-normal.conf`，可随时 `off` 恢复。
- 维护期间后端 `resource-library-api` 保持运行，数据、上传和媒体不受影响。
- 旧版静态页链接 `/hongxin-resource-library.html` 已在 `deploy/nginx.conf` 中 302 重定向到新首页，旧文档内的“返回资源库”链接可正常使用。
