# UI 設計の参照先

2026-12-29 確認。デジタル庁デザインシステム（DADS）β版 v2.18.5 を参考に、ITDO が業務画面向けの要件と評価を独自に整理した。行政機関による審査・承認を示すものではない。

| 参照先 | ITDO での使い方 |
| --- | --- |
| デジタル庁 [基本デザイン](https://design.digital.go.jp/dads/foundations/)・[コンポーネント](https://design.digital.go.jp/dads/components/) | [差分表](dads-gap-analysis.md) の比較範囲と用語 |
| [入力欄](https://design.digital.go.jp/dads/components/input-text/)・[チェックボックス](https://design.digital.go.jp/dads/components/checkbox/)・[ラジオボタン](https://design.digital.go.jp/dads/components/radio/) | 必須表示、選択肢の名前とグループ化、クリック範囲 |
| [コンボボックス](https://design.digital.go.jp/dads/components/combobox/) | 文字入力の補助と、登録データからの選択を分ける |
| [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)・[APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | [品質判定](accessibility-policy.md) とキーボード検証。APG は実装ガイド |
| [利用上の注意事項](https://design.digital.go.jp/dads/introduction/notices/)（2026-12-24 更新）・[素材利用規約](https://design.digital.go.jp/dads/resources/illustration-icons/terms-of-use/) | [第三者資産の判定](license-policy.md) |

## 更新確認

担当メンテナがリリース候補の評価時と DADS 参照追加時に、リポジトリ直下で `npm run check:dads` を実行する。外部接続は公式サイトへの GET のみ。依存パッケージ導入、通常のビルド、CI では自動取得しない。

- 終了 0 は [基準値](dads-baseline.json) と一致。1 は変更検出。2 は取得・解析失敗を含み、未確認。
- 1 の場合は該当ページと[更新情報](https://design.digital.go.jp/dads/)を開き、利用条件・操作仕様・対象部品・移行の要否を確認する。差分表と必要な試験を更新し、レビュー済みのページだけを出力された SHA-256 に置き換える。基準値の自動上書きはしない。
- 2 の場合は接続、リダイレクト、ページ構造を確認して再実行する。判定不能な外部素材は追加しない。
- 比較対象は指定ページの main 領域のテキスト。図、リンク先、個別の下層仕様、GitHub・Figma の更新を網羅しない。資産採用時は配布元の原文も確認する。
