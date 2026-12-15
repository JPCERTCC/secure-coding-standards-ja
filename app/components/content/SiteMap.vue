<!--
`content/sitemap.md`に`::site-map`で配置すると、
サイト内のすべてのページへのリンク一覧を階層構造で生成するMDCコンポーネント。

`::page-children`（`PageChildren.vue`）と違い、
`navigation: false`のページも含む。
コレクションから全ページを一度に取得して階層構造を自前で組み立て、
孤立したページがSSG対象外となることを防ぐ。

DEPENDS(docus, @nuxt/content): Docusのコレクションの分け方と、Nuxt Contentがナビゲーションツリーを組む規則に合わせている。
DocusかNuxt Contentを更新したら、サイトマップの階層と表示名がサイドメニューと一致するか確かめる。
-->
<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import type { SiteMapNode } from '~/utils/site-map'

/** コレクションから取得する行。ページと`.navigation.yml`の両方を含む。 */
type ContentRow = Pick<Collections['docs'], 'path' | 'title' | 'stem'> & {
  // 型はnullを含まないが、データベースの値はnullになりうる。
  // Nuxt Contentもナビゲーションの取得で`IS NULL`を見ている。
  navigation?: Collections['docs']['navigation'] | null
}

const route = useRoute()

// `.navigation.yml`を含むコレクションの全行を一度に取得する。
// `stem`の昇順はNuxt Contentがナビゲーションツリーを組むときの順序と同じで、
// 行の到着順がそのまま兄弟ノードの表示順になる。
// SSR時のHTMLにリンクを出力するため`await`する（prerenderのリンク探索に必要）。
const { data: sections, error } = await useAsyncData('site-map', async () => {
  // Docusではトップページのみlandingコレクション、他のページはdocsコレクションに入る。
  const rows = await queryCollection('docs')
    .select('path', 'title', 'stem', 'navigation')
    .order('stem', 'ASC')
    .all()

  const { nodes, duplicates } = buildSiteMap(rows, normalizePath(route.path))

  // 同じパスに複数のページがある場合、ノードは1つに統合され
  // 一方の表示名しか残らないため、警告する。
  if (shouldWarn && duplicates.length) {
    console.warn(`[SiteMap] パスが重複したページ：${duplicates.join(', ')}`)
  }

  return nodes
})

// 取得に失敗すると一覧が空になり、`navigation: false`のページがSSGから漏れる。
// prerenderは`failOnError: false`でビルドが成功してしまうため、警告を出す。
if (shouldWarn && error.value) {
  console.warn(`[SiteMap] ページ一覧の取得に失敗：${error.value}`)
}

/** 末尾スラッシュを取り除く（コレクションの`path`は末尾スラッシュを持たない）。 */
function normalizePath(path: string) {
  return path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path
}

/**
 * その行がディレクトリ自身のページ（`index.md`）かを判定する。
 * Nuxt Contentはファイル名が（番号プレフィックスを除いて）`index`のとき
 * `path`からその区間を落とすため、`path`の区間数が親ディレクトリと等しくなる。
 * 番号プレフィックスの有無や桁揃え（`1.index`・`01.index`）に依存しない。
 */
function isDirIndex(row: ContentRow) {
  const dirDepth = row.stem.split('/').length - 1
  return row.path.split('/').filter(Boolean).length === dirDepth
}

/** フロントマターが`navigation: { title: ... }`ならその表示名を優先する（Nuxt Contentと同じ）。 */
function displayTitle(row: ContentRow) {
  const override
    = typeof row.navigation === 'object' && row.navigation !== null
      ? row.navigation.title
      : undefined
  return override || row.title
}

/** パスの親ディレクトリ。最上位（`/foo`）では空文字列になる。 */
function parentPath(path: string) {
  return path.slice(0, path.lastIndexOf('/'))
}

/**
 * コレクションの全行から、サイトマップのノードツリーを組み立てる。
 * `selfPath`（サイトマップ自身）は自己リンクになるため除く。
 */
function buildSiteMap(rows: ContentRow[], selfPath: string) {
  // ディレクトリのパス → `.navigation.yml`のtitle（サイドメニューの階層名）。
  const dirTitles = new Map<string, string>()
  const pages: ContentRow[] = []

  for (const row of rows) {
    if (row.stem.split('/').pop() === '.navigation') {
      // `.navigation.yml`はディレクトリの設定で実ページではない。
      // titleが無いとNuxt Content 3.17以降は空文字列になる。
      if (row.title) {
        dirTitles.set(parentPath(row.path), row.title)
      }
    }
    else if (row.path !== selfPath) {
      pages.push(row)
    }
  }

  const nodes: SiteMapNode[] = []
  const byPath = new Map<string, SiteMapNode>()
  const duplicates: string[] = []

  // ディレクトリの子ノードの配列。最上位（空文字列）はツリーの根。
  function childrenOf(dirPath: string) {
    return dirPath === '' ? nodes : ensureNode(dirPath).children
  }

  // パスに対応するノードを返す。無ければ祖先ごと作って親に連ねる。
  // ページもディレクトリも同じ表で引くため、
  // ディレクトリと同じパスを持つページ（`1.rules.md`と`1.rules/`など）は
  // 重複したノードにならず1つに統合される（Nuxt Contentのツリーと同じ）。
  function ensureNode(path: string) {
    const existing = byPath.get(path)
    if (existing) {
      return existing
    }
    const node: SiteMapNode = {
      // 全ディレクトリに`.navigation.yml`があるため、通常はフォールバックしない。
      title: dirTitles.get(path) ?? path.slice(path.lastIndexOf('/') + 1),
      path,
      // 実ページの行を見つけたときにリンクにする。
      isPage: false,
      isVoid: false,
      children: [],
    }
    byPath.set(path, node)
    childrenOf(parentPath(path)).push(node)
    return node
  }

  // 取得した全行をツリーへ載せる。
  for (const page of pages) {
    const node = ensureNode(page.path)
    if (node.isPage) {
      duplicates.push(page.path)
    }
    node.isPage = true
    if (isDirIndex(page)) {
      // index.mdはディレクトリ自身のページ。子ノードにはしない。
      // 表示名は`.navigation.yml`のtitleを優先する（Nuxt Contentと同じ）。
      // 各階層のindex.mdはサイドメニューの重複を避けるため`navigation: false`だが、
      // 移動または廃止されたガイドラインではないのでVOIDのラベルは付けない。
      node.title = dirTitles.get(page.path) || displayTitle(page) || node.title
    }
    else {
      node.title = displayTitle(page) || node.title
      // 移動または廃止されたガイドライン。
      node.isVoid = page.navigation === false
    }
  }

  return { nodes, duplicates }
}
</script>

<template>
  <!-- 第1階層（C・Java）は見出しにし、他のページは箇条書きにする。 -->
  <template
    v-for="section in sections ?? []"
    :key="section.path"
  >
    <ProseH2 :id="section.path.slice(1)">
      <ProseA
        v-if="section.isPage"
        :href="section.path"
      >
        {{
          section.title
        }}
      </ProseA>
      <template v-else>
        {{ section.title }}
      </template>
    </ProseH2>
    <SiteMapList
      v-if="section.children.length"
      :items="section.children"
    />
  </template>
</template>
