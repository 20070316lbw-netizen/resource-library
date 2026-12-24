#!/usr/bin/env bash
# 安装维护页与维护模式切换脚本（在服务器上以 sudo 运行；默认仓库位于 /srv/resource-library）
# 用法: sudo bash /srv/resource-library/deploy/install-maintenance.sh
set -euo pipefail

REPO_DIR="${REPO_DIR:-/srv/resource-library}"
SRC="${REPO_DIR}/deploy/maintenance"

if [ "$(id -u)" -ne 0 ]; then
  echo "请使用 sudo 运行本脚本。" >&2
  exit 1
fi

install -d -m 755 /srv/maintenance /srv/maintenance/assets /etc/nginx/maintenance
install -m 644 "${SRC}/index.html" /srv/maintenance/index.html
install -m 644 "${SRC}/assets/maintenance.css" /srv/maintenance/assets/maintenance.css
install -m 644 "${SRC}/assets/maintenance-illustration.webp" /srv/maintenance/assets/maintenance-illustration.webp
install -m 644 "${SRC}/assets/maintenance-illustration.png" /srv/maintenance/assets/maintenance-illustration.png
install -m 755 "${SRC}/resource-library-maintenance" /usr/local/sbin/resource-library-maintenance
install -m 644 "${SRC}/nginx-maintenance.conf" /etc/nginx/maintenance/resource-library-maintenance.conf
install -m 644 "${REPO_DIR}/deploy/nginx.conf" /etc/nginx/maintenance/resource-library-normal.conf

echo "维护页已安装完成：/srv/maintenance"
echo "开启维护模式: sudo resource-library-maintenance on"
echo "关闭维护模式: sudo resource-library-maintenance off"
echo "查看当前状态: sudo resource-library-maintenance status"
