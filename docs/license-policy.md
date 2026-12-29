# 外部資産の利用と配布

ITDO の自作コードは [MIT](../LICENSE)。この方針は設計、実装、社内利用、納品、npm 再配布を対象とする。資産別の判断は [参照先と確認日](design-references.md) に基づく。

| 対象 | 今回の判断と将来の採用条件 |
| --- | --- |
| 操作原則・評価項目 | 必要な振る舞いを要件にして独自実装する。参考 URL、確認日、採否と理由を記録する。 |
| DADS 本体・Markdown | 原文の一括収録を避ける。利用時は出典、加工時はその旨と作成主体を明記し、第三者著作物とコピーライトポリシーを別途確認する。 |
| [React](https://github.com/digital-go-jp/design-system-example-components-react/blob/main/LICENSE)・[HTML](https://github.com/digital-go-jp/design-system-example-components-html/blob/main/LICENSE) | 今回は不採用。将来は対象コミットで MIT と確認できた部分に限り、元の著作権表示・許諾文・免責を含む全文を再配布物にも残す。未加工で公開するときは公式の出典表示も行う。加工した画面部品での出典表示の例外を、ライブラリ再配布の免除と解釈しない。 |
| Figma、画像、フォント、アイコン | 今回は不採用。Figma には CC BY 4.0 と出典表示に関する個別条件がある。Material Symbols は Apache-2.0。デジタル庁のイラスト・アイコンは専用規約を確認し、加工時は出典と加工内容を示す。フォントは配布元ごとに確認する。 |
| 権利不明・条件不一致 | 対象の採用を保留。由来を隠す書換えや自社 MIT への一括変更は行わない。 |

外部コード等を取り込む PR は、配布元 URL、固定コミットまたは版、原本パス、変更先、権利者、ライセンス全文、変更点、同梱先を [第三者表示](../THIRD_PARTY_NOTICES.md) に追記する。ソースからビルドした利用側も、最終配布物に必要な表示が残ることを確認する。

## 現状の棚卸し

基準は [v1.1.0 時点の main](https://github.com/itdojp/itdo-design-system/tree/85823901cadde331ba4dba88d1d1a7c32e7d841d)。README と package.json に MIT 宣言があり、ルートのライセンス本文は未収録だった。初回コミットと最新コミットの年を用い、貢献者の集合名で表記した。権利の譲渡履歴や全コードの独自性を証明する調査ではない。

- package-lock.json のルートを除く 1,130 エントリー中、開発専用は 997、残る 133 は MIT 132 件・ISC 1 件（@ungap/structured-clone）。依存バージョンの変更なし。配布 JS のソースマップから検出したパッケージは変更前 67 件、変更後 68 件。Rollup で拡張子なしの JS を解決し、従来未解決だった extend も収録する。
- 開発専用には rollup-plugin-dts（LGPL-3.0-only）、axe-core（MPL-2.0）、caniuse-lite（CC-BY-4.0）がある。exit と spawndamnit は lockfile の識別子だけでは判定できず、配布元パッケージの LICENSE-MIT と LICENSE で MIT の許諾文を確認した。ツールや Storybook 静的サイトを再配布する場合は別の棚卸しが必要。
- 追跡画像は画像回帰テストの基準 PNG 7 件。既存の src/styles/global.css は Google Fonts の Inter をリクエストする。外部通信を許容しない環境では導入前に別途対応する。DADS 由来のファイルをこの変更で追加していない。

## 検証と切り戻し

開発者はクリーンな作業コピーのルートで `npm ci` → `npm run build:lib` → `npm pack --dry-run` を実行する。配布一覧に LICENSE、THIRD_PARTY_NOTICES.md、dist/THIRD_PARTY_LICENSES.txt が含まれることを確認する。生成対象はバンドルの有無を問わず lockfile の本番依存全体。開発専用パッケージの混入を JS ソースマップでも点検する。テスト専用の src/visual は型定義のビルドから除外する。

`prepack` はライセンス一覧の欠落や不一致で停止する。失敗したら配布を保留し、依存の版・宣言・原文・ソースマップを確認する。未審査のライセンスを許可リストに追加して通さない。再現時は変更前の依存・実装に戻して再ビルドする。手書きコード、埋め込み SVG、CSS、外部の配信資産は機械判定の対象外。目視確認を併用する。
