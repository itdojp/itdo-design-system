# ITDO と DADS の対応表

[出典と確認日](design-references.md) にあるデジタル庁デザインシステム β版 v2.18.5 の分類をもとに ITDO が再構成した。ITDO 側は [1.1.0 の公開 API](https://github.com/itdojp/itdo-design-system/blob/85823901cadde331ba4dba88d1d1a7c32e7d841d/src/index.ts) と今回の追加分。比較の単位は用途であり、機能の完全一致や適合認証を示さない。

## 基本デザイン 9 項目

| 分類 | 判断 | 実装・検証箇所 |
| --- | --- | --- |
| 色 | ITDO のブランド色を維持し、状態には意味別の色を使う | src/tokens/semantic.ts、src/styles/global.css。文字と操作境界を別々に測る |
| 文字 | 日本語・長文・多言語の折返しを検証 | src/tokens/typography.ts。外部フォントがない環境でも確認 |
| アイコン | 新規素材を移植しない | StatusBadge の名称と状態を色や絵だけに依存させない |
| レイアウト | 一覧と入力で密度を切り替える | src/tokens/density.ts、CrudList、SectionCard |
| リンク文字 | 本文で識別できるリンクを優先 | Link は内部実装。公開前に下線、別窓案内、URL の扱いを再評価 |
| 余白 | 既存トークンを維持 | src/tokens/spacing.ts、compact / comfortable のクリック領域 |
| 角の形状 | 既存の角丸尺度を維持 | src/tokens/radius.ts |
| 高低差 | 影が消えても境界を判別可能にする | src/tokens/shadows.ts、Dialog、Drawer |
| 代替テキスト | 画像の目的を知る利用側で指定 | 操作に必要な説明と装飾用の空の alt を区別 |

## コンポーネント 49 項目

「再利用」は対応する用途の既存 API、「部分」は代替できない範囲があるもの。「HTML」は標準要素を優先。「保留」は用途が重なるまで追加しない。番号はこの表内の識別子。

| # | 用途 | 判断 | 既存部品・不足点 |
| --- | --- | --- | --- |
| 01 | アコーディオン | HTML | 連続した details・summary。複数同時展開の要否は利用側で決定 |
| 02 | 画像スライダー | 保留 | 常用の業務導線が未確定 |
| 03 | 1 行入力 | 改良 | Input、FormField。必須表示とキーボードフォーカス |
| 04 | 引用 | HTML | blockquote と出典リンク |
| 05 | カード | 改良 | Card の単一操作は Enter・Space に対応。複数操作には独立したボタンやリンクを配置 |
| 06 | 箇条書き | HTML | ul・ol・li |
| 07 | 画像 | HTML | img、figure、figcaption |
| 08 | カルーセル | 保留 | 自動再生や停止制御の要件が未確定 |
| 09 | 緊急時の告知 | 部分 | Alert。全画面での優先表示・解除規則は利用側 |
| 10 | 検索欄 | 部分 | Input type=search と FilterBar。実行操作を付ける |
| 11 | 候補入力 | 改良 | Combobox は入力補助。登録済み ID の選択には EntityReferencePicker を検討 |
| 12 | 即時切替 | 保留 | 保存前の選択は Checkbox。即時反映と失敗時復旧の契約が必要 |
| 13 | 水平メニュー | HTML | nav とリンク。ページ間移動と Tabs を区別 |
| 14 | ページ上部へ戻る | HTML | 先頭の見出しへのページ内リンク |
| 15 | ステップ表示 | 部分 | FormWizard。単独の進捗表示は未分離 |
| 16 | 説明リスト | HTML | dl・dt・dd |
| 17 | 選択リスト | 改良 | Select。短い固定候補はネイティブ選択 |
| 18 | タブ | 再利用 | Tabs。選択とフォーカスの移動を確認 |
| 19 | チェックボックス | 新規 | Checkbox。設定・確認の独立選択。PolicyFormBuilder に適用 |
| 20 | 操作できるチップ | 部分 | FilterChip。除去以外の選択操作は別途判断 |
| 21 | 表示用チップ | 再利用 | StatusBadge、StatusDot |
| 22 | 注釈 | 部分 | FormField の hint、長文は意味のある段落で提示 |
| 23 | 開閉表示 | HTML | details・summary |
| 24 | 区切り | HTML | 主題が変わるときは hr、装飾は CSS |
| 25 | 表操作 | 再利用 | DataTableToolbar、FilterBar、BulkActionBar |
| 26 | 表・データ表 | 改良 | DataTable、EditableDataGrid は HTML の表。行のショートカットと欄内の操作を分離 |
| 27 | 複数行入力 | 改良 | Textarea。必須表示、フォーカス、文字数の関連付け |
| 28 | ドロワー | 再利用 | Drawer。閉じた後の復帰先を確認 |
| 29 | 通知バナー | 改良 | Alert は重要度に応じて status・alert を切り替え、復旧操作を AsyncStatePanel に残す |
| 30 | パンくず | 再利用 | Breadcrumb の現在ページとリンク |
| 31 | メニュー開閉ボタン | 部分 | Button、Drawer。開閉状態を利用側で関連付ける |
| 32 | 日付選択 | 部分 | DateRangePicker、DateTimeRangePicker。単日用は Input type=date を優先 |
| 33 | ファイル受付 | 改良 | AttachmentField のファイル選択・再試行・スキャン待ち。転送と検査は利用側 |
| 34 | 進捗 | 改良 | AsyncStatePanel と AttachmentField で progress を共用。進捗率が未定の状態と 0% を区別 |
| 35 | ページ送り | 再利用 | PaginationBar、DataTablePagination |
| 36 | ヘッダー領域 | 部分 | PageHeader はページ見出し。サイト共通の header は利用側 |
| 37 | ボタン | 再利用 | Button。操作名、処理中、破壊的操作の確認 |
| 38 | 下部ナビゲーション | 保留 | 画面ごとの主要導線を先に決める |
| 39 | 見出し | HTML | h1–h6。見た目と文書階層を区別 |
| 40 | 大規模メニュー | 保留 | 情報構造の要件が未確定 |
| 41 | メニューリスト | HTML | nav と ul。操作メニューは別途キーボード設計 |
| 42 | メニューリストボックス | 部分 | Select と Combobox は入力用。汎用操作メニューは未提供 |
| 43 | モーダル | 改良 | Dialog、ConfirmActionDialog の連続入力、入れ子、フォーカス復帰を検証 |
| 44 | 目次 | HTML | ラベル付き nav と見出しへのリンク |
| 45 | モバイルメニュー | 部分 | Drawer と nav。ルート変更時の閉じ方は利用側 |
| 46 | 補助リンク | HTML | a。内部の Link はパッケージの公開 API 外 |
| 47 | ラジオボタン | 新規 | Radio。集計周期・申請種別など、同じ name と fieldset で単一選択 |
| 48 | 言語選択 | 部分 | Select。言語変更、保存、lang・dir 設定は利用側 |
| 49 | 資料一覧 | HTML | リストとリンク。添付操作は AttachmentField |

## 採用順

1. FormField に説明・エラーの関連付けを集約し、独立した選択には Checkbox、単一選択には Radio を追加した。DataTable は行選択にネイティブの入力欄を維持する。
2. [業務画面の操作と移行](workflow-accessibility.md) に、フォーカス移動、表のキー操作、添付の復旧、通知と進捗の扱いをまとめた。利用側では実機の読み上げと日本語入力を含めて確認する。
3. AI 提案の根拠表示・確認・取消は既存の差分表示と確認部品による Storybook の実例で検証する。公開部品への昇格は [共通化の基準](component-adoption-criteria.md) で判断する。
