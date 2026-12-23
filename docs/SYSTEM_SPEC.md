# 株式会社よろず支援ラボ 社内業務ポータル｜システム技術仕様書（保守・AI引継ぎ用）

> このドキュメントは、開発担当者が交代した場合でも **AI（Google Antigravity 等）にそのまま読み込ませて継続保守・機能追加・本番移行を行えるようにするための技術仕様書** です。

---

## 1. システム概要

- **アプリ名**：株式会社よろず支援ラボ｜社内業務ポータル（DXセミナー用デモ）
- **目的**：中小企業の主要バックオフィス業務（経費・見積請求・タスク工数・顧客対応・在庫発注）を1つの画面に統合したプロトタイプ。
- **現在の動作形態**：フロントエンド完結（外部DB・API通信なし）。すべてのデータはブラウザの `localStorage` に自動保存され、リロード後も保持されます。
- **管理者表示名**：`大塚和宏`（`src/components/Layout.tsx` / `src/components/views/DashboardView.tsx`）
- **公開URL**
  - 本番（Cloudflare Workers）：`https://yorozu-labo.kotsuka-folio.workers.dev/`
  - 短縮URL：`https://x.gd/RLy8B`
  - プロンプト配布ページ：`https://yorozu-labo.kotsuka-folio.workers.dev/prompt-page/`
  - ミラー（GitHub Pages）：`https://csdkotsuka.github.io/yorozu_labo/`
- **GitHub リポジトリ**：`https://github.com/csdkotsuka/yorozu_labo`

---

## 2. 技術スタック

| 項目 | 採用技術 | 備考 |
| --- | --- | --- |
| UI フレームワーク | React 19 + TypeScript | `src/App.tsx` で全画面・状態を一元管理 |
| ビルドツール | Vite 8 (`base: './'`) | 相対パス出力で GitHub Pages / Workers 両対応 |
| スタイリング | Tailwind CSS v4 | `@tailwindcss/vite` プラグイン経由 |
| アイコン | `lucide-react` | 統一感のある線画アイコン |
| グラフ描画 | Recharts | 円グラフ・棒グラフをリアルタイム更新 |
| 永続化（デモ版） | `window.localStorage` | 本番移行時は Supabase 等へ差し替え |
| 静的ページ同梱 | Vite `closeBundle` プラグイン | `prompt-page/index.html` → `dist/prompt-page/index.html` |

---

## 3. ディレクトリ・主要ファイル構成

```text
.
├── index.html                        # デモアプリのエントリ HTML
├── vite.config.ts                    # base: './' および prompt-page 自動コピー処理
├── package.json                      # 依存関係・npm scripts (dev / build / preview)
├── docs/
│   └── SYSTEM_SPEC.md                # 本仕様書（AI引継ぎ用の正本）
├── prompt-page/
│   └── index.html                    # ハンズオン用プロンプト配布ページ（単一HTML）
├── public/
│   ├── logo.png                      # 会社ロゴ画像
│   ├── yorozu-labo-qr.png            # 短縮URL用 QRコード画像（PNG）
│   └── yorozu-labo-qr.svg            # 短縮URL用 QRコード画像（SVG）
├── seminar-assets/                   # スライド・配布資料用 QRコード原本
├── .github/workflows/deploy.yml      # GitHub Pages 自動デプロイ設定
└── src/
    ├── main.tsx                      # React マウント
    ├── App.tsx                       # 全体状態管理・localStorage 同期・全ハンドラ
    ├── types.ts                      # 全エンティティの TypeScript 型定義
    ├── data/
    │   └── initialData.ts            # 初期サンプルデータ（INITIAL_PORTAL_STATE）
    ├── utils/
    │   └── format.ts                 # 通貨・日付・時間フォーマット関数
    └── components/
        ├── Layout.tsx                # サイドバー・ヘッダー・相互リンク・技術ガイドスイッチ
        ├── TechBadge.tsx             # 機能別の裏側技術解説バッジ／コールアウト
        └── views/
            ├── DashboardView.tsx     # 0. 全社ダッシュボード
            ├── ExpensesView.tsx      # 1. 経費精算・領収書管理
            ├── InvoicesView.tsx      # 2. 見積・請求・入金管理
            ├── TasksView.tsx         # 3. 社内タスク・簡易日報＆工数
            ├── CrmView.tsx           # 4. 問い合わせ・顧客対応履歴（ミニCRM）
            ├── InventoryView.tsx     # 5. 備品・消耗品の在庫＆発注依頼
            ├── ArchitectureView.tsx  # 6. システム構成図（実運用ガイド）
            └── SpecView.tsx          # 7. 技術仕様書（本画面）
```

---

## 4. 状態管理とデータ永続化（デモ版）

### `localStorage` キー一覧

| キー名 | 内容 | 定義箇所 |
| --- | --- | --- |
| `yorozu_labo_portal_state_v1` | `PortalState` 全体（経費・請求・タスク・ログ・CRM・在庫・発注） | `src/App.tsx` |
| `yorozu_labo_tech_guide_v1` | 技術構成ガイド表示スイッチ（`'true'` / `'false'`） | `src/App.tsx` |

### 状態更新の設計方針

- 状態（`state: PortalState`）は `src/App.tsx` で一元保持し、各 View コンポーネントへ `props` 経由でデータと更新関数（`onAdd*` / `onUpdate*`）を渡します。
- ID 採番は簡易的にプレフィックス + `Date.now()`（例：`exp-173...`, `inv-...`, `tsk-...`, `wl-...`, `inq-...`, `ord-...`）を使用しています。
- **「データ初期化」ボタン**を押すと `INITIAL_PORTAL_STATE` に戻り、`yorozu_labo_portal_state_v1` が削除されます。
- **発注の納品連動**：`handleUpdateOrderStatus` で発注ステータスが初めて `'納品済'` になったとき、該当 `InventoryItem.currentStock` に発注数量が自動加算されます。

---

## 5. 画面別機能と本番移行時の技術マッピング

デモ画面内の「技術構成ガイド」に記載されている内容を、本番移行時の差し替え先として整理した一覧です。

| 画面 / PageId | 主な機能（デモ版） | 本番移行時に接続する想定サービス |
| --- | --- | --- |
| **全社ダッシュボード**<br>`dashboard` | KPIカード5枚（クリック遷移）、業務区分別作業時間グラフ、要対応項目 | **Supabase**（データ集約）<br>**Cloudflare Pages / Zero Trust**（配信・社内限定アクセス）<br>**GitHub**（`main` push で自動反映） |
| **経費精算・領収書管理**<br>`expenses` | 申請フォーム、AI解析風モック、承認一覧（未承認／差戻し／承認済）、カテゴリ別・月別グラフ | **Gemini API**（領収書画像のOCR抽出）<br>**Supabase**（画像原本・申請データ保存）<br>**Google Workspace / GAS**（申請・承認通知） |
| **見積・請求・入金管理**<br>`invoices` | 明細追加／削除、消費税10%リアルタイム計算、印刷風プレビュー、ステータス絞り込み（期限超過強調） | **Supabase**（帳票・明細データの正規化保存）<br>**PDF出力**（インボイス制度対応PDF生成）<br>**Google Workspace / GAS**（送付・期限リマインド） |
| **社内タスク・簡易日報＆工数**<br>`tasks` | ワンクリック計測バー（停止で自動ログ追記）、進捗ボード（未着手／進行中／完了）、作業時間棒グラフ | **Supabase**（打刻時刻・ログのリアルタイム同期）<br>**Google Workspace / GAS**（未記録リマインド）<br>**Gemini API**（週次日報の自動要約） |
| **問い合わせ・顧客対応履歴**<br>`crm` | メモ入力＋AI整理風モック（要約・分類・優先度）、顧客タイムライン、返信下書き生成 | **Gemini API**（要約・分類・優先度判定・返信生成）<br>**Supabase**（顧客マスタ・対応履歴管理）<br>**Google Workspace / GAS**（Gmail下書き保存） |
| **備品・消耗品の在庫＆発注依頼**<br>`inventory` | 在庫しきい値アラート、スマホ向け発注リクエスト、承認・納品完了（在庫自動補充） | **Supabase**（在庫数・しきい値の一元管理）<br>**Google Workspace / GAS**（発注・承認通知）<br>**Cloudflare**（スマホ対応Webアプリとして社内限定公開） |

---

## 6. 主要データ構造（`src/types.ts` 要約）

| 型名 | 主なフィールド | ステータス値 |
| --- | --- | --- |
| `Expense` | `id`, `date`, `merchant`, `category`, `amount`, `applicant`, `memo`, `receiptName?` | `'未承認' \| '差戻し' \| '承認済'` |
| `Invoice` | `id`, `docNumber`, `docType` (`'見積書' \| '請求書'`), `clientName`, `clientContact`, `projectName`, `issueDate`, `dueDate`, `items[]`, `notes` | `'作成中' \| '送付済' \| '入金済' \| '期限超過'` |
| `TaskItem` | `id`, `title`, `project`, `category`, `assignee`, `dueDate`, `priority`, `estimatedMinutes` | `'未着手' \| '進行中' \| '完了'` |
| `WorkLog` | `id`, `date`, `category`, `project`, `assignee`, `durationSeconds`, `note` | — |
| `Inquiry` | `id`, `customerName`, `contactPerson`, `channel`, `date`, `rawMemo`, `summary`, `category`, `priority`, `assignee`, `replyDraft?` | `'未対応' \| '対応中' \| '完了'` |
| `InventoryItem` | `id`, `code`, `name`, `category`, `currentStock`, `threshold`, `unit`, `unitCost`, `supplier`, `location` | しきい値未満で「在庫少」 |
| `PurchaseOrder` | `id`, `itemId`, `itemName`, `quantity`, `unit`, `estimatedTotal`, `requester`, `date`, `note?` | `'承認待ち' \| '発注済' \| '納品済'` |

---

## 7. 想定クラウド構成・月額コスト目安（10〜30名規模）

| サービス | 役割 | 月額コスト目安 | 重要度 |
| --- | --- | --- | --- |
| GitHub | コード管理・変更履歴・自動デプロイ | 基本無料 | 必須 |
| Cloudflare | Web公開・独自ドメイン・社内限定アクセス | 無料枠あり | 必須 |
| Supabase | DB・ログイン認証・画像保管 | 月$25〜（約4,000円） | 本番必須 |
| Gemini API | OCR・要約・自動分類・返信文生成 | 月数百円〜（従量） | AI連携 |
| Google Workspace / GAS | メール・チャット自動通知 | 既存契約活用（GAS無料） | 便利連携 |

- **全体月額目安**：`¥0 〜 ¥5,000`

### セキュリティチェックリスト（本番公開前）
1. ログイン・二段階認証（MFA）の有効化
2. 部署・役職ごとの権限管理（Row Level Security 等）
3. 日次バックアップと復旧手順の確認
4. AI送信データに含まれる個人情報・機密情報のルール化

---

## 8. 開発・ビルド・デプロイ手順

```bash
# 依存パッケージのインストール
npm install

# ローカル開発サーバー起動
npm run dev

# 本番ビルド（dist/ にデモアプリ＋prompt-page/ を自動生成）
npm run build
```

- **デプロイ注意**：
  - `vite.config.ts` の `base: './'` を削除・変更しないこと（Cloudflare Workers のルート配信と GitHub Pages の `/yorozu_labo/` サブパス配信の両立に必要な設定です）。
  - 画像などの `public/` 資産を参照する場合は、`src={`${import.meta.env.BASE_URL}logo.png`}` のように `BASE_URL` を使うこと。
  - `prompt-page/index.html` は `vite build` 終了時に `dist/prompt-page/index.html` へ自動コピーされます。

---

## 9. 継続保守でAIに作業を依頼するときの注意点・プロンプト例

### 変更時の基本ルール
1. 新しい入力項目やステータスを追加する場合は、必ず `src/types.ts` → `src/data/initialData.ts` → `src/App.tsx` → 該当 `View` の順で整合性を保つこと。
2. 既存のデータ構造を変えた場合は、`localStorage` キー（`yorozu_labo_portal_state_v1`）のバージョンを上げるか、読み込み時のフォールバックを入れること。
3. 変更後は必ず `npm run build` を実行し、TypeScript の型エラーがないことを確認すること。
4. 仕様を大きく変えたら、この `docs/SYSTEM_SPEC.md` も合わせて更新すること。

### AIへそのまま渡せる保守依頼テンプレート

```text
添付の `docs/SYSTEM_SPEC.md` を前提に、この社内業務ポータルを改修してください。

# 守ってほしい制約
- `vite.config.ts` の `base: './'` と `prompt-page` 自動コピー処理は維持すること。
- 既存の `TechGuideCallout` / `TechBadge`（技術的なポイント表示）は消さずに残すこと。
- 型定義（`src/types.ts`）と初期データ（`src/data/initialData.ts`）の整合性を保つこと。
- 作業後に `npm run build` を通してエラーがないことを確認し、変更点を `docs/SYSTEM_SPEC.md` にも追記すること。

# 今回依頼したい変更内容
（ここに「〇〇画面に△△の項目を追加してほしい」「××の集計グラフを月別にしたい」など日本語で記入）
```
