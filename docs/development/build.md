# ビルドと静的サイト生成

コマンドと開発環境は[`README.md`](../../README.md)を参照。

## 環境の違い

サードパーティライセンス（`_nuxt/third-party-licenses.txt`）は`npm run dev`では存在せず、フッターのリンクが404になる。

独自コンポーネントの警告は、本番のクライアントには出さない。[`warning.ts`](../../app/utils/warning.ts)を参照。

`NUXT_APP_BASE_URL`は、GitHub PagesのProject Siteがリポジトリ名のサブパスで配信されるため、[`deploy.yml`](../../.github/workflows/deploy.yml)で設定する。`npm run preview`がサブパス配信できないため、プレビュー用のビルドでは設定しない。`robots.txt`の有無、favicon、`og:url`、alternate、`llms.txt`、画像のURLなどが異なるため、これらに関わる変更は、`NUXT_APP_BASE_URL`を設定して`npm run generate`を実行し、プレビュー以外の手段で確かめる。

`NUXT_SITE_URL`は、[`deploy.yml`](../../.github/workflows/deploy.yml)で設定する。`@nuxtjs/sitemap`が`site.url`を必須としているため、ローカルで未設定なら[`nuxt.config.ts`](../../nuxt.config.ts)で補う。nuxt-site-configが`localhost`に警告を出すが、ローカルなら問題ない。

`NUXT_PUBLIC_SITE_URL`は、nuxt-site-configとDocusには反映されるが、[`nuxt.config.ts`](../../nuxt.config.ts)には反映されないため、設定しない。

faviconはJPCERT/CCのアイコンのためリポジトリに置かず、リポジトリ変数`FAVICON_URL`で指定する。[`deploy.yml`](../../.github/workflows/deploy.yml)で環境変数に反映し、[`nuxt.config.ts`](../../nuxt.config.ts)でHTMLに埋め込む。ローカルでは`public/favicon.ico`でも動作確認できる。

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

## 自動生成されるファイル

- [`.nuxtrc`](../../.nuxtrc)：Nuxtのモジュールのうち、インストール時や更新時の処理があるものについて、実行済みのバージョンが`setups`に記録される。現在の対象は`@nuxt/test-utils`だけで、`npm run test`がNuxtを起動するときに更新される。
