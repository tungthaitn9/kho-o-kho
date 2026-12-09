#!/usr/bin/env bash
# Đưa khoá cần cho workflow "Tạo lại video" lên GitHub (Settings → Secrets → Actions).
# Đọc giá trị từ web/.env.local, không in ra màn hình. Chạy từ thư mục gốc repo:
#   bash scripts/setup-video-secrets.sh
set -euo pipefail
cd "$(dirname "$0")/.."
GH="$(command -v gh || echo "$HOME/.local/bin/gh")"
ENV_FILE="web/.env.local"
[ -f "$ENV_FILE" ] || { echo "Không thấy $ENV_FILE"; exit 1; }

val() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'; }
put() {
  local name="$1" value="$2"
  if [ -z "$value" ]; then echo "✗ $name: trống trong $ENV_FILE — bỏ qua"; return; fi
  printf '%s' "$value" | "$GH" secret set "$name" --body - >/dev/null && echo "✓ $name"
}

put SUPABASE_URL              "$(val NEXT_PUBLIC_SUPABASE_URL)"
put SUPABASE_ANON_KEY         "$(val NEXT_PUBLIC_SUPABASE_ANON_KEY)"
put SUPABASE_SERVICE_ROLE_KEY "$(val SUPABASE_SERVICE_ROLE_KEY)"
put REVALIDATE_SECRET         "$(val REVALIDATE_SECRET)"
put SITE_URL                  "${SITE_URL:-https://kho-o-kho.vercel.app}"
echo "Xong. Kiểm tra: $GH secret list"
