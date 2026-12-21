# [SEI CERTコーディングスタンダード](https://jpcertcc.github.io/secure-coding-standards-ja/)

[SEI CERT Coding Standards](https://cmu-sei.github.io/secure-coding-standards/)の日本語版です。Nuxt ContentとDocusを用いてGitHub Pagesで公開されます。

Markdownの解釈やファイルの配置をそろえるため、英語版と同じくNuxt Contentを用いています。ただし、Docusの採用とカスタマイズは日本語版で独自に行っています。

> [!NOTE]
> 英語版が2026年4月にConfluence WikiからGitHub Pagesへ移行したため、日本語版も2026年12月に[JPCERT/CCのウェブサイト](https://www.jpcert.or.jp/)から移行しました。
> このとき、英語版と日本語版の本文は、それぞれHTMLからMarkdownに変換されました。
> Confluence Wikiの編集履歴を閲覧できなくなったため、移行前の英語版が翻訳元であるページはリンクなしで「古い翻訳」と表示されます。

## 開発環境

Dev Containerを利用できます。

```bash
# .nvmrcに従ってNode.jsのバージョンを切り替え（Dev Containerなら不要）
nvm use

# 依存パッケージのインストール（Dev Containerなら不要）
npm ci

# 型検査とリントの実行
npm run lint

# リントの自動修正と型検査
npm run lint:fix

# テストの実行
npm run test

# 開発サーバーの起動（http://localhost:3000）
npm run dev

# 本番SSG（NUXT_SITE_URLが必須。docs/development/build.mdを参照）
NUXT_SITE_URL=http://localhost:3000 npm run generate

# SSGのプレビュー（http://localhost:3000）
npm run preview
```

### `.reference/`

`.reference/`には、翻訳や開発で参照するリポジトリや資料を配置できます。Gitの管理対象とビルドには含まれず、必須ではありません。

英語版のリポジトリ[secure-coding-standards](https://github.com/cmu-sei/secure-coding-standards)をクローンしておくと、翻訳更新時に[`structure.md`](docs/translation/structure.md)の手順で差分を確認できます。

また、英語版は、Docusではなく、SEIのUIコンポーネント[sei-design-system](https://github.com/cmu-sei/sei-design-system)とNuxtレイヤー[sds-documentation-site](https://github.com/cmu-sei/sds-documentation-site)を使っています。あわせてクローンしておくと、ウェブサイト開発の参考になります。

```bash
# 差分確認のため履歴は取得するが、ファイルの中身は必要になるまで取得しない。
for repo in secure-coding-standards sds-documentation-site sei-design-system; do
  git clone --filter=blob:none "https://github.com/cmu-sei/$repo.git" ".reference/$repo"
done
```

## 翻訳対象

- SEI CERT C Coding Standard：`content/1.sei-cert-c-coding-standard/`
- SEI CERT Oracle Coding Standard for Java：`content/2.sei-cert-oracle-coding-standard-for-java/`

## 依存

- [Nuxt](https://nuxt.com)：フレームワーク
- [Nuxt Content](https://content.nuxt.com/)：Markdownによるコンテンツ管理
- [Docus](https://docus.dev/)：ドキュメントテーマ
- [GitHub Pages](https://docs.github.com/en/pages)：静的サイト生成（SSG）により公開

## 構成

- `.devcontainer/`：環境設定
- `.github/`：GitHubリポジトリのActionsやIssue Templateなどの設定
- `.reference/`：参照用のリポジトリや資料（任意、Git管理外）
- `app/`：Nuxtの設定とカスタムコンポーネント
- `content/`：日本語版の本文
- `docs/`：リポジトリのドキュメント（ウェブサイトには反映されない）
- `modules/`：ローカルのNuxtモジュール
- `public/`：本文とともに公開する画像
- `test/`：テスト

## コントリビューションガイド

[`CONTRIBUTING.md`](CONTRIBUTING.md)と[`SECURITY.md`](SECURITY.md)を参照してください。

## ライセンス

個別に記載がない限り、配置に応じて以下のリンク先のライセンスに従って利用できます。

- `content/1.sei-cert-c-coding-standard/`・`public/images/c/`：[翻訳について](content/1.sei-cert-c-coding-standard/0.front-matter/0.copyright.md)
- `content/2.sei-cert-oracle-coding-standard-for-java/`・`public/images/java/`：[翻訳について](content/2.sei-cert-oracle-coding-standard-for-java/0.front-matter/0.copyright.md)
- 上記以外の部分：[MIT License](LICENSE)

## お問い合わせ

一般社団法人JPCERTコーディネーションセンター（JPCERT/CC）

<https://www.jpcert.or.jp/reference.html>
