<!--
サイト全体の左下に表示されるフッター。
DEPENDS(docus): 以下にあるDocusのデフォルト実装を上書きする。Docusを更新したら表示を確認する。
node_modules/docus/app/components/app/AppFooterLeft.vue
-->
<script setup lang="ts">
import { withBase } from 'ufo'

// DEPENDS(@nuxt/ui): ProseAはtarget="_blank"を付けると外部リンク扱いになりbaseURLが付かないため、
// サブパス配信でも解決できるように明示的に付与する。
const licensesHref = withBase(
  '/_nuxt/third-party-licenses.txt',
  useRuntimeConfig().app.baseURL,
)
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
    <span>翻訳について（<ProseA
      href="/sei-cert-c-coding-standard/front-matter/copyright"
    >C</ProseA>・<ProseA
      href="/sei-cert-oracle-coding-standard-for-java/front-matter/copyright"
    >Java</ProseA>）</span>

    <!-- navigation: falseのページをSSGの対象とするため、リンクを置く。 -->
    <ProseA href="/sitemap">
      サイトマップ
    </ProseA>

    <!-- modules/third-party-licenses.tsがビルド時に生成するため、npm run devでは存在しない。 -->
    <ProseA
      :href="licensesHref"
      target="_blank"
    >
      サードパーティライセンス
    </ProseA>
  </div>
</template>
