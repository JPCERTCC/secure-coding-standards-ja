// `app/plugins/seo-urls.ts`が補正するcanonical、og:url、alternateを、DocusのuseSeoが作るheadで確かめる。
// プラグインはUnheadやnuxt-agent-discoveryの内部の挙動を前提にしており、
// 更新で前提が変わるとlintもビルドも通ったまま壊れるため、テストで検出する。
// サブパス配信の挙動は、`deploy.yml`と同じNUXT_APP_BASE_URLとNUXT_SITE_URLを渡して実行すると確かめられる。
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { joinURL, withTrailingSlash } from 'ufo'
import { describe, expect, it, onTestFinished, vi, type Mock } from 'vitest'
import { defineComponent } from 'vue'
import seoUrls from '~/plugins/seo-urls'

// テストではsite.urlが空になり、Docusがog:urlを出力しない。
// 本番のNUXT_SITE_URLと同じく、baseURLを含まないURLを渡す。
mockNuxtImport<typeof useSiteConfig>(
  'useSiteConfig',
  original => (...args: Parameters<typeof useSiteConfig>) => ({
    ...original(...args),
    url: new URL(siteUrl()).origin,
  }),
)

const injectHeadMock = mockNuxtImport<typeof injectHead, Mock<typeof injectHead>>(
  'injectHead',
  original => vi.fn(original),
)

// NUXT_SITE_URLやNUXT_APP_BASE_URLを設定したまま実行しても通るよう、プラグインと同じ決め方にする。
function siteUrl() {
  const runtimeConfig = useRuntimeConfig()
  return (
    runtimeConfig.public.agentDiscovery.siteUrl
    || joinURL(useRequestURL().origin, runtimeConfig.app.baseURL)
  )
}

function urls(path: string, rawPath: string) {
  const rawPrefix = useRuntimeConfig().public.agentDiscovery.rawPrefix || '/raw'
  return {
    canonical: withTrailingSlash(joinURL(siteUrl(), path)),
    alternate: joinURL(siteUrl(), rawPrefix, rawPath),
  }
}

function addPrerenderedAlternate(href: string) {
  const link = document.createElement('link')
  link.rel = 'alternate'
  link.type = 'text/markdown'
  link.href = href
  document.head.append(link)
  onTestFinished(() => {
    link.remove()
  })
}

// HTMLLinkElement.hrefは正規化されてトップページの末尾「/」の有無が区別できないため、属性値を比べる。
function canonicalHrefs() {
  return [...document.head.querySelectorAll('link[rel="canonical"]')].map(
    l => l.getAttribute('href'),
  )
}

function ogUrls() {
  return [...document.head.querySelectorAll('meta[property="og:url"]')].map(
    m => m.getAttribute('content'),
  )
}

function alternateHrefs() {
  return [
    ...document.head.querySelectorAll(
      'link[rel="alternate"][type="text/markdown"]',
    ),
  ].map(l => l.getAttribute('href'))
}

async function mountPage(path: string, canonical: string) {
  const wrapper = await mountSuspended(
    defineComponent({
      setup() {
        useSeo({ title: 'title', description: 'description' })
        return () => null
      },
    }),
    { route: path },
  )
  // 次のテストが前のページのheadを見て待機を抜けないよう、消えるまで待つ。
  onTestFinished(async () => {
    wrapper.unmount()
    await vi.waitFor(() => {
      expect(canonicalHrefs()).toEqual([])
    })
  })

  // @unhead/vueはDOMの描画を後回しにする。canonical、og:url、alternateは同じ描画で反映されるため、
  // canonicalが現れるまで待てば、ほかも描画後の状態になっている。
  await vi.waitFor(() => {
    expect(canonicalHrefs()).toEqual([canonical])
  })
  return wrapper
}

describe('seo-urls', () => {
  // 描画前にprerenderのHTMLと同じ要素を置くと、Unheadが重複判定のキーで引き取るため、hydrationを再現できる。
  // canonicalとog:urlは重複判定のキーにhrefやcontentを含まず、書き換えの時機によらず引き取られるため、
  // キーにhrefを含むalternateだけをHTMLに置く。トップページはDocusが補正後と同じhrefを渡すため、ほかのページを使う。
  it('prerenderのHTMLにある補正済みのalternateを引き継ぎ、ページ遷移後に残さない', async () => {
    const foo = urls('/foo/', 'foo.md')
    addPrerenderedAlternate(foo.alternate)

    const page = await mountPage('/foo/', foo.canonical)
    expect(alternateHrefs()).toEqual([foo.alternate])

    // ページの切り替えと同じく、前のページのエントリを破棄してから次のページを描画する。
    page.unmount()
    const bar = urls('/bar/', 'bar.md')
    await mountPage('/bar/', bar.canonical)
    expect(alternateHrefs()).toEqual([bar.alternate])
  })

  // ページのルートはtrailingSlash: "append"で末尾「/」付きになるが、「/」なしでアクセスされても同じURLにする。
  it.each([
    ['/', 'index.md'],
    ['/foo/', 'foo.md'],
    ['/foo', 'foo.md'],
    ['/foo/bar/', 'foo/bar.md'],
  ])('%sのcanonicalとog:urlを末尾「/」付きにし、alternateを%sにする', async (path, rawPath) => {
    const { canonical, alternate } = urls(path, rawPath)
    await mountPage(path, canonical)
    expect(ogUrls()).toEqual([canonical])
    expect(alternateHrefs()).toEqual([alternate])
  })

  it('headにhooksが無ければ、警告して書き換えを諦める', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    onTestFinished(() => {
      warn.mockRestore()
      // 呼ばれずに残った戻り値を、ほかのテストに持ち越さない。
      injectHeadMock.mockReset()
    })
    // プラグインはhooksしか参照しない。
    injectHeadMock.mockReturnValueOnce({} as ReturnType<typeof injectHead>)

    const nuxtApp = useNuxtApp()
    expect(() => nuxtApp.runWithContext(() => seoUrls(nuxtApp))).not.toThrow()
    expect(warn).toHaveBeenCalledWith(
      '[seo-urls] headのhooksが無いため、URLを書き換えない。',
    )
  })
})
