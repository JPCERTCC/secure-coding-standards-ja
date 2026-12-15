<!--
リスク評価の表のセルに`:risk[P2]`のように書くと、
優先度（P1〜P27）とレベル（L1〜L3）の値を、
危険度に応じた色の太字で表示するMDCコンポーネント。
使い方は`docs/translation/format.md`を参照。

英語版は`<span style="color: #27ae60;">**P2**</span>`のように
インラインHTMLで色付けしているが、
日本語版は本文に値だけを書き、色と太字はこのコンポーネントが決める。

値は属性ではなくスロットで受け取る。
raw MarkdownやLLM向けの出力ではコンポーネントが描画されないため、
属性に入れると値が失われる。

スロットに太字などの要素や前後の空白が入っていても値だけを取り出して表示するが、
表記ゆれを直せるよう警告する。
英語版にない値は色を付けずに表示する。
色の対応と値の種類は英語版の算出方法に従う。
https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/front-matter/introduction/how-this-coding-standard-is-organized/
-->
<script lang="ts">
// setupの状態を使わないものは、インスタンスごとに作り直さないようこちらに置く。
import { Comment, Text, type Slots, type VNode } from 'vue'

// 優先度とレベルの値に対する色。優先度1〜4がL3、6〜9がL2、12〜27がL1。
// 優先度は深刻度・可能性・修正コスト（各1〜3）の積のため、この10種のみ。
// スロットの文字列で引くため、`constructor`などプロトタイプのキーに当たらないMapにする。
const RISK_CLASSES = new Map([
  ['L3', 'text-success'],
  ['P1', 'text-success'],
  ['P2', 'text-success'],
  ['P3', 'text-success'],
  ['P4', 'text-success'],
  ['L2', 'text-warning'],
  ['P6', 'text-warning'],
  ['P8', 'text-warning'],
  ['P9', 'text-warning'],
  ['L1', 'text-error'],
  ['P12', 'text-error'],
  ['P18', 'text-error'],
  ['P27', 'text-error'],
])

/**
 * スロットの内容の文字列を取り出して`state.text`に連結する。
 * 要素が見つかれば、正規形でないものとして`state.plain`をfalseにする。
 */
function collect(nodes: unknown, state: { text: string, plain: boolean }) {
  if (typeof nodes === 'string' || typeof nodes === 'number') {
    state.text += String(nodes)
    return
  }
  if (Array.isArray(nodes)) {
    nodes.forEach((node) => {
      collect(node, state)
    })
    return
  }
  if (!nodes || typeof nodes !== 'object') {
    return
  }
  const vnode = nodes as VNode
  // コメントのchildrenはコメントの文字列のため、値に混ぜない。
  // MarkdownのHTMLコメントはMDCのパーサーが取り除くので、Vueからスロットを渡したときの備え。
  if (vnode.type === Comment) {
    return
  }
  if (vnode.type !== Text) {
    state.plain = false
  }
  // `:risk[**P2**]`や`:risk[:risk[P2]]`のように要素が入ると、文字列は子の中に入れ子になる。
  const children = vnode.children
  // コンポーネントの場合、子はスロットの集まりとして入っている。
  if (children && !Array.isArray(children) && typeof children === 'object') {
    const slot = (children as Slots).default
    if (typeof slot === 'function') {
      collect(slot(), state)
    }
    return
  }
  collect(children, state)
}
</script>

<script setup lang="ts">
// `:risk[P2]{v="P12"}`のような属性は受け付けない。strongに渡すと意図しない属性が出力される。
defineOptions({ inheritAttrs: false })

const slots = defineSlots<{ default?: () => VNode[] }>()
// どちらも警告にしか使わない。本番のクライアントでは呼び出しごと取り除かれる。
// パスはここで取り出しておく。computedの中でルートを読むと、
// ハッシュの変更など同じページ内の移動でも求め直して警告を繰り返す。
// ページのパスがキャッシュキーに含まれ、コンポーネントが作り直されるため、パスは古くならない。
const attrs = shouldWarn ? useAttrs() : undefined
const path = shouldWarn ? useRoute().path : undefined

/** 正規形の`:risk[P2]`でなければ、その理由ごとに警告する。 */
function validate(
  state: { text: string, plain: boolean },
  value: string,
  colorClass: string | undefined,
) {
  const warn = (message: string) => {
    console.warn(`[Risk] ${message}（${path ?? ''}）`)
  }

  if (attrs && Object.keys(attrs).length > 0) {
    warn(`属性を付けない：${value} ${JSON.stringify(attrs)}`)
  }
  if (!state.plain) {
    warn(`太字などの書式を付けない（:risk[${value}]）`)
  }
  if (value !== state.text) {
    warn(`前後に空白を入れない：${JSON.stringify(state.text)}`)
  }
  if (!colorClass) {
    warn(`優先度またはレベルの値が不正：${JSON.stringify(value)}`)
  }
}

let lastWarned: string | undefined

// テンプレートから読むことで描画中にスロットを呼ぶ。
// スロットはリアクティブでなく、親が描画し直すたびに渡し直されるため、
// 描画の前にrerenderCountを増やして求め直させる。Nuxt UIのProseコンポーネントと同じ方法。
const rerenderCount = ref(1)
const risk = computed(() => {
  const _ = rerenderCount.value
  const state = { text: '', plain: true }
  collect(slots.default?.(), state)
  const value = state.text.trim()
  const colorClass = RISK_CLASSES.get(value)
  if (shouldWarn) {
    const key = JSON.stringify([state, attrs])
    // computedの中で警告するため、描画し直しても同じ内容なら繰り返さない。
    if (key !== lastWarned) {
      lastWarned = key
      validate(state, value, colorClass)
    }
  }
  return { value, colorClass }
})
onBeforeUpdate(() => rerenderCount.value++)
</script>

<template>
  <ProseStrong :class="risk.colorClass">
    {{ risk.value }}
  </ProseStrong>
</template>
