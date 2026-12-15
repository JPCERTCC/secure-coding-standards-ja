// `SiteMap.vue`と`SiteMapList.vue`が共有する型。
// `.vue`から型をimportすると、型情報を使うESLintのルールが型を解決できないため、`.ts`に置く。

/** サイトマップの1ノード。`SiteMap.vue`が生成する。 */
export type SiteMapNode = {
  title: string
  path: string
  /** リンクにできるか（実ページが存在するか）。 */
  isPage: boolean
  /** 移動または廃止されたガイドラインか。 */
  isVoid: boolean
  children: SiteMapNode[]
}
