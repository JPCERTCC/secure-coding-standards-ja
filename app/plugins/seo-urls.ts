// headに出力されるURLを、静的出力とサブパス配信に合わせて直す。
// DEPENDS(unhead): Unheadのフックでタグを書き換える。各フックを選んだ理由はコメントを参照。
// このファイルのDEPENDSにあるパッケージを更新したら、test/nuxt/seo-urls.test.tsとSSGの出力で、URLが補正されているか確かめる。
// prerenderのHTMLだけでなく、ブラウザがhydrationやページ遷移でheadを描き直すときにも効かせる。
// クライアントで動かさないと、補正前の値でDOMが上書きされ、HTMLとDOMでcanonicalが食い違う。
import {
  joinURL,
  parseURL,
  withoutBase,
  withTrailingSlash,
  withoutTrailingSlash,
} from 'ufo'

export default defineNuxtPlugin(() => {
  const head = injectHead()
  const runtimeConfig = useRuntimeConfig()
  const agentDiscovery = runtimeConfig.public.agentDiscovery
  const rawPrefix = agentDiscovery.rawPrefix || '/raw'
  // DEPENDS(nuxt-agent-discovery): useCanonicalと同じ決め方。siteUrlにはnuxt-agent-discoveryがbaseURLを足している。
  // rawPrefixの既定値もnuxt-agent-discoveryとDocusに合わせている。
  const siteUrl
    = agentDiscovery.siteUrl
      || joinURL(useRequestURL().origin, runtimeConfig.app.baseURL)

  // Unheadの型ではundefinedになりうるが、Nuxtが作るheadはサーバーでもクライアントでもhooksを持つ。
  // 無ければ書き換えずに描画を続け、SSGのログで気づけるよう警告する。
  // 例外を投げると全ページが500になり、ビルドは成功したまま出力が欠ける。
  if (!head.hooks) {
    if (shouldWarn) {
      console.warn('[seo-urls] headのhooksが無いため、URLを書き換えない。')
    }
    return
  }

  // DEPENDS(docus, nuxt-agent-discovery): DocusのuseSeoは、トップページ以外では、
  // ページのURLに.mdを付けたURLを、nuxt-agent-discoveryのuseCanonicalにMarkdown版のalternateとして渡す。
  // このURLはnuxt-agent-discoveryがサーバー側で<rawPrefix>/foo.mdに振り分ける前提のため、静的出力には存在しない。
  // 静的出力にある<rawPrefix>/foo.mdに向ける。Docusが<rawPrefix>のURLを渡すようになったら外す。
  // alternateはhrefが重複判定のキーに入り、キーはentries:normalizeの直後に作られる。
  // tags:resolveで書き換えると、hydration時にHTMLの要素と対応づかず、同じリンクが二重に追加される。
  // useCanonicalはcanonicalとalternateを同じエントリに入れるため、エントリ内のcanonicalからパスを取り出す。
  head.hooks.hook('entries:normalize', ({ tags }) => {
    const href = tags.find(t => t.tag === 'link' && t.props.rel === 'canonical')?.props.href
    if (!href) return
    // プラグインのuseRouteはページの描画が終わるまで前のページを指すため、
    // ページのルートから作られたcanonicalを使う。
    const path = withoutTrailingSlash(
      withoutBase(parseURL(href).pathname, runtimeConfig.app.baseURL),
    )
    const rawPath = path === '/' ? '/index.md' : `${path}.md`
    for (const t of tags) {
      if (
        t.tag === 'link'
        && t.props.rel === 'alternate'
        && t.props.type === 'text/markdown'
      ) {
        t.props.href = joinURL(siteUrl, rawPrefix, rawPath)
      }
    }
  })

  // canonicalとog:urlのキーはhrefやcontentを含まないため、ほかのモジュールが直した後の値を使える。
  head.hooks.hook('tags:resolve', ({ tags }) => {
    const canonicalTag = tags.find(t => t.tag === 'link' && t.props.rel === 'canonical')
    if (!canonicalTag?.props.href) return
    // DEPENDS(nuxt-agent-discovery): useCanonicalはsiteUrlとroute.pathをufoのjoinURLで連結し、
    // トップページではroute.pathの「/」が落ちて末尾「/」が付かない。
    // ほかのページは、内部リンクがtrailingSlash: "append"でroute.pathが「/」付きになっている。
    // useCanonicalがトップページにも末尾「/」を付けるようになったら外す。
    canonicalTag.props.href = withTrailingSlash(canonicalTag.props.href, true)
    // DEPENDS(docus, nuxt-agent-discovery): useSeoはog:urlをsite.urlとroute.pathの連結で作る。
    // nuxt-agent-discoveryがbaseURLを足すのは自身のsiteUrlだけで、site.urlには含まれないため、サブパスが欠ける。
    // canonicalと同じ値にする。Docusがcanonicalと同じURLをog:urlに使うようになったら外す。
    for (const t of tags) {
      if (t.tag === 'meta' && t.props.property === 'og:url') {
        t.props.content = canonicalTag.props.href
      }
    }
  })
})
