<!--
ページ階層が表示される左サイドメニューのナビゲーション。
スマホ版では左上のメニューアイコンから開く。
DEPENDS(docus): Docusのリポジトリで以下のコミットにあるデフォルト実装をコピーして上書きした。
Docusのファイルが更新されたら、このコミットとの差分から反映すべきものを確かめ、URLを新しいバージョンのコミットに向ける。
https://github.com/nuxt-content/docus/blob/6c32364a0ac427416d0edec747227406b08aa30e/layer/app/components/docs/DocsAsideLeftBody.vue

変更点
:default-open="true"：初期状態で現在のページまでの階層を開く。
:collapsible="true"：ユーザーが階層を開閉可能にする。

MIT License

Copyright (c) NuxtLabs

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
-->
<script setup lang="ts">
const { sidebarNavigation } = useSubNavigation()

const contentNavVariants = useUIConfig('contentNavigation')
</script>

<template>
  <UContentNavigation
    :default-open="true"
    :collapsible="true"
    :highlight="contentNavVariants.highlight ?? true"
    :highlight-color="contentNavVariants.highlightColor"
    :variant="contentNavVariants.variant ?? 'link'"
    :color="contentNavVariants.color"
    :navigation="sidebarNavigation"
  />
</template>
