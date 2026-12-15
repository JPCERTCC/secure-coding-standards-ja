# ビルドと静的サイト生成

コマンドと開発環境は[`README.md`](../../README.md)を参照。

## ローカルでのSSG

`@nuxtjs/sitemap`は`/sitemap.xml`の生成に`site.url`を必須とし、`NUXT_SITE_URL`がないとビルドを止める。GitHub Actionsでは[`deploy.yml`](../../.github/workflows/deploy.yml)が渡す。

- `NUXT_SITE_URL=http://localhost:3000`は出力を確認するためだけの値で、nuxt-site-configが警告する。
- URLは`NUXT_SITE_URL`だけで渡す。[`nuxt.config.ts`](../../nuxt.config.ts)が読まないため、`NUXT_PUBLIC_SITE_URL`は使わない。nuxt-site-configとDocusは読むため、両方を違う値で渡すと、モジュールによって使われるURLが食い違う。
- ルートで配信する前提になり、サブパス配信の挙動は再現しない。faviconや`og:url`、alternate、`llms.txt`などサブパスに関わる変更は、[`deploy.yml`](../../.github/workflows/deploy.yml)と同じ環境変数を渡して確かめる。`NUXT_APP_BASE_URL`は`/<リポジトリ名>/`、`NUXT_SITE_URL`は`https://<オーナー>.github.io`になる。サブパスのため`robots.txt`は出力されない。
- faviconはJPCERT/CCのアイコンのためリポジトリに置かず、[`deploy.yml`](../../.github/workflows/deploy.yml)がリポジトリ変数`FAVICON_URL`を環境変数で渡し、そのURLをHTMLに埋め込む。`FAVICON_URL`がなければ`public/favicon.ico`を指すため、ローカル実行では任意の画像を置いて動作確認できる。

## ページの発見

Docusはprerenderを`crawlLinks: true`で動かすため、出力されるのはリンクを辿って発見されたページに限られる。どこからもリンクされないページは出力されない。

`navigation: false`のページはサイドメニューにも親階層の一覧にも出ないため、[`sitemap.md`](../../content/sitemap.md)が確実なリンク元になる。`/sitemap/`へのリンクは全ページのフッター（[`AppFooterLeft.vue`](../../app/components/AppFooterLeft.vue)）に置いてあり、この連鎖のどこかが切れると出力が欠ける。

- [`SiteMap.vue`](../../app/components/content/SiteMap.vue)が`useAsyncData`を`await`しているのは、SSR時点のHTMLにリンクを出力するため。クライアント側でしか値が入らない書き方にはしない。
- prerenderは`failOnError: false`のため、ページの取得に失敗してもビルドは成功する。警告は出るが止まらない。

検索エンジン向けの`/sitemap.xml`はDocusが別に生成しており、`navigation: false`のページも含むが、prerenderのページ発見には使われていない。`/sitemap/`の代わりにはならない。

## 構造を変えたときの確認

`content/`のファイルを追加・移動したとき、`navigation: false`を変えたとき、サイトマップやフッターに手を入れたときは、`npm run generate`の出力を確認する。

- コンソールに`[SiteMap]`などの警告が出ていないか。
- 出力されたHTMLの数が`content/`のMarkdownの数と釣り合っているか。`find .output/public -name "*.html" | wc -l`と`find content -name "*.md" | wc -l`を比べる。`200.html`と`404.html`の2件だけ多くなる。
- 個別のページが出力されているか。trailingSlashを`append`にしているため、`foo.html`ではなく`foo/index.html`として出力される。
- `/sitemap.xml`のURLと出力されたHTMLのパスを比べ、`200.html`と`404.html`以外に差分がないか確認する。

## 開発サーバーとの差異

- サードパーティライセンス（`_nuxt/third-party-licenses.txt`）は[`third-party-licenses.ts`](../../modules/third-party-licenses.ts)がクライアント向けのビルド時に生成するため、`npm run dev`では存在せず、フッターのリンクが404になる。
- 入力の誤りを知らせるコンソール警告は、本番のクライアントには出さない。判定は[`warning.ts`](../../app/utils/warning.ts)の`shouldWarn`で行う。

## 自動生成されるファイル

- [`.nuxtrc`](../../.nuxtrc)：Nuxtのモジュールのうち、インストール時や更新時の処理があるものについて、実行済みのバージョンが`setups`に記録される。現在の対象は`@nuxt/test-utils`だけで、`npm run test`がNuxtを起動するときに更新される。
