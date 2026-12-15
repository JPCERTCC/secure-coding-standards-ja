<!--
ページ右上かタイトルの下に表示される、UPageHeaderの#linksスロット内のコンポーネント。
DEPENDS(docus): 以下にあるDocusのデフォルト実装を上書きする。Docusを更新したら表示を確認する。
node_modules/docus/app/components/docs/DocsPageHeaderLinks.vue

デフォルト実装にあるMarkdownコピーやAI関連のボタンは表示しない。

YAMLフロントマターを基に翻訳メタデータを表示する。
すべて可視テキストでインライン表示し、ツールチップやポップオーバーには情報を畳まない。
- 日本語版の最終更新日
  - [history] 最終更新 <日付>
- 翻訳元（source.commitあり）
  - [git-commit-horizontal] 翻訳元 <コミット7桁・リンク> (<コミットの日付>)
- 古い翻訳（legacy: true）
  - [triangle-alert・警告色] 古い翻訳
- 最新の英語版ページへのリンク
  - [external-link] 英語最新版
  - source.pathがfalseのページ（対応する英語版のページが無い）では表示しない。

アイコンは意味を可視テキストが担うため装飾扱い（aria-hidden）にする。
日付はtime要素で表し、表示文字列は入力のまま。タイムゾーンに関連する問題を避けるためDate型は使わない。
lastUpdatedDateを持たないページ（index.mdや廃止・移動ページ）では何も表示しない。
-->
<script setup lang="ts">
import { kebabCase } from 'scule'

const route = useRoute()

// DEPENDS(docus): ページのYAMLフロントマターは、
// Docusのページコンポーネント（node_modules/docus/app/pages/[[lang]]/[...slug].vue）が取得済み。
// useNuxtDataでキャッシュを参照し、再取得を避ける。
const { data: page } = useNuxtData(kebabCase(route.path))

// スキーマ外のフロントマターはmetaに入るが、念のため両方を見る。
const meta = computed<Record<string, unknown>>(() => {
  const p = page.value as Record<string, unknown> | null
  if (!p) return {}
  return { ...((p.meta as Record<string, unknown> | null) ?? {}), ...p }
})

const lastUpdatedDate = computed(
  () => meta.value.lastUpdatedDate as string | undefined,
)
const isLegacy = computed(() => meta.value.legacy === true)
// 英語版由来のメタデータ（コミット・パス）をまとめる。
const source = computed(
  () =>
    meta.value.source as
    | { commit?: { hash?: string, date?: string }, path?: string | false }
    | undefined,
)
const sourceCommit = computed(() => source.value?.commit)

// 追従済み（source.commitあり）はhashを必須とする。
const hasSourceCommit = computed(() => Boolean(sourceCommit.value?.hash))
const shortHash = computed(() => sourceCommit.value?.hash?.slice(0, 7))
const commitUrl = computed(() =>
  sourceCommit.value?.hash
    ? `https://github.com/cmu-sei/secure-coding-standards/commit/${sourceCommit.value.hash}`
    : undefined,
)

// 最新の英語版ページのURL。
// source.pathがあればそれを、なければページのパス（英語版と一致）から自動生成する。
// source.pathがfalseの場合は対応する英語版のページが無いためリンクを出さない。
// 英語版の移動または削除による404は許容する。
const englishUrl = computed(() => {
  if (source.value?.path === false) return undefined

  const path = (
    source.value?.path
    || (page.value as { path?: string } | null)?.path
    || route.path
  ).replace(/\/$/, '')
  return `https://cmu-sei.github.io/secure-coding-standards${path}/`
})
</script>

<template>
  <div
    v-if="lastUpdatedDate"
    class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted"
  >
    <!-- 日本語版の最終更新日 -->
    <span class="inline-flex items-center gap-1">
      <UIcon
        name="i-lucide-history"
        aria-hidden="true"
      />
      <span>最終更新</span>
      <time :datetime="lastUpdatedDate">{{ lastUpdatedDate }}</time>
    </span>

    <!-- 翻訳元（追従済み：コミットへのリンク） -->
    <span
      v-if="hasSourceCommit"
      class="inline-flex items-center gap-1"
    >
      <UIcon
        name="i-lucide-git-commit-horizontal"
        aria-hidden="true"
      />
      <span>翻訳元</span>
      <ProseA
        :href="commitUrl"
        target="_blank"
      >
        <ProseCode>{{ shortHash }}</ProseCode>
      </ProseA>
      <span v-if="sourceCommit?.date">(<time :datetime="sourceCommit.date">{{ sourceCommit.date }}</time>)</span>
    </span>

    <!-- 翻訳元（古い翻訳：警告表示） -->
    <span
      v-else-if="isLegacy"
      class="inline-flex items-center gap-1"
    >
      <UIcon
        name="i-lucide-triangle-alert"
        class="text-warning"
        aria-hidden="true"
      />
      <span>古い翻訳</span>
    </span>

    <!-- 最新の英語版ページへのリンク -->
    <span
      v-if="englishUrl"
      class="inline-flex items-center gap-1"
    >
      <UIcon
        name="i-lucide-external-link"
        aria-hidden="true"
      />
      <ProseA
        :href="englishUrl"
        target="_blank"
      >英語最新版</ProseA>
    </span>
  </div>
</template>
