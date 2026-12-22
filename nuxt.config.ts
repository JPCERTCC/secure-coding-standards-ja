import { joinURL, withoutTrailingSlash } from 'ufo'

// 設定に使うため、Nuxtのランタイム設定ではなく環境変数を直接読む。
// deploy.ymlがnpm run generateに渡す。
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
// site.urlがないと@nuxtjs/sitemapにビルドを止められるため、ローカルでは環境変数なしでも生成できるよう値を補う。
// GitHub Actionsでは補わず、設定されていない場合に気づけるようにする。
const siteURL = process.env.NUXT_SITE_URL || (process.env.GITHUB_ACTIONS ? undefined : 'http://localhost:3000')
const isSubpath = baseURL !== '/'
const faviconURL = process.env.FAVICON_URL

export default defineNuxtConfig({
  extends: ['docus'],
  modules: ['@nuxt/eslint'],
  site: {
    // DEPENDS(docus): Docusは環境変数のURLをhttpsに変えるが、ここに書いた値はそのまま使う。
    // httpのURLで生成したとき、モジュールによってhttpとhttpsが混ざらないようにする。
    url: siteURL,
    // HTMLのtitleタグなどに反映される。
    name: 'SEI CERTコーディングスタンダード',
    // sitemap.xmlのURLを、canonicalと同じく末尾「/」付きにする。
    trailingSlash: true,
  },
  content: {
    build: {
      markdown: {
        highlight: {
          // コードブロックのシンタックスハイライト対象言語。
          // Docusのデフォルトでは含まれていないため追加。
          langs: ['c', 'cpp', 'java', 'sql'],
        },
      },
    },
  },
  appConfig: {
    header: {
      logo: {
        // DEPENDS(docus): node_modules/docus/app/app.vueはfaviconのパスにbaseURLを付けない。
        favicon: faviconURL || joinURL(baseURL, 'favicon.ico'),
      },
    },
  },
  experimental: {
    defaults: {
      nuxtLink: {
        // 内部リンクのURLを末尾「/」付きで統一する。
        // 内部リンクに表記ゆれがあっても、foo.htmlとfoo/index.htmlが二重に出力されなくなる。
        // GitHub Pagesはfoo.htmlがなければ/fooを/foo/へ301でリダイレクトする。
        // 英語版も公開URLはこの301で「/」付きになるが、リンクは「/」なしが多い。
        trailingSlash: 'append',
      },
    },
  },
  typescript: {
    // Nuxtのtsconfigに含まれない設定ファイルも、型検査と型情報を使うESLintのルールの対象にする。
    nodeTsConfig: {
      include: ['../vitest.config.mts'],
    },
  },
  hooks: {
    'app:templates'(app) {
      // DEPENDS(@nuxt/content): Nuxt Contentが生成するcontent/components.tsは、pickExportの引数に型がなく、
      // 型検査でnoImplicitAnyのエラーになる。nuxt/contentの#3704で入り、3.17.0で未修正。直ったら外す。
      // 生成物は直せないため、このファイルだけ型検査から外す。
      const template = app.templates.find(t => t.filename === 'content/components.ts')
      const getContents = template?.getContents
      if (!template || !getContents) return
      const directive = '// @ts-nocheck\n'
      template.getContents = async (data) => {
        const contents = await getContents(data)
        return contents.startsWith(directive) ? contents : directive + contents
      }
    },
  },
  agentDiscovery: { discovery: { apiCatalog: false } },
  eslint: {
    config: {
      // フォーマットもESLintで行う。
      stylistic: true,
      // stylisticが対象にしないCSSなどを、eslint-plugin-format経由のPrettierで整形する。Markdownは対象外。
      formatters: true,
      // 型情報を使うルールを有効化する。型は.nuxt/から読むため、古いと誤検知が出る。
      typescript: {
        tsconfigPath: './tsconfig.json',
      },
    },
  },
  image: {
    // DEPENDS(@nuxt/image, @nuxt/ui): 画像の最適化（@nuxt/imageのipx）を使わず、public/の画像をそのまま配信する。
    // Nuxt UIのProseImgがsrcにbaseURLを付け、ipxがさらにbaseURLを付けるため、
    // サブパス配信時にURLが二重（/base/_ipx/_/base/images/...）になって404になる。
    // 本文の画像は原文由来のスクリーンショットで変形も不要なため、最適化を外す。
    provider: 'none',
  },
  // DEPENDS(nuxt-llms, docus): nuxt-llmsはllms.txtのリンクをdomainとの連結で作り、Docusはdomainをsite.urlで埋めるため、サブパスが欠ける。
  // 末尾「/」が残ると//llms-full.txtになる。
  llms: siteURL
    ? { domain: withoutTrailingSlash(joinURL(siteURL, baseURL)) }
    : {},
  // DEPENDS(@nuxtjs/mcp-toolkit, nuxt-agent-discovery): 静的出力には/mcpもapi-catalogもないため、llms-full.txtなどに載せない。
  mcp: { enabled: false },
  // DEPENDS(@nuxtjs/robots): @nuxtjs/robotsはbaseURLがサブパスだとrobots.txtを生成せず、ビルドのたびにERRORを出す。
  robots: isSubpath ? { robotsTxt: false } : {},
})
