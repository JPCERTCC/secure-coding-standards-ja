# 用語集

プロジェクト全体で使う用語を定める。このファイルの見出しは主な利用場面の例であり、用途を限定しない。

## 全体

- 英語版
- 日本語版
- Guideline：ガイドライン（ルールとレコメンデーションの総称）
- Rule：ルール
- Recommendation：レコメンデーション

## [`DocsPageHeaderLinks.vue`](../app/components/DocsPageHeaderLinks.vue)

- 最終更新
- 翻訳元
- 古い翻訳
- 英語最新版

## ガイドライン本文

表記ゆれのあるページは内容の更新と合わせて統一する。

構成と書き方は[`format.md`](translation/format.md)を参照。

### 見出し

- Noncompliant Code Example：違反コード
- Compliant Solution：適合コード
- Exceptions：例外
- Risk Assessment：リスク評価
- Automated Detection：自動検出
- Related Vulnerabilities：関連する脆弱性
- Related Guidelines：関連するガイドライン
- Bibliography：参考文献
- Implementation Details
  - C：処理系固有の詳細
  - Java：実装の詳細

英語版が`Android Implementation Details`のように対象を限定している見出しは、「実装の詳細 (Android)」のように括弧で対象を添える。

以下の表記ゆれがある。

- 関連するガイドライン
  - Javaの多くのページが「関連ガイドライン」
- 参考文献
  - Cの多くのページが「参考資料」
  - Cの一部のページが「参考情報」

### リスク評価の表

1列目がルールかレコメンデーションか正しく記載されていることを確認する。

低・中・高に付けた番号は、優先度とレベルの算出に用いる値。

- Severity：深刻度
  1. Low：低
  2. Medium：中
  3. High：高
- Likelihood：可能性
  1. Unlikely：低
  2. Probable：中
  3. Likely：高
- Detectable：自動検出
  - Yes：可
  - No：不可
- Repairable：自動修正
  - Yes：可
  - No：不可
- Priority：優先度
- Level：レベル

古い翻訳では、DetectableとRepairableの代わりに以下の列がある。

- Remediation Cost：修正コスト
  1. High：高
  2. Medium：中
  3. Low：低

### 自動検出の表

- Tool：ツール
- Version：バージョン
- Checker：チェッカー
- Description：説明

説明の列によく現れる表現は以下に揃える。

- Fully implemented：実装済み
- Partially implemented：部分的に実装済み
- Fully checked：チェック済み
- Partially checked：部分的にチェック済み
- Fully supported：サポート済み
- Partially supported：部分的にサポート済み
