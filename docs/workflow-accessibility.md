# 業務画面の操作と移行

[設計の対応表](dads-gap-analysis.md) と [採用基準](component-adoption-criteria.md) に沿って、申請、一覧、添付、確認の共通操作を既存部品で扱う。以下は開発ブランチの仕様。配布済みの 1.1.0 に含まれる機能とは区別する。

## 操作の契約と移行箇所

| 対象 | 利用側で確認すること | 回帰試験または Storybook |
| --- | --- | --- |
| Card | `onClick` がある単一操作のカードは既定でボタンとして Tab 移動できる。Enter は押した時、Space は離した時に実行する。既存のキー処理と重複する場合は片方に集約するか、利用側で `preventDefault()` を呼ぶ。複数のリンクや操作を含む場合は Card にクリックを付けず、内側にリンクや Button を置く | Components/Card → Clickable |
| Dialog | 起点を DOM に残す。入力中の再描画で先頭に戻さない。初期位置を変える場合はダイアログ内の要素を `initialFocusRef` で指定する。入れ子では最前面から順に Escape で閉じる。日本語入力の変換操作では閉じない | Components/Dialog → Nested Keyboard、ConfirmActionDialog.test.tsx |
| DataTable | 表の用途を `caption` で示す。並べ替え時に対象の列見出しだけが `aria-sort` を持つ。行自体にフォーカスがある間は上下キーで移動、Space で選択、Enter で先頭操作または選択。無効な先頭操作は実行しない。行内のボタン・入力欄は独立して操作する。列設定内の Escape はメニューを閉じる | Patterns/DataTable → Keyboard Actions |
| EditableDataGrid | 編集で最初の編集欄、検証失敗で同じ行の最初のエラー、取消で編集ボタンへ移る。保存に失敗しても入力値は保持する。同じ行の二重保存を防ぎ、他の行へ移った後は保存応答でフォーカスを戻さない | Patterns/DataGrid/EditableDataGrid → Validation Error、EditableDataGrid.test.tsx |
| AttachmentField | 「追加」からファイルを選び、再試行・削除はファイル名と対応付ける。操作ボタンが消えたときは対象行、隣接行、最後に見出しへ移る。100% 到達後もスキャン完了前はプレビューを開かない | Patterns/AttachmentField → Keyboard Recovery、Failure And Retry |
| AsyncStatePanel・Alert | 進捗が分かる場合のみ `progress` に 0〜100 の数値を渡す。未指定で Spinner。負値・上限超過は表示範囲に収め、非有限値は不定とする。成功と情報は `status`、警告とエラーは `alert`。重要な失敗の説明と復旧操作は画面に残す | Patterns/AsyncStatePanel → Import Progress、Alert.test.tsx |

DataTable と EditableDataGrid はセルごとの矢印移動を前提とする ARIA grid を実装していない。列と見出しの対応を HTML の table と th で表現する。利用側で `getByRole('grid')` と `getByRole('gridcell')` を使用していれば `table` と `cell` へ変更する。編集欄の自動生成 ID は固定しない。行とラベルで検索する。幅が狭いときは表の中だけを横スクロールさせ、固定列の重なりを防ぐ。

### 添付の再試行

`onRetryAttachment` には対象 ID が渡る。非同期なら処理中の Promise を返すか、親で直ちに該当行を `queued` または `uploading` に移す。Promise の完了まで同じ行からの再実行を抑え、失敗は `labels.retryFailed` で説明する。生の例外は画面に展開しない。同期的に処理を開始して戻り値を返さず、状態更新を遅らせる場合、部品単独では処理中と判断できない。アップロード、スキャン、サーバー側の重複防止、削除後の応答の無視は利用側で扱う。

## AI の提案を人が確認する例

Storybook の **Examples → AI Proposal Review → Interactive** で、点検開始時刻の変更を試す。架空の依頼 R-38 の原文には開始時刻と所要時間を変えない旨がある。終了時刻は元の予定から算出した値である。提案時の差分を展開し、照合後にチェックして承認画面を開く。確認に戻るか Escape で閉じれば変更はない。承認して初めて下書きが変わり、「反映を取り消す」で元に戻せる。「提案を見送る」も独立した操作とする。

**Review** は一連の操作を自動で検証し、**Stale Proposal** は提案後に対象が更新済みのため承認できない例を示す。Card、Checkbox、DiffViewer、Alert、ConfirmActionDialog の組合せで実装した。AI 接続、ファイル送信、通知、外部保存は行わない。

実際の製品では対象 ID・根拠とその版・変更前後・承認者・実行結果を対応付ける。承認と取消の両方でサーバーが権限と対象の版を照合し、競合時には再取得と再確認を求める。送信済みの通知や不可逆な確定処理に下書き用の取消を流用しない。複数業務で共通の要件が確認されるまでは利用例として扱う。

## 受け入れと復旧

- 開発担当者がリポジトリ直下で Node.js 24・npm 11 を使用し、マージ前に `npm ci`、`npx playwright install chromium`、`npm run test:quality-gate`、`npm pack --dry-run` を実行する。失敗した段階ごとに [判定表](quality-gate-matrix.md) に沿って原因を切り分ける。画像の基準や許容差は保持する。
- 利用側の受け入れ担当者は検証環境のサンプルデータで、幅 320 CSS px、文字 200%、高コントラスト、強制色を試す。キーボード、実機の日本語 IME、NVDA または TalkBack で行・列名、エラー、進捗、確認後の復帰先を記録する。自動試験だけで適合とは判定しない。
- 誤操作や入力消失があれば採用を止める。利用側で直前の検証済みパッケージ指定とロックファイルを揃えて戻し、再インストール後に再現操作を確認する。利用者の入力や保存済みデータは書き換えない。
- [v2 移行計画](https://github.com/itdojp/itdo-design-system/issues/99) の #91 では単体試験を移植し、#94・#95 では React 18/19 の利用側検証に上記操作を含める。#96 で追加された任意項目とセレクター変更を反映する。今回の作業では依存バージョン、公開経路、リリース番号を維持する。
