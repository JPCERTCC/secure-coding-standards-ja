export default defineAppConfig({
  docus: {
    locale: 'ja',
  },
  header: {
    // サイト全体の左上に表示される。ロゴ画像も指定できる。
    title: 'SEI CERTコーディングスタンダード',
  },
  navigation: {
    // 左サイドメニューで、第1階層（C・Javaの選択）を以降の階層と分離する。
    sub: 'aside',
  },
  ui: {
    colors: {
      // リンクなどで使われる色。
      primary: 'cyan',
    },
  },
})
