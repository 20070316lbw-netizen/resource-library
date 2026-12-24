#!/usr/bin/env bash
set -euo pipefail

# 用法：./scripts/sync_media.sh user@服务器IP [/data/resource-library/media]
if [ $# -lt 1 ]; then
  echo "用法: $0 user@服务器IP [远程媒体目录]"
  exit 1
fi

REMOTE="$1"
REMOTE_DIR="${2:-/data/resource-library/media}"
LOCAL_ASSETS="/Users/liu/资源库/course-assets"

echo "同步存量重媒体到 ${REMOTE}:${REMOTE_DIR} ..."
ssh "${REMOTE}" "mkdir -p '${REMOTE_DIR}/documents'"

for dir in videos audio-cache originals; do
  if [ -d "${LOCAL_ASSETS}/${dir}" ]; then
    echo ">>> 同步 ${dir}/ ..."
    rsync -avz --partial --progress "${LOCAL_ASSETS}/${dir}/" "${REMOTE}:${REMOTE_DIR}/${dir}/"
  fi
done

for dir in pdf-pages figures tendering; do
  if [ -d "${LOCAL_ASSETS}/documents/${dir}" ]; then
    echo ">>> 同步 documents/${dir}/ ..."
    rsync -avz --partial --progress "${LOCAL_ASSETS}/documents/${dir}/" "${REMOTE}:${REMOTE_DIR}/documents/${dir}/"
  fi
done

echo "全部大媒体同步完成。"
