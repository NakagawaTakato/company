"""公開サイトを見た人の累計（管理画面のダッシュボードに表示します）。

公開サイトの閲覧は、Google アナリティクス（GA4）が記録しています。その記録から「計測を始めた日から今日までに、
一度でも見た人の数」（合計ユーザー数）を、Data API で読み取ります。

- アナリティクスの「リアルタイム」に出るのは直近の人だけですが、期間を指定すると累計を読み取れます。
- 新しく見た人が数に入るまで、数時間〜1日ほどかかります（Google 側の集計にかかる時間）。
- 読み取りには、アナリティクスのプロパティ ID と、Google Cloud のサービス アカウントの鍵が必要です
  （GA_PROPERTY_ID・GA_SERVICE_ACCOUNT_KEY。用意のしかたは docs/詳細設計書/08_設定と運用.md の13章）。
"""

from __future__ import annotations

import json
import os
import threading
import time

import requests
from google.auth.exceptions import GoogleAuthError, RefreshError
from google.auth.transport.requests import AuthorizedSession
from google.oauth2 import service_account

START_DATE = "2026-12-22"  # アナリティクスで計測を始めた日。この日からの累計を出します
CACHE_SECONDS = 10 * 60
SCOPE = "https://www.googleapis.com/auth/analytics.readonly"  # 読み取りだけの権限
# テストでは偽のサーバーに向けられるよう、接続先を環境変数で変えられるようにしています
API_BASE = os.environ.get("GOOGLE_ANALYTICS_URL", "https://analyticsdata.googleapis.com").rstrip("/")
TIMEOUT = 10


class AnalyticsError(Exception):
    pass


class SiteVisitors:
    """公開サイトを見た人の累計。Google に何度も問い合わせないように、読み取った人数を10分間は使い回します。"""

    def __init__(self, property_id: str, service_account_key: str) -> None:
        self._property_id = property_id
        self._service_account_key = service_account_key
        self._count = 0
        self._expires_at = 0.0
        self._lock = threading.Lock()

    def count(self) -> int:
        with self._lock:
            if time.monotonic() >= self._expires_at:
                self._count = self._read()
                self._expires_at = time.monotonic() + CACHE_SECONDS
            return self._count

    def _credentials(self) -> service_account.Credentials:
        if not self._property_id or not self._service_account_key:
            raise AnalyticsError(
                "アナリティクスの設定がまだです。GA_PROPERTY_ID と GA_SERVICE_ACCOUNT_KEY を設定してください。"
            )
        if not (self._property_id.isascii() and self._property_id.isdigit()):
            raise AnalyticsError(
                "GA_PROPERTY_ID には、数字だけのプロパティ ID を設定してください（G- で始まる測定 ID とは別のものです）。"
            )
        try:
            return service_account.Credentials.from_service_account_info(
                json.loads(self._service_account_key), scopes=[SCOPE]
            )
        except (ValueError, TypeError, AttributeError):
            # 元のエラーは鍵の中身を持っていることがあるので、引き継ぎません
            raise AnalyticsError(
                "GA_SERVICE_ACCOUNT_KEY を読み取れませんでした。ダウンロードした鍵（JSON ファイル）の中身を、すべて貼り付けてください。"
            ) from None

    def _read(self) -> int:
        with AuthorizedSession(self._credentials()) as session:
            try:
                response = session.post(
                    f"{API_BASE}/v1beta/properties/{self._property_id}:runReport",
                    json={
                        "dateRanges": [{"startDate": START_DATE, "endDate": "today"}],
                        "metrics": [{"name": "totalUsers"}],
                    },
                    timeout=TIMEOUT,
                )
            except RefreshError as error:
                raise AnalyticsError(
                    "Google にサインインできませんでした。鍵を作り直して、GA_SERVICE_ACCOUNT_KEY に設定してください。"
                    f"（{error.args[0] if error.args else ''}）"
                ) from error
            except (GoogleAuthError, requests.RequestException) as error:
                raise AnalyticsError("Google に接続できませんでした。少し待ってから、画面を開き直してください。") from error
        if response.status_code != 200:
            raise AnalyticsError(_explain(response))
        rows = response.json().get("rows")  # 見た人がまだいなければ、rows は付きません
        return int(rows[0]["metricValues"][0]["value"]) if rows else 0


def _explain(response: requests.Response) -> str:
    """Data API のエラーを、次に何をすればよいかが分かる文にします。"""
    if "SERVICE_DISABLED" in response.text:
        return (
            "Google Cloud で Google Analytics Data API が有効になっていません。"
            "有効にして数分待ってから、画面を開き直してください。"
        )
    if response.status_code == 403:
        return (
            "アナリティクスを見る権限がありません。サービス アカウントのメールアドレスを、アナリティクスに"
            "「閲覧者」で追加したかと、GA_PROPERTY_ID が正しいかを確かめてください。"
        )
    try:
        detail = response.json()["error"]["message"]
    except (ValueError, KeyError, TypeError):
        detail = response.text
    return f"アナリティクスの人数を読み取れませんでした。（{response.status_code} {detail[:200]}）"
