<!--
各階層の`index.md`の本文に`::page-children`で配置すると、
そのページ直下の子ページへのリンク一覧を箇条書きで生成する
MDCコンポーネント。

DEPENDS(docus): データソースはサイドメニューと同じナビゲーションツリー
（`app.vue`が`provide`する`navigation`）。
順序・表示名・`navigation: false`による除外が
サイドメニューと自動的に一致する。

トップページ（`content/index.md`）は自動生成の対象外のため、
`/`のフォールバック処理はしない。
-->
<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { findPageChildren } from '@nuxt/content/utils'

const route = useRoute()
const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')

const children = computed<ContentNavigationItem[]>(() => {
  const nav = navigation?.value
  if (!nav) return []

  // 末尾スラッシュを正規化してツリーのパスと突き合わせる。
  const path
    = route.path !== '/' && route.path.endsWith('/')
      ? route.path.slice(0, -1)
      : route.path

  // 完全一致した親ノードの直下の子のみを返す（未一致なら空配列）。
  // DEPENDS(@nuxt/content): `@nuxt/content/utils`の型定義は存在しないファイルを参照していて、
  // 戻り値がanyになるため型を付け直す。型定義が直ったら外す。
  return findPageChildren(nav, path) as ContentNavigationItem[]
})
</script>

<template>
  <ProseUl v-if="children.length">
    <ProseLi
      v-for="child in children"
      :key="child.path"
    >
      <ProseA :href="child.path">
        {{ child.title }}
      </ProseA>
    </ProseLi>
  </ProseUl>
</template>
