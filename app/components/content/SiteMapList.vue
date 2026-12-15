<!--
`SiteMap.vue`が組み立てたノードを入れ子の箇条書きとして再帰的に描画する。
サイトマップ専用の内部コンポーネントで、Markdownからは使わない。

移動または廃止されたガイドラインには
テキストのラベルをリンクの前に置く。
長いタイトルでも行頭で判別でき、折り返しでラベルだけが取り残されない。
-->
<script setup lang="ts">
import type { SiteMapNode } from '~/utils/site-map'

defineProps<{ items: SiteMapNode[] }>()
</script>

<template>
  <ProseUl>
    <ProseLi
      v-for="item in items"
      :key="item.path"
    >
      <UBadge
        v-if="item.isVoid"
        color="neutral"
        variant="soft"
        class="me-1 whitespace-nowrap align-middle"
      >
        VOID.
      </UBadge>
      <ProseA
        v-if="item.isPage"
        :href="item.path"
      >
        {{ item.title }}
      </ProseA>
      <span v-else>{{ item.title }}</span>

      <SiteMapList
        v-if="item.children.length"
        :items="item.children"
      />
    </ProseLi>
  </ProseUl>
</template>
