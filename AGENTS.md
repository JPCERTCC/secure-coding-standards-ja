# AGENTS.md

このリポジトリで作業するコーディングエージェント向けの指針。重複を避けるため、詳細はそれぞれのドキュメントとコメントを参照する。

作業は「ガイドラインの翻訳」と「ウェブサイトの開発」に分かれる。該当する指針を読んでから着手する。

コードの役割・変更点・実装意図はファイル冒頭とコード内のコメントに書いてあるので、変更前に読み、変更したら合わせて更新する。

## 参照先

- [`README.md`](README.md)：概要、開発環境、リポジトリ構成、ライセンス。
- [`CONTRIBUTING.md`](CONTRIBUTING.md)：IssueとPull Requestの作成方法。
- [`SECURITY.md`](SECURITY.md)：脆弱性報告の対象と方法。
- `docs/`：リポジトリのドキュメント。
  - [`glossary.md`](docs/glossary.md)：プロジェクト全体で使う用語集。
  - `translation/`：翻訳の指針。`content/`のMarkdownであるガイドラインを編集するとき。
    - [`structure.md`](docs/translation/structure.md)：ファイルの配置とメタデータの形式。
    - [`format.md`](docs/translation/format.md)：本文の構成と書き方。
  - `development/`：開発の指針。`app/`、`modules/`、`test/`など、ウェブサイトの実装を編集するとき。
    - [`docus.md`](docs/development/docus.md)：Docusの実装の上書きと表示の方針。
    - [`build.md`](docs/development/build.md)：ビルドと静的サイト生成。
    - [`dependencies.md`](docs/development/dependencies.md)：依存パッケージの更新手順と、依存先の実装に合わせた箇所。
- `.reference/`：英語版とその関連リポジトリなど、参照用の資料。編集禁止。[`.gitignore`](.gitignore)の対象で、内容は環境によって異なる。検索ツールに除外されないよう、パスを指定して検索する。
  - 英語版の関連リポジトリは、英語版の`package-lock.json`で参照されるバージョンになっているか確認する。

## 文章の書き方

ガイドライン、ドキュメント、コメント、警告メッセージが対象。

- 常体（だ・である調）の日本語で書く。
  - 例外：ガイドラインには敬体にする箇所と英語のまま残す箇所がある。[`format.md`](docs/translation/format.md)を参照。
  - 例外：GitHubのウェブUIで特別に表示される[`README.md`](README.md)、[`CONTRIBUTING.md`](CONTRIBUTING.md)、[`SECURITY.md`](SECURITY.md)、`.github/`のテンプレートは敬体にする。[`SECURITY.md`](SECURITY.md)は英語を併記する。コード内のコメントと`.github/workflows/`は常体にする。
- Markdownから内部ファイルへの参照は、コード記法でファイル名を表示し、相対パスの内部リンクにする。
  - 例外：`content/`と`.github/`のMarkdownからの参照、[`README.md`](README.md)のライセンスのリンク。
  - 同じファイルへの参照が続いても毎回リンクにする。
  - 同じ名前のファイルがあって紛らわしいときは、リポジトリルートからのパスを表示する。
  - ディレクトリは末尾に`/`をつけ、indexがないならリンクにしない。
    - `content/`のディレクトリは、indexがあってもリンクにしない。
- `.github/`
  - 相対パスの内部リンクが解決されないため、内部ファイルを参照しない。[`CONTRIBUTING.md`](CONTRIBUTING.md)に書く。
  - テンプレートの記入例や説明はHTMLコメントにする。未記入の欄が空のまま残り、書き忘れに気づける。

## 確認

- ファイルを編集したら`npm run lint:fix`を実行する。
- 実装を変えたら`npm run test`も実行する。
- ウェブサイトの構造に関わる変更は、ビルドが成功しても出力が欠けることがあるため、[`build.md`](docs/development/build.md)の確認手順に従う。
- SSGの時間がかかるが、最終的な出力の確認には`NUXT_SITE_URL=http://localhost:3000 npm run generate`の結果を使う。サブパス配信に関わる変更は、[`build.md`](docs/development/build.md)のとおり[`deploy.yml`](.github/workflows/deploy.yml)と同じ環境変数で確かめる。
