# Form Validation Migration Guide

## Scope
- `FormField`
- `Input`
- `Textarea`
- `Select`
- `Combobox`

## Prop Inventory (Before)
- `helpText` / `helperText` が混在（`Input`）
- `error` / `success` はあるが `warning` が未定義
- 非同期検証状態（loading/error）の表示契約が `Combobox` 専用で分断
- `Textarea` の `maxLength` は存在するが、文字数カウンタの標準表示ルールが未定義

## Unified Contract (After)
- `validationState`: `'none' | 'error' | 'warning' | 'success' | 'validating'`
- `validationMessage`: 状態に対応する補助メッセージ
- `hint` / `description`: 補助説明（`helpText` の別名）
- `footer`: 補助情報の末尾表示（文字数カウンタなど）

## Display Priority Rule
1. `validationMessage`（入力可否に直結する情報）
2. `hint` / `description` / `helpText`（補助説明）
3. `footer`（文字数などの補足情報）

`aria-describedby` は上記の優先順に連結し、スクリーンリーダー読み上げ順も一致させます。

## Backward Compatibility
- 既存の `error` / `warning` / `success` は引き続き利用可能です。
- `validationState` 未指定時は `error > warning > success > none` の順で推論します。
- `validationMessage` 未指定時は各 legacy prop の文言を引き継ぎます。
- `Input.helperText` は引き続き有効ですが、新規実装では `hint` または `helpText` を推奨します。

## Textarea Character Counter
- `maxLength` 指定時は `showCharacterCount` 既定 `true` として `current/max` を表示します。
- `showCharacterCount={false}` で非表示化できます。

## Combobox Async Validation
- 明示的な `validationState` が未指定の場合:
- 開いた状態で `loading` 中は `validating` を表示
- `loadOptions` 失敗時は `error` を表示
- 明示指定がある場合は明示指定を優先

## 日本語フォームと選択部品

`FormField`、`Input`、`Select`、`Textarea`、`Combobox` は `requiredLabel="必須"` を指定できる。既定の必須表示は `*`。FormField の子に直接 required がある場合もラベルに表示する。任意の項目には表示しない。表示文言を変えた場合は名前を完全一致で検索する試験を確認する。

```tsx
import { Checkbox, Input, Radio } from '@itdo/design-system';
import '@itdo/design-system/styles.css';

export function ReportOptions() {
  return (
    <fieldset>
      <legend>レポート配信</legend>
      <Input label="送信先" type="email" name="email" required requiredLabel="必須" />
      <fieldset>
        <legend>集計の頻度</legend>
        <Radio name="frequency" label="毎日" value="daily" defaultChecked />
        <Radio name="frequency" label="毎週" value="weekly" />
      </fieldset>
      <Checkbox label="明細を含める" name="detail" hint="明細には取引先名が含まれます。" />
    </fieldset>
  );
}
```

- Checkbox と Radio はネイティブの input に ref、name、value、checked / defaultChecked、onChange を渡す。Radio は同一グループだけ同じ name を指定する。必須の単一選択は legend にグループ全体の必須表示を付ける。独立した必須チェックには Checkbox の required を使う。
- PolicyFormBuilder のチェック欄は既存の boolean と検証規則を維持し、配置をラベル横に変更した。入力要素が label 内に移るため、子要素の位置に依存した CSS とテストを確認する。
- Combobox では読み込み待ちに `loadingMessage`、該当なしに `emptyMessage`、取得失敗に `errorMessage` を使う。矢印・Enter の選択対象は表示中の候補に限定する。検索待ち・失敗・該当なしは候補一覧を閉じ、状態を説明として通知する。
- inputProps のイベントは先に実行する。独自にキーを処理する場合は preventDefault() を使う。フォーカスアウトで候補を閉じる。入力欄とポップアップの関連付けは原則として部品に任せる。
