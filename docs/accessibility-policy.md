# アクセシビリティの判定方針

[WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) を目標とする。部品の自動試験に加えて、アプリでの操作の完結、画面遷移、内容、支援技術との組合せを判定する。自動試験の通過だけで適合を宣言しない。

| 確認対象 | 受入条件 | 追跡箇所 |
| --- | --- | --- |
| 名前・必須・修正 | 表示ラベルから項目をたどれる。必須の理由とエラーの直し方が色以外でも分かる。説明の参照先は存在する | FormField、Input、Select、Textarea、Choice |
| 選択 | ラベル全体を押せる。Space で独立選択、同名のラジオは矢印で移動できる。選択肢のまとまりに legend がある | Components/Choice の Consent、Frequency |
| 入力補助 | ↑↓ で候補を移動し Enter で確定する。Tab は次へ進み Escape で閉じる。入力変換中の Enter、検索待ち、失敗、0 件では候補を誤確定しない | Combobox.test.tsx、KeyboardSelection、PointerSelection |
| 視認性 | 通常文字 4.5:1、大きい文字 3:1、必要な操作境界 3:1 を目安に、通常・高コントラスト・強制色で確認。フォーカスが隠れない | [高コントラスト](high-contrast-guidelines.md)、src/styles/global.css |
| 密度・拡大 | 原則 24 × 24 CSS px 以上の操作領域を確保し、例外を使う場合は間隔など根拠を記録。幅 320 CSS px と文字拡大 200% でラベルやエラーを欠落させない | compact、comfortable、長い日本語、RTL |
| 画面全体 | ダイアログを閉じると起点に戻る。重要な通知、送信結果、再試行の方法を認識できる | Dialog、ConfirmActionDialog、AsyncStatePanel、利用側画面 |

## 変更時の試験

- 開発者は Node.js と npm を使い、リポジトリルートで `npm ci`、`npx playwright install chromium`、`npm run test:quality-gate` を実行する。Jest、Storybook 操作・axe、視覚回帰のどこで失敗したかを区別する。画像差分は同じブラウザー・フォントで基準コミットと比較し、未解消の結果も PR に残す。
- 利用側での受入時は、キーボードのみで入力・訂正・保存まで進め、実際の日本語 IME と読み上げ環境（例 NVDA と Chrome、TalkBack と Chrome）で状態遷移を確認する。自動試験の合成キー入力と実機での検証を区別する。
- 既存画面で操作不能、誤確定、ラベルの消失があれば採用を保留する。利用側の依存バージョンとロックファイルを直前の検証済みの組合せに戻し、再現手順を回帰試験として追加する。
