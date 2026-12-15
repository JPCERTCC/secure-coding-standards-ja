/**
 * 入力の誤りを知らせる警告を出すか。本番のクライアントでは偽になる。
 * 呼び出し側で`if (shouldWarn)`と書けば、ビルド時にブロックごと取り除かれる。
 * 警告用の関数の中で判定すると、関数は消えても呼び出し側の判定や引数の評価が残る。
 * `import.meta.test`はNuxtの`test`オプションに従うため、環境変数`TEST`か`NODE_ENV=test`があると
 * 本番のビルドでも真になる。ビルドはこれらを設定せずに行う。
 */
export const shouldWarn
  = import.meta.server || import.meta.dev || import.meta.test
