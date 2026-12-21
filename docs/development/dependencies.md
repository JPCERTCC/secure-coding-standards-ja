# 依存関係

npmのパッケージとNode.jsを更新するときの手順と、依存に関わる設定の意図や背景。Dependabotなどが作る更新のPull Requestも、この手順で確かめてからマージする。

## 更新の手順

### npmのパッケージ

- 更新したパッケージを[`package-lock.json`](../../package-lock.json)の差分で確かめる。
- `npm install`や`npm ci`が`ESTRICTALLOWSCRIPTS`で止まったら、`npm install-scripts ls`で一覧を出す。スクリプトの内容と必要性を確かめ、`npm install-scripts approve <pkg>`か`npm install-scripts deny <pkg>`で記録する。
  - 承認はバージョンが固定されるため、更新のたびに確かめ直す。拒否はパッケージ名だけで記録され、更新しても続く。
  - 依存から外れた項目は`npm install-scripts prune`で消す。
- `npm audit`を確認し、`npm audit fix`で直るものは直す。`--force`は使わない。直らないものは、後述の既知のものか確かめる。新たに出たものは依存の経路とコードが動くかを調べて一覧に加え、出なくなったものは一覧から消す。`npm audit fix`でパッケージが変わったら、[`package-lock.json`](../../package-lock.json)の差分を確かめ直す。
- `npm audit signatures`で、インストールしたパッケージのレジストリ署名と来歴を確かめる。
- `npm run lint`と`npm run test`を実行し、[`build.md`](build.md)の「構造を変えたときの確認」に従ってSSGの出力を確かめる。依存先の内部実装が変わると、ビルドが成功しても表示や出力が欠けることがある。
- [`third-party-licenses.ts`](../../modules/third-party-licenses.ts)がビルドを止めたら、エラーメッセージに従って`LICENSES`か`CUSTOM_ICONS`を更新する。止める条件はファイル冒頭のコメントを参照。
  - バージョンが変わった項目は、`url`を新しいバージョンのコミットに向け、本文の変化を確かめてから`version`と`sha256`を更新する。SHA-256は`curl -fsSL <url> | sha256sum`で求める。
  - `CUSTOM_ICONS`に加えるアイコンは、提供元のライセンスを確かめてから登録する。
- 更新したパッケージごとに`DEPENDS(`を検索し（後述）、それぞれのコメントに従って動作を確かめる。依存先で直ったら外すと書かれた回避策は、確認して対応する。
  - 依存先からコピーした実装は、出典のURLが指すコミットと新しいバージョンの差分を確かめ、反映してからURLを新しいバージョンのコミットに向ける（[`docus.md`](docus.md)の「コンポーネントの上書き」を参照）。
- 後述の「`package.json`」と「インストールスクリプト」に書いた、[`package.json`](../../package.json)の設定を外す条件と、拒否しているインストールスクリプトが必要になる条件を確かめる。

### Node.js

- [`devcontainer.json`](../../.devcontainer/devcontainer.json)のイメージ、[`.nvmrc`](../../.nvmrc)のバージョン、[`package.json`](../../package.json)の`@types/node`のバージョンを揃えて更新し、「npmのパッケージ」の手順で確かめる。
- npmはNode.jsに同梱されたものを使うため、メジャーバージョンを上げるとnpmの挙動も変わることがある。同梱されるnpmのバージョンを確かめる。

## `DEPENDS(...)`

依存先の内部実装や不具合に合わせたコードには、コメントの先頭に`DEPENDS(<パッケージ名>):`を付け、更新時の確認事項や外す条件を続けて書く。上書きしたコンポーネントのようにファイル全体が依存するものは冒頭のコメントにまとめ、個別に外せる回避策はそれぞれに付ける。

- 括弧の中には、[`package-lock.json`](../../package-lock.json)に載っているnpmのパッケージ名を書き、複数なら「, 」で区切る。Docus経由で入るパッケージも多いため、直接の依存かどうかは問わない。
- バージョンやIssue番号は括弧に入れず、本文に書く。

```sh
# すべて
git grep -n "DEPENDS(" -- ':!docs/'
# パッケージごと。名前の一部（@nuxt/uiの中のnuxtなど）に一致しないよう、区切りまで含める。
git grep -nE "DEPENDS\(([^)]*, )?@nuxt/ui[,)]" -- ':!docs/'
```

## `package.json`

JSONにはコメントを書けないため、設定の理由と外す条件をここにまとめる。

- `overrides`で、mdclintのピア依存のeslintを`devDependencies`の指定と同じバージョンにしている。mdclint 0.1.2はピア依存を`^8.57.0 || ^9.0.0`としているが、CLIはeslintを読み込まないため、eslint 10でも動く。`@nuxt/eslint-config`が依存する`@eslint/js`と`eslint-plugin-unicorn`がeslint 10を要求するため、eslintは9に下げられない。ピア依存がeslint 10に広げられたら外す。
- `scripts`の`preview`には`nuxt preview`を使わない。`@nuxt/cli` 4.0.1以降は、`nuxt generate`が出力する`.output/nitro.json`のpresetが`static`でも`node-server`として扱い、存在しない`server/index.mjs`を起動して失敗する。代わりに、`nitro.json`の`commands.preview`と同じ`serve`を`devDependencies`に入れて使う。`nuxt preview`で静的出力を配信できるようになったら戻す。
- `allowScripts`で、依存パッケージのインストールスクリプトを承認か拒否している。理由は後述。
- `devDependencies`のtypescriptは6.0系に留める。typescript-eslintがピア依存を`<6.1.0`としているため。typescript-eslintがピア依存を広げたら、その範囲まで上げる。TypeScript 7は、さらに`typescript/lib/tsc`などの従来のコンパイラAPIを公開しておらず、`nuxt typecheck`が使うvue-tscがこれを読み込むため、vue-tscの対応も待つ。
- `engines`は、パッケージを利用する側に動作環境を示すためのもので、このリポジトリでは書かない。

## インストールスクリプト

依存パッケージのインストールスクリプトは原則として拒否し、必要なものだけ内容を確かめて承認する。ビルドやテストで読み込まれないパッケージのコードも含め、`npm install`と`npm ci`の時点で実行されることを防ぐ。

[`.npmrc`](../../.npmrc)の`strict-allow-scripts`で、[`package.json`](../../package.json)の`allowScripts`にないスクリプトがあれば`npm install`と`npm ci`を失敗させる。設定がないと、未承認のスクリプトがあっても警告を出してインストールは成功する。承認したパッケージも更新のたびに未承認に戻るため、失敗させて見落とさないようにする。

拒否しているパッケージは以下の通り。拒否した状態でリント、テスト、SSGが成功する。

- better-sqlite3：Docusが`content.experimental.sqliteConnector`を`'native'`にしているため、Nuxt ContentはNode.jsの`node:sqlite`を使う。Docusがこの設定を変えたら必要になる。
- fsevents：macOSでだけインストールされ、Dev Container（Linux）では一覧に出ない。インストールスクリプトはネイティブモジュールを`node-gyp`でビルドし直すもので、パッケージにビルド済みのものが含まれる。拒否しないと、macOSで直接`npm install`したときに失敗する。
- esbuild：バイナリを直接呼ぶための最適化で、なくてもプラットフォーム別のパッケージのバイナリが使われる。
- vue-demi：Vueのバージョンに合わせて`lib/`を切り替えるが、デフォルトがVue 3向けになっている。

## npm audit

`npm audit fix --force`は、上位のパッケージを古いメジャーバージョンに戻すため使わない。以下は上位のパッケージが脆弱なバージョンの範囲を指定しているもので、`overrides`で上げずに依存先の更新を待つ。いずれもクライアント向けの出力には含まれない。

- tinypool：`eslint-plugin-format` 2.0.1が`oxfmt@^0.35.0`を、`oxfmt`が`tinypool@2.1.0`を指定している。`@nuxt/eslint-config`は整形に`oxfmt`を使わないため、tinypoolのコードは動かない。
- zod：`@nuxt/content` 3.17.0が`zod@^3.25.76`を指定しており、修正された3.x系のリリースはない。ビルド時に`content/`を検証するために使われ、外部からの入力は扱わない。
- minimatch：`js-beautify` 2.0.3が依存する`editorconfig` 3.0.2と、`archiver` 8.0.0が依存する`readdir-glob` 3.0.0が、修正前の10.x系を指定している。どちらも修正されたバージョンに依存する新しいメジャーバージョンが出ているが、上位のパッケージが追従していない。テストとビルドでだけ使われる。
- glob：`js-beautify` 2.0.3が`glob@^13.0.6`を指定しており、修正された13.x系のリリースはない。js-beautifyのCLIでだけ使われ、`@vue/test-utils`はjs-beautifyを同梱しているため、globのコードは動かない。
- tar：`@vercel/nft`が依存する`@mapbox/node-pre-gyp` 2.0.3が`tar@^7.4.0`を指定しており、修正は8.x系にしかない。tarはnode-pre-gypの`install`などのコマンドでだけ読み込まれ、`@vercel/nft`はバイナリの場所を調べる関数しか使わないため、tarのコードは動かない。
