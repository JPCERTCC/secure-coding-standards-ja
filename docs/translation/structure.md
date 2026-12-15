# ファイルの配置とメタデータ

`content/`内のファイルの配置とYAMLフロントマターの書き方。本文の書き方は[`format.md`](format.md)、用語集は[`glossary.md`](../glossary.md)を参照。

## 共通

### ファイルの配置

`content/`にあるディレクトリとファイルの名前と配置が、ページ階層としてURLとサイドメニューに反映される。

英語最新版リンクを自動生成するため、以下の例のように、原則としてURLが英語版と揃うようにする。

- ファイル：`content/1.sei-cert-c-coding-standard/1.rules/01.preprocessor-pre/pre30-c.md`
- URL：`/sei-cert-c-coding-standard/rules/preprocessor-pre/pre30-c/`

各ページのサイドメニューなどで、辞書順ではなく英語版の本文に記載されている順で表示するため、ディレクトリ名の先頭には番号をつける。この番号はURLに反映されないため、日本語版で独自に管理する。英語版のディレクトリ名とファイル名にも番号があるが、ファイル数や並び順が日本語版と一致しないため引き継がない。

### メタデータ

Nuxt ContentのMDC形式に従い、YAMLフロントマターに記載する。

- `title`：ページ冒頭、サイドメニュー、`/sitemap/`などに表示される。
- `description`：Docusにより最初の段落が重複表示されることを防ぐため、空にする。
- `tags`：英語版に記載されていたら反映する。日本語版では使っていない。

YAMLフロントマターの日付は、`"2026-07-18"`のように文字列として扱う。すべて日本標準時で記載する。

### 英語版との差分

[`README.md`](../../README.md#開発環境)の手順で英語版リポジトリを`.reference/secure-coding-standards/`にクローンしておくと、`source.commit.hash`以降の英語版の変更を手元で確認できる。英語版のファイルのパスは、ディレクトリ名の番号などが日本語版と異なることがある。

```bash
# 英語版を最新にする
git -C .reference/secure-coding-standards pull

# 翻訳元のコミット以降の変更履歴と差分
git -C .reference/secure-coding-standards log --oneline <hash>..HEAD -- <英語版のファイル>
git -C .reference/secure-coding-standards diff <hash> HEAD -- <英語版のファイル>
```

## ガイドライン

ルールとレコメンデーションの本文を記載するページ。

ガイドラインIDをファイル名にする。辞書順の表示で問題ないため、ファイル名に番号をつけない。

### 通常

GitHub移行後の英語版を翻訳元として更新されたページ。

- `lastUpdatedDate`：日本語版の最終更新日。
- `source`
  - `commit`：英語版リポジトリのファイルの翻訳元にしたコミットの情報。
    - `hash`：コミットのハッシュ40文字。英語版リポジトリへのリンクに使われる。
    - `date`：コミットの日付。タイムスタンプを日本標準時に換算して記載する。
  - `path`：原則として記載しない。英語版とファイルの配置が異なる場合は、英語最新版リンクのパスを指定する。英語版に対応するページがない場合は、`false`と記載してリンクを非表示にする。

```markdown
---
title: "PRE30-C. 文字列連結によってユニバーサル文字名を作成しない"
description: ""
lastUpdatedDate: "2026-01-27"
source:
  commit:
    hash: "0000000000000000000000000000000000000000"
    date: "2026-07-18"
tags:
  - pre
  - rule
---

本文
```

### 古い翻訳

Confluence Wikiの英語版を翻訳元としており、更新されていないページ。

`source.commit`は記載しない。`source.commit.hash`があると、[`DocsPageHeaderLinks.vue`](../../app/components/DocsPageHeaderLinks.vue)で`legacy`が無視され、「古い翻訳」と表示されない。

- `lastUpdatedDate`：日本語版の最終更新日。
- `legacy: true`：「古い翻訳」と表示する。

```markdown
---
title: "PRE30-C. 文字列連結によってユニバーサル文字名を作成しない"
description: ""
legacy: true
lastUpdatedDate: "2020-06-16"
tags:
  - pre
  - rule
---

本文
```

### 移動または廃止されたガイドライン

本文は削除するが、404にならないよう、案内を残す。

案内は、Nuxt ContentのMarkdownコンポーネント`::caution`により警告として表示する。

`lastUpdatedDate`と`source`は記載しない。

- `navigation: false`：サイドメニュー、親ページのリンク一覧、サイト内検索から除外する。`/sitemap.xml`には残り、`/sitemap/`では「VOID.」とともに表示される。

```markdown
---
title: "IDS02-J. パス名は検証する前に正規化する"
description: ""
navigation: false
---

::caution
このガイドラインは以下に移動しました。

- [FIO16-J. パス名は検証する前に正規化する](/sei-cert-oracle-coding-standard-for-java/rules/input-output-fio/fio16-j)
::
```

案内は、以下のように書く。

- 移動：このガイドラインは以下に移動しました。
- 統合：このガイドラインは廃止され、以下のガイドラインに統合されました。
- 廃止：このガイドラインは廃止されました。

移動先と統合先のガイドラインは箇条書きで並べる。廃止の理由を補う場合は、廃止の文に続けて書く。

古い翻訳には文言の揺れがある。本文が残っているページもあるが、移動先や統合先に内容が引き継がれているか個別に確認してから削除する。

## 前付けと後付け

サイドメニューでの表示順を制御するため、`0.copyright.md`のようにファイル名に番号をつける。

- `lastUpdatedDate`：日本語版の最終更新日。
- `source`
  - `commit`：英語版リポジトリのファイルの翻訳元にしたコミットの情報。
    - `hash`：コミットのハッシュ40文字。英語版リポジトリへのリンクに使われる。
    - `date`：コミットの日付。
  - `path`：原則として記載しない。英語版とファイルの配置が異なる場合は、英語最新版リンクのパスを指定する。英語版に対応するページがない場合は、`false`と記載してリンクを非表示にする。

### 通常（前付けと後付け）

```markdown
---
title: "翻訳について"
description: ""
lastUpdatedDate: "2026-08-04"
source:
  commit:
    hash: "4dda8e2e628a1c6f8b810ff1657b54b9995b2c18"
    date: "2026-04-07"
  path: false
---

本文
```

### 古い翻訳（前付けと後付け）

```markdown
---
title: "はじめに"
description: ""
legacy: true
lastUpdatedDate: "2026-07-14"
source:
  path: "/sei-cert-oracle-coding-standard-for-java/front-matter/rule-introduction"
---

本文
```

## インデックス

途中の階層は、サイドメニューからは遷移できないが、URLで直接アクセスされた場合に404にならないよう、`index.md`を配置する。

Markdownコンポーネント`::page-children`に対応する[`PageChildren.vue`](../../app/components/content/PageChildren.vue)により、子ページへのリンク一覧が生成される。

サイドメニューに表示されず、順序が関係ないため、ファイル名に番号をつけない。

- `navigation: false`：サイドメニューにおける重複表示や開閉動作との競合を避けるため、除外する。`/sitemap/`では通常のリンクとして表示される。

```markdown
---
title: "プリプロセッサ（PRE）"
description: ""
navigation: false
tags:
  - rule-list
  - pre
  - section
---

::page-children
```

サイドメニューで途中の階層の名前を日本語で表示するため、同じディレクトリに`.navigation.yml`を配置する。

- `title`：`index.md`と揃える。
- `icon: false`：アイコンを表示しない。

```yaml
title: "プリプロセッサ（PRE）"
icon: false
```

## その他

日本語版で独自に管理するページ。

サイドメニューに表示されず、順序が関係ないため、ファイル名に番号をつけない。

- トップページ（[`/content/index.md`](../../content/index.md)）：Docusの`landing`コレクションに属するため、他のページとYAMLフロントマターの扱いが異なる。`description`は指定せずとも空になる。
- サイトマップ（[`/content/sitemap.md`](../../content/sitemap.md)）：`::site-map`に対応する[`SiteMap.vue`](../../app/components/content/SiteMap.vue)により、`navigation: false`のページも含む全ページの一覧を生成する。[`build.md`](../development/build.md)を参照。
