---
title: "NUM09-J. 浮動小数点数型変数をループカウンタとして使用しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - num
  - analyzable
  - rule
---

浮動小数点数型変数をループカウンタとして使用してはならない。精度に限界のあるIEEE 754浮動小数点数型は、次に示すように、すべての値を表現できるわけではない。

- 単純な有理数すべてを厳密に表現できるわけではない。
- すべての10進数を厳密に表現できるわけではない。10進数では少ない桁数で表現できる場合でも、2進数では正確に表現できないことがある。
- 大きな値のすべての桁を表現できるとは限らない。値の大きな浮動小数点数をインクリメントしたとしても、利用可能な精度の範囲では値は変わらないかもしれない。

このルールにおいて「ループカウンタ」とは、`do`、`while`、`for`ループの制御式として使われる比較式のオペランドである帰納変数のことである。「帰納変数」とは、ループの繰り返しごとに一定量増減する変数のこと \[Aho 1986] で、(ループ内で実行される関数の中ではなく) ループ本体で直接変更されるものを指す。

このルールは「[NUM04-J. 正確な計算が必要なときは浮動小数点数を使わない](/sei-cert-oracle-coding-standard-for-java/rules/numeric-types-and-operations-num/num04-j)」の一部である。

## 違反コード

以下の違反コード例では浮動小数点数型変数をループカウンタとして使用している。0.1という小数は、`float`型でも`double`型でも厳密に表現することはできない。

::code-block{quality="bad"}
``` java
for (float x = 0.1f; x <= 1.0f; x += 0.1f) {
  System.out.println(x);
}
```
::

`0.1f`は`float`型で表現できる近似値に丸められるため、繰り返し処理で`x`に加算される実際の値は`0.1`よりもわずかに大きい。それゆえ、ループは9回だけ実行され、期待とは異なる結果を出力する。

## 適合コード

以下の適合コードでは`int`型整数をループカウンタとして使用しており、期待した浮動小数点数が得られる。

::code-block{quality="good"}
``` java
for (int count = 1; count <= 10; count += 1) {
  float x = count/10.0f;
  System.out.println(x);
}
```
::

## 違反コード

以下の違反コードでは、浮動小数点数型変数をループカウンタとして用いてインクリメントしているが、与えられた精度では値が小さすぎて変化しない。

::code-block{quality="bad"}
``` java
for (float x = 100000001.0f; x <= 100000010.0f; x += 1.0f) {
  /* ... */
}
```
::

このコードは無限にループする。

## 適合コード

以下の適合コードでは`int`型変数をループカウンタとして使用し、その値を元に浮動小数点数を算出している。また`double`型を使い、求める値を表現するために十分な精度が得られることを保証している。さらに、*FP-strict*モードで実行すると、結果の可搬性が保証される (詳しくは「[NUM53-J. どのプラットフォームでも一貫した浮動小数点数演算を行うために strictfp 修飾子を使う](/sei-cert-oracle-coding-standard-for-java/recommendations/numeric-types-and-operations-num/num53-j)」を参照)。

::code-block{quality="good"}
``` java
for (int count = 1; count <= 10; count += 1) {
  double x = 100000000.0 + count;
  /* ... */
}
```
::

## リスク評価

ループカウンタに浮動小数点数を使用すると、プログラムの予期せぬ動作につながる恐れがある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM09-J | 低 | 中 | 可 | 不可 | **P4** | **L3** |

### 自動検出

浮動小数点数型ループカウンタの検出は容易である。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **JAVA.LOOP.CTR.FLOAT** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.NUM09.FPLI** | Do not use floating point variables as loop indices |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.39 | **[V6108](https://pvs-studio.com/en/docs/warnings/v6108/)** | <br /> |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [FLP30-C. 浮動小数点変数をループカウンタに使用しない](/sei-cert-c-coding-standard/rules/floating-point-flp/flp30-c) |
| [ISO/IEC TR 24772:2010](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-ISO/IECTR24772-2010) | Floating-point Arithmetic \[PLF] |

## 参考文献

|  |  |
| --- | --- |
| \[[Aho 1986](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Aho1986)] | <br /> |
| \[[Bloch 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Bloch05)] | Puzzle 34, "Down for the Count" |
| \[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] | [§4.2.3, "Floating-Point Types, Formats, and Values"](http://docs.oracle.com/javase/specs/jls/se8/html/jls-4.html#jls-4.2.3) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM09-J. Do not use floating-point variables as loop counters](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part28.html) LiveLesson |
