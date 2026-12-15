<!--
ガイドライン本文などのコードブロックを`::code-block`で囲むと、
違反コードと適合コードを区別して表示するMDCコンポーネント。
英語版も同じ記法を使うため、本文を変えずに追従できる。
使い方は`docs/translation/format.md`を参照。

`quality`が未指定か不正な値なら、警告を出すだけで通常のコードブロックとして表示する。
MDCの記述ミスでSSGの出力からページが欠けることを防ぐ。

DEPENDS(@nuxt/ui): 余白と枠線の指定は、スロットに入るNuxt UIのProsePreの構造
（外側のdivと内側のpre）を前提にしている。Nuxt UIを更新したら表示を確認する。
-->
<script setup lang="ts">
type Quality = 'bad' | 'good'

// ラベル・アイコン・スタイルクラスの対応付け。
const QUALITY_VARIANTS = {
  bad: {
    label: '違反コード',
    icon: 'i-lucide-circle-x',
    labelClass: 'text-error',
    parentClass: '[&_pre]:border-error',
  },
  good: {
    label: '適合コード',
    icon: 'i-lucide-circle-check',
    labelClass: 'text-success',
    parentClass: '[&_pre]:border-success',
  },
} as const

const props = defineProps({
  quality: {
    // 型は執筆時の目安。実際は任意文字列を受け取り、実行時に検証する。
    type: String as PropType<Quality>,
    default: undefined,
  },
})

const badge = computed(() => {
  if (props.quality && Object.hasOwn(QUALITY_VARIANTS, props.quality)) {
    return QUALITY_VARIANTS[props.quality]
  }
  return null
})

if (shouldWarn && !badge.value) {
  console.warn(
    `[CodeBlock] qualityは「bad」か「good」を指定：${JSON.stringify(props.quality)}`,
  )
}
</script>

<template>
  <!--
    my-5：外側でNuxt UIのProsePreと同じmy-5の余白を持たせる。
    [&>div]:my-0：内側でProsePreのmy-5を無効化する。
    badge?.parentClass：スロット内preの枠線色を上書きする。
      枠線の太さと種類はそのままにしておき、テーマ側の更新に自動で追従する。
  -->
  <div :class="['my-5 [&>div]:my-0', badge?.parentClass]">
    <p
      v-if="badge"
      :class="['flex items-center gap-1 mb-2 text-sm', badge.labelClass]"
    >
      <!-- ラベルにより情報を伝え、アイコンと色は装飾として扱う。 -->
      <UIcon
        :name="badge.icon"
        aria-hidden="true"
      />
      <span>{{ badge.label }}</span>
    </p>
    <slot />
  </div>
</template>
