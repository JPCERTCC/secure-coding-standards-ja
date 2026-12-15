# ガイドライン本文の書き方

原則として英語版のMarkdownをそのまま反映する。英語版にHTMLが混ざっている場合、原則としてMarkdownに置き換える。

英語版の内容や表示に問題があったらフィードバックする。

古い翻訳のページには表記ゆれや未翻訳の箇所もあるが、内容の更新と合わせて、以下の方針で統一する。

Nuxt ContentのMDC形式として処理される。

ファイルの配置とYAMLフロントマターについては[`structure.md`](structure.md)、用語集は[`glossary.md`](../glossary.md)を参照。

## 文体

原則として常体（だ・である調）で書く。ただし、以下は敬体にする。

- 移動または廃止されたガイドラインの`::caution`による案内。読者向けの告知として書く（[`structure.md`](structure.md)を参照）。
- 引用に既訳を用いる箇所。規格や書籍、ツールのドキュメントに既存の日本語訳がある場合は、忠実性を優先してそのまま引用する。

## 英語のまま残すもの

- コード内の文字列と識別子、ツールが実際に出力する文字列。コード内のコメントは翻訳する。
- 自動検出の表のツール名、バージョン、チェッカー名。説明は翻訳する。
- 参考文献の書誌IDと、引用箇所を示す章や節のタイトル。
- 日本語版に対応するページがないガイドラインのタイトル（「[リンク](#リンク)」を参照）。
- 英語版のライセンス文と免責事項。

## 見出し

YAMLフロントマターの`title`が`<h1>`として表示されるため、最上位の見出し（`#`）は本文に書かない。

タイトルを変更する場合は、内部リンクを検索して表示文字列を更新する。

用語集に記載のある見出しは、すべてレベル2（`##`）にする。古い翻訳にはレベル3になっているページも多い。

## リンク

本文中で他のガイドラインを参照するときは、タイトルを鍵括弧で囲んで内部リンクにする。ルート相対パスを使い、末尾に`/`を付ける。

```markdown
「[EXP34-C. NULL ポインタを参照しない](/sei-cert-c-coding-standard/rules/expressions-exp/exp34-c/)」を参照。
```

表の中と箇条書きでは、鍵括弧で囲まない。

対応するページが日本語版にない場合は、英語版への外部リンクにする。

```markdown
「[WIN03-C. Understand HANDLE inheritance](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/recommendations/microsoft-windows-win/win03-c/)」
```

古い翻訳には移行前の英語版へのリンクが残っているが、移行後のURLに置き換える。

古い翻訳には`http`のリンクが残っているが、`https`にする。

### 参考文献

参考文献は英語版の該当箇所にリンクする。Markdownのリンク記法と区別するため、外側の`[`をエスケープする。

```markdown
\[[ISO/IEC 9899:2011](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IEC9899-2011)]
```

## コードブロック

英語版に合わせて、コードフェンスと言語指定の間に半角空白を1つ入れる。シンタックスハイライトの対応言語は[`nuxt.config.ts`](../../nuxt.config.ts)を参照。

言語指定の後に`[main.c]`のようなファイル名を書かない。ファイルの種類に対応したアイコンが表示されるため、ライセンスとブランドガイドラインの確認が必要になる。

コードのインデントは半角空白2つ。行末の空白は削除する。

違反コードと適合コードは、英語版と同様にMarkdownコンポーネント`::code-block`（[`CodeBlock.vue`](../../app/components/content/CodeBlock.vue)）を使う。`quality`に`bad`か`good`以外を指定すると、通常のコードブロックとして表示され、ビルド時に警告が出る。

````markdown
::code-block{quality="bad"}
``` c
#define assign(uc1, uc2, val) uc1##uc2 = val

void func(void) {
  int \u0401;
  /* ... */
  assign(\u04, 01, 4);
  /* ... */
}
```
::
````

違反コードと適合コード以外のコードブロックは、`::code-block`を使わない。

## 上付き文字と下付き文字

HTMLの`<sup>`と`<sub>`を使う。Markdownのコードスパンの内側ではHTMLタグが使えないので、`<code>2<sup>s</sup></code>`のように、コードスパンもHTMLタグにする。

## 表

Markdownの記法で書く。セル内の改行は`<br />`を使う。

リスク評価と自動検出の列の見出しと値は[`glossary.md`](../glossary.md)を参照。

リスク評価の表の優先度とレベルは、Markdownコンポーネント`:risk`（[`Risk.vue`](../../app/components/content/Risk.vue)）を使い、セルに値だけを書く。英語版は本文で色と太字を指定しているが、日本語版では`:risk`が値から決めるため、本文には書かない。

```markdown
| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| PRE30-C | 低 | 低 | 可 | 不可 | :risk[P2] | :risk[L3] |
```

## 画像

本文とともに公開する画像は`/public/images/c/`と`/public/images/java/`に配置し、以下のように参照する。

```markdown
![左シフトの動作](/images/c/shiftleft.jpg)
```

代替テキストは画像の内容を日本語で説明する。古い翻訳には不十分な代替テキストが残っている。

外部の画像は参照せず、絵文字やアイコンに置き換えるか、対応する画像をリポジトリに配置する。古い翻訳には外部の画像を参照している箇所が残っている。
