#!/bin/bash
# ============================================================
#  gdrive-sync.sh
#  ローカルのGoogle DriveフォルダからPDFを取得 → サニタイズ → pdfs/ に配置
# ============================================================

cd "$(dirname "$0")"
SITE_DIR="$(pwd)"
GDRIVE_LOCAL="/Users/takato/Library/CloudStorage/GoogleDrive-g.lambdag.8pigt@gmail.com/マイドライブ/GoodNotes/公開フォルダ"

# 情報だけは「公開フォルダ」ではなく「サイト公開用/情報」から公開する（公開フォルダ/情報 は個人用でサイトに出さない）
JOHO="情報"
JOHO_LOCAL="$(dirname "$GDRIVE_LOCAL")/サイト公開用/$JOHO"
JOHO_OK=1

# GitHub Actions上ではMacのフォルダが無いので、rcloneでDriveから取得したフォルダを使う
if [ "$GITHUB_ACTIONS" = "true" ]; then
  GDRIVE_LOCAL="$HOME/gdrive-src"
  mkdir -p "$GDRIVE_LOCAL"
  rclone sync "gdrive:GoodNotes/公開フォルダ" "$GDRIVE_LOCAL" \
    --include "*.pdf" --include "*.PDF" --create-empty-src-dirs
  JOHO_LOCAL="$HOME/gdrive-joho/$JOHO"
  mkdir -p "$JOHO_LOCAL"
  rclone sync "gdrive:GoodNotes/サイト公開用/$JOHO" "$JOHO_LOCAL" \
    --include "*.pdf" --include "*.PDF" --create-empty-src-dirs || JOHO_OK=0
fi
[ -d "$JOHO_LOCAL" ] || JOHO_OK=0

# 科目（または 科目/カテゴリ）の取り込み元フォルダを返す
src_path() {
  case "$1" in
    "$JOHO")   echo "$JOHO_LOCAL" ;;
    "$JOHO"/*) echo "$JOHO_LOCAL/${1#*/}" ;;
    *)         echo "$GDRIVE_LOCAL/$1" ;;
  esac
}
DEST_DIR="$SITE_DIR/pdfs"
TRACK_FILE="$SITE_DIR/gdrive-folders.txt"
LOG_FILE="$SITE_DIR/gdrive-sync.log"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

get_file_mtime() {
  if stat --version 2>/dev/null | grep -q 'GNU'; then
    stat -c%Y "$1" 2>/dev/null
  else
    stat -f%m "$1" 2>/dev/null
  fi
}

log "=== ローカル同期開始 ==="

if [ ! -d "$GDRIVE_LOCAL" ]; then
  log "エラー: 監視対象のフォルダが見つかりません: $GDRIVE_LOCAL"
  exit 1
fi

# Step 1: フォルダ構成の記録
> "$TRACK_FILE"
find "$GDRIVE_LOCAL" -mindepth 2 -maxdepth 2 -type d | while read sub_dir; do
  subject=$(basename "$(dirname "$sub_dir")")
  subname=$(basename "$sub_dir")
  [ "$subject" = "$JOHO" ] && continue
  echo "$subject/$subname" >> "$TRACK_FILE"
done
if [ "$JOHO_OK" = 1 ]; then
  mkdir -p "$DEST_DIR/$JOHO"
  find "$JOHO_LOCAL" -mindepth 1 -maxdepth 1 -type d | while read sub_dir; do
    echo "$JOHO/$(basename "$sub_dir")" >> "$TRACK_FILE"
  done
else
  log "注意: サイト公開用/$JOHO を読めないため、$JOHO は前回のままにします"
  grep "^$JOHO/" "$TRACK_FILE.prev" 2>/dev/null >> "$TRACK_FILE"
fi

# Step 2: PDFのサニタイズ＆ミラーリング
log "PDFサニタイズ & コピー..."
while read rel_folder; do
  [ "$JOHO_OK" != 1 ] && [ "${rel_folder%%/*}" = "$JOHO" ] && continue
  src_sub="$(src_path "$rel_folder")"
  dst_sub="$DEST_DIR/$rel_folder"
  mkdir -p "$dst_sub"

  # 新規・更新ファイルを処理
  find "$src_sub" -maxdepth 1 \( -name "*.pdf" -o -name "*.PDF" \) | while read src_pdf; do
    raw_filename=$(basename "$src_pdf")
    # サニタイズ: .pdf.pdf を .pdf にし、絵文字や一部の特殊記号を削除
    clean_name=$(echo "$raw_filename" | sed 's/\.pdf\.pdf$/.pdf/i' | perl -CS -MUnicode::Normalize -pe 's/[\x{10000}-\x{10FFFF}\x{25FB}\x{FE0F}]//g; $_=NFC($_)')
    
    dst_pdf="$dst_sub/$clean_name"
    if [ -f "$dst_pdf" ]; then
      src_mod=$(get_file_mtime "$src_pdf")
      dst_mod=$(get_file_mtime "$dst_pdf")
      if [ "$src_mod" -eq "$dst_mod" ]; then
        continue
      fi
    fi
    log "処理中: $rel_folder/$clean_name (from $raw_filename)"
    cp -p "$src_pdf" "$dst_pdf"
  done

  # Google Driveから削除されたファイルをローカルからも削除
  find "$dst_sub" -maxdepth 1 \( -name "*.pdf" -o -name "*.PDF" \) | while read dst_pdf; do
    dst_filename=$(basename "$dst_pdf")
    > .found_check
    find "$src_sub" -maxdepth 1 \( -name "*.pdf" -o -name "*.PDF" \) | while read src_pdf; do
      raw_src=$(basename "$src_pdf")
      clean_src=$(echo "$raw_src" | sed 's/\.pdf\.pdf$/.pdf/i' | perl -CS -MUnicode::Normalize -pe 's/[\x{10000}-\x{10FFFF}\x{25FB}\x{FE0F}]//g; $_=NFC($_)')
      if [ "$clean_src" = "$dst_filename" ]; then
        echo "1" > .found_check
        break
      fi
    done
    if [ ! -s .found_check ]; then
      log "削除: $rel_folder/$dst_filename"
      rm "$dst_pdf"
    fi
    rm -f .found_check
  done
done < "$TRACK_FILE"

# Step 2b: 科目フォルダの直下に置いたPDFは「プリント」カテゴリとして公開する
ROOT_CAT="プリント"
for subj_dir in "$GDRIVE_LOCAL"/*/ "$JOHO_LOCAL/"; do
  [ -d "$subj_dir" ] || continue
  subject=$(basename "$subj_dir")
  if [ "$subject" = "$JOHO" ]; then
    [ "$subj_dir" = "$JOHO_LOCAL/" ] && [ "$JOHO_OK" = 1 ] || continue
  fi
  dst_sub="$DEST_DIR/$subject/$ROOT_CAT"
  if [ -d "$subj_dir$ROOT_CAT" ]; then
    log "注意: $subject に「$ROOT_CAT」フォルダがあるため、直下のPDFは公開しません"
    continue
  fi
  keep_list=$(mktemp)
  find "$subj_dir" -mindepth 1 -maxdepth 1 -type f \( -name "*.pdf" -o -name "*.PDF" \) | while read src_pdf; do
    raw_filename=$(basename "$src_pdf")
    clean_name=$(echo "$raw_filename" | sed 's/\.pdf\.pdf$/.pdf/i' | perl -CS -MUnicode::Normalize -pe 's/[\x{10000}-\x{10FFFF}\x{25FB}\x{FE0F}]//g; $_=NFC($_)')
    echo "$clean_name" >> "$keep_list"
    mkdir -p "$dst_sub"
    dst_pdf="$dst_sub/$clean_name"
    if [ -f "$dst_pdf" ] && [ "$(get_file_mtime "$src_pdf")" -eq "$(get_file_mtime "$dst_pdf")" ]; then
      continue
    fi
    log "処理中: $subject/$ROOT_CAT/$clean_name (from $raw_filename)"
    cp -p "$src_pdf" "$dst_pdf"
  done
  # Driveの直下から消えたPDFはサイトからも消す
  if [ -d "$dst_sub" ]; then
    find "$dst_sub" -maxdepth 1 -type f \( -name "*.pdf" -o -name "*.PDF" \) | while read dst_pdf; do
      if ! grep -qxF "$(basename "$dst_pdf")" "$keep_list"; then
        log "削除: $subject/$ROOT_CAT/$(basename "$dst_pdf")"
        rm "$dst_pdf"
      fi
    done
    rmdir "$dst_sub" 2>/dev/null
  fi
  rm -f "$keep_list"
done

# Step 3: 以前存在したが今はないフォルダを削除
if [ -f "$TRACK_FILE.prev" ]; then
  while read old_folder; do
    if ! grep -qxF "$old_folder" "$TRACK_FILE"; then
      if [ -d "$DEST_DIR/$old_folder" ]; then
        log "フォルダ削除: $old_folder"
        rm -rf "$DEST_DIR/$old_folder"
      fi
    fi
  done < "$TRACK_FILE.prev"
fi
cp "$TRACK_FILE" "$TRACK_FILE.prev"

log "=== ローカル同期完了 ==="
