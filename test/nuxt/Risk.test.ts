// `:risk`の表示と警告を、MDCのパーサーとNuxt UIのProseコンポーネントを通して確かめる。
// 書き方の規則は`docs/translation/format.md`に従う。
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { ContentRenderer } from '#components'
import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import type { Component } from 'vue'

// Nuxt Contentは`content/`で使われているコンポーネントだけを一覧に取り込み、
// 一覧にないタグはコンポーネントにならず、未知の要素として描画される。コンテンツに依存しないよう一覧に足す。
// ContentRendererの`components`で渡すと、本番と違う経路でコンポーネントを解決する。
vi.mock('#content/components', async (importOriginal) => {
  const original = await importOriginal<typeof import('#content/components')>()
  return {
    ...original,
    localComponents: [...original.localComponents, 'Risk'],
    localComponentLoaders: {
      ...original.localComponentLoaders,
      // 型情報を使うESLintのルールは`.vue`の型を解決できないため、型を明示する。
      Risk: () =>
        import('~/components/content/Risk.vue').then(
          (m: { default: Component }) => m.default,
        ),
    },
  }
})

/**
 * MarkdownをContentRendererで描画し、`[Risk]`の警告を集める。
 */
async function render(markdown: string) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const ast = await parseMarkdown(markdown)
  const wrapper = await mountSuspended(ContentRenderer, {
    props: { value: ast },
  })
  return { wrapper, warn, warnings: riskWarnings(warn), all: messages(warn) }
}

function messages(warn: MockInstance<typeof console.warn>) {
  return warn.mock.calls.map(args => String(args[0]))
}

function riskWarnings(warn: MockInstance<typeof console.warn>) {
  return messages(warn).filter(message => message.startsWith('[Risk]'))
}

// 色が付いていないことを確かめるため、どの色のクラスもないことを見る。
function colorClasses(classes: string[]) {
  return classes.filter(name =>
    ['text-success', 'text-warning', 'text-error'].includes(name),
  )
}

function cell(content: string) {
  return `| 優先度 |\n| - |\n| ${content} |\n`
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('正しい書き方', () => {
  it.each([
    ['P1', 'text-success'],
    ['P2', 'text-success'],
    ['P3', 'text-success'],
    ['P4', 'text-success'],
    ['L3', 'text-success'],
    ['P6', 'text-warning'],
    ['P8', 'text-warning'],
    ['P9', 'text-warning'],
    ['L2', 'text-warning'],
    ['P12', 'text-error'],
    ['P18', 'text-error'],
    ['P27', 'text-error'],
    ['L1', 'text-error'],
  ])('%sを%sの太字で表示する', async (value, colorClass) => {
    const { wrapper, warnings } = await render(cell(`:risk[${value}]`))
    const strong = wrapper.get('td strong')
    expect(strong.text()).toBe(value)
    expect(colorClasses(strong.classes())).toEqual([colorClass])
    expect(warnings).toEqual([])
  })

  // 描画関数の外でスロットを呼ぶと、Vueが`[Vue warn]`を出す。
  it('Vueの警告を出さない', async () => {
    const { all } = await render(cell(':risk[**P4**]'))
    expect(all.filter(message => !message.startsWith('[Risk]'))).toEqual([])
  })
})

describe('誤った書き方', () => {
  it('英語版にない値は色を付けずに表示して警告する', async () => {
    const { wrapper, warnings } = await render(cell(':risk[P5]'))
    const strong = wrapper.get('td strong')
    expect(strong.text()).toBe('P5')
    expect(colorClasses(strong.classes())).toEqual([])
    expect(warnings).toEqual([
      '[Risk] 優先度またはレベルの値が不正："P5"（/）',
    ])
  })

  // 色の対応表のプロトタイプにあるプロパティを値として扱わない。
  it('Objectのプロパティ名も英語版にない値として警告する', async () => {
    const { wrapper, warnings } = await render(cell(':risk[constructor]'))
    const strong = wrapper.get('td strong')
    expect(colorClasses(strong.classes())).toEqual([])
    expect(warnings).toEqual([
      '[Risk] 優先度またはレベルの値が不正："constructor"（/）',
    ])
  })

  it('複数の誤りはすべて警告する', async () => {
    const { warnings } = await render(cell(':risk[**P5**]'))
    expect(warnings).toEqual([
      '[Risk] 太字などの書式を付けない（:risk[P5]）（/）',
      '[Risk] 優先度またはレベルの値が不正："P5"（/）',
    ])
  })

  // 太字は要素、入れ子はコンポーネントとして、それぞれ別の経路で文字列を取り出す。
  it.each([
    ['スロット内の太字は外して', ':risk[**P4**]'],
    ['入れ子にすると内側の値を', ':risk[:risk[P4]]'],
  ])('%s表示し、警告する', async (_, markdown) => {
    const { wrapper, warnings } = await render(cell(markdown))
    const strong = wrapper.get('td strong')
    expect(strong.text()).toBe('P4')
    expect(strong.classes()).toContain('text-success')
    expect(strong.find('strong').exists()).toBe(false)
    expect(warnings).toEqual([
      '[Risk] 太字などの書式を付けない（:risk[P4]）（/）',
    ])
  })

  it('属性は出力せずに警告する', async () => {
    const { wrapper, warnings } = await render(cell(':risk[P4]{v="P12"}'))
    const strong = wrapper.get('td strong')
    expect(strong.attributes('v')).toBeUndefined()
    expect(strong.classes()).toContain('text-success')
    expect(warnings).toEqual(['[Risk] 属性を付けない：P4 {"v":"P12"}（/）'])
  })

  it('クラスは色のクラスに混ぜずに警告する', async () => {
    const { wrapper, warnings } = await render(cell(':risk[P4]{.foo}'))
    const strong = wrapper.get('td strong')
    expect(strong.classes()).not.toContain('foo')
    expect(strong.classes()).toContain('text-success')
    expect(warnings).toEqual([
      '[Risk] 属性を付けない：P4 {"class":"foo"}（/）',
    ])
  })

  // 末尾の空白はMDCのパーサーが取り除くため、警告に出るのは先頭の空白だけになる。
  it('前後の空白は外して表示し、警告する', async () => {
    const { wrapper, warnings } = await render(cell(':risk[ P4 ]'))
    const strong = wrapper.get('td strong')
    expect(strong.text()).toBe('P4')
    expect(strong.classes()).toContain('text-success')
    expect(warnings).toEqual(['[Risk] 前後に空白を入れない：" P4"（/）'])
  })

  // `[P4]`はMDCのspan記法として解釈され、角括弧は表示されない。
  it('直前に空白がなければコンポーネントにならず、警告しない', async () => {
    const { wrapper, warnings } = await render(cell('優先度:risk[P4]'))
    const td = wrapper.get('td')
    expect(td.text()).toBe('優先度:riskP4')
    expect(td.find('strong').exists()).toBe(false)
    expect(warnings).toEqual([])
  })
})

// ContentRendererはコンテンツが変わってもインスタンスを使い回すため、描画し直したときの値と警告を確かめる。
describe('コンテンツの更新', () => {
  it('内容が変わると表示と警告が追従する', async () => {
    const { wrapper, warn } = await render(cell(':risk[P4]'))
    // spyを付け直しても同じspyが返り、記録は消えない。更新後の警告だけを見るため消す。
    warn.mockClear()
    await wrapper.setProps({ value: await parseMarkdown(cell(':risk[P5]')) })
    await flushPromises()
    const strong = wrapper.get('td strong')
    expect(strong.text()).toBe('P5')
    expect(colorClasses(strong.classes())).toEqual([])
    expect(riskWarnings(warn)).toEqual([
      '[Risk] 優先度またはレベルの値が不正："P5"（/）',
    ])
  })

  it('同じ内容で描画し直しても警告を繰り返さない', async () => {
    const { wrapper, warn } = await render(cell(':risk[P5]'))
    warn.mockClear()
    await wrapper.setProps({ value: await parseMarkdown(cell(':risk[P5]')) })
    await flushPromises()
    expect(wrapper.get('td strong').text()).toBe('P5')
    expect(riskWarnings(warn)).toEqual([])
  })
})
