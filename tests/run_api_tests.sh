#!/usr/bin/env bash
# ------------------------------------------------------------------
# FastAPI のバックエンドを「テスト用の一時データベース」で起動し、
# API テスト（tests/api_test.py）を流して動作を確認します。
# 本番用のデータベース（data/app.db）には書き込みません。
#
#   tests/run_api_tests.sh
# ------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=../scripts/common.sh
source "$ROOT/scripts/common.sh"

TMP_DIR="$(mktemp -d)"
SERVER_PID=""
PORT=18000
URL="http://127.0.0.1:$PORT"

stop_server() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
    SERVER_PID=""
  fi
}
cleanup() {
  stop_server
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

export BLUETAB_ROOT="$ROOT"
export DATABASE_PATH="$TMP_DIR/test.db"
export BLUETAB_CONTACT_LIMIT=1000   # テストでは問い合わせを何度も送るため、回数制限を緩めます
export BLUETAB_LOGIN_DAILY_LIMIT=0   # テストでは何度もログインするため、1日のログイン回数の制限をなくします（0 = 制限なし）
export ADMIN_EMAIL="admin@example.com"
# Outlook 送信は、テスト用の偽の Microsoft サーバー（api_test.py が起動）に向けます（本物にはつなぎません）
FAKE_MICROSOFT_PORT=18999
export MICROSOFT_CLIENT_ID="test-client"
export MICROSOFT_TENANT="consumers"
export MICROSOFT_LOGIN_URL="http://127.0.0.1:$FAKE_MICROSOFT_PORT"
export MICROSOFT_GRAPH_URL="http://127.0.0.1:$FAKE_MICROSOFT_PORT"
export MAIL_FROM_ADDRESS="owner@example.com"
export MAIL_FROM_NAME="AI Nova テスト"
# アナリティクスの読み取りも、テスト用の偽の Google サーバー（api_test.py が起動）に向けます（本物にはつなぎません）
FAKE_GOOGLE_PORT=18997
export GA_PROPERTY_ID="123456789"
export GOOGLE_ANALYTICS_URL="http://127.0.0.1:$FAKE_GOOGLE_PORT"
FIRST_PASSWORD="test-password-123"
CHANGED_PASSWORD="changed-password-456"
RESET_PASSWORD="reset-password-789"

start_server() {
  export ADMIN_PASSWORD="$1"
  shift
  (cd "$ROOT/backend" && exec "$BT_VENV_PYTHON" -m uvicorn app.main:app --host 127.0.0.1 --port "$PORT" "$@") \
    >>"$TMP_DIR/server.log" 2>&1 &
  SERVER_PID=$!
  local i
  for i in $(seq 1 120); do
    curl -fsS "$URL/api/health" >/dev/null 2>&1 && return 0
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      cat "$TMP_DIR/server.log" >&2
      bt_die "サーバーの起動に失敗しました。"
    fi
    sleep 1
  done
  cat "$TMP_DIR/server.log" >&2
  bt_die "サーバーが時間内に起動しませんでした。"
}

# 偽の Google サーバーで使う、テスト用のサービス アカウントの鍵を作ります（毎回新しく作り、保存しません）
make_google_key() {
  "$BT_VENV_PYTHON" - "$GOOGLE_ANALYTICS_URL" <<'PYTHON'
import json, sys
from cryptography.hazmat.primitives import serialization as s
from cryptography.hazmat.primitives.asymmetric import rsa
key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
pem = key.private_bytes(s.Encoding.PEM, s.PrivateFormat.PKCS8, s.NoEncryption()).decode()
print(json.dumps({"client_email": "test@example.iam.gserviceaccount.com", "private_key": pem, "token_uri": sys.argv[1] + "/token"}))
PYTHON
}

api_test() {
  "$BT_VENV_PYTHON" "$ROOT/tests/api_test.py" --base-url "$URL" --email "$ADMIN_EMAIL" "$@"
}

bt_log "=== FastAPI のバックエンドをテストします ==="
bt_ensure_python_venv
GA_SERVICE_ACCOUNT_KEY="$(make_google_key)"
export GA_SERVICE_ACCOUNT_KEY
FAILED=0

start_server "$FIRST_PASSWORD"
api_test --password "$FIRST_PASSWORD" --new-password "$CHANGED_PASSWORD" --fake-microsoft-port "$FAKE_MICROSOFT_PORT" \
  --fake-google-port "$FAKE_GOOGLE_PORT" || FAILED=1
stop_server

bt_log "=== 再起動しても、管理画面で変えたパスワードが残るか ==="
start_server "$FIRST_PASSWORD"
api_test --check-login --password "$CHANGED_PASSWORD" || FAILED=1
if api_test --check-login --password "$FIRST_PASSWORD" >/dev/null; then
  echo "  NG   .env を変えていないのに、パスワードが元に戻った"
  FAILED=1
else
  echo "  OK   .env を変えていなければ、古いパスワードには戻らない"
fi
stop_server

bt_log "=== .env のパスワードを書き換えて再起動すると、リセットされるか ==="
start_server "$RESET_PASSWORD"
api_test --check-login --password "$RESET_PASSWORD" || FAILED=1
stop_server

bt_log "=== ログインの試行回数の制限（新しいデータベースで、本番と同じく X-Forwarded-For の IP を使う） ==="
export DATABASE_PATH="$TMP_DIR/login-limit.db"
export BLUETAB_LOGIN_DAILY_LIMIT=10   # 本番と同じ上限で確かめます
start_server "$FIRST_PASSWORD" --proxy-headers --forwarded-allow-ips='*'
api_test --password "$FIRST_PASSWORD" --login-limit-db "$DATABASE_PATH" || FAILED=1
stop_server

if [ "$FAILED" = 0 ]; then
  bt_log "すべてのテストに成功しました。"
else
  bt_die "失敗したテストがあります（上のログを確認してください）。"
fi
