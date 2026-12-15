---
title: "NUM07-J. NaNとの比較を行わない"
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

『Java言語仕様』[§4.2.3「浮動小数点数型とその形式、値」](http://docs.oracle.com/javase/specs/jls/se8/html/jls-4.html#jls-4.2.3)\[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] には以下のように規定されている。

> `NaN` (not-a-number) は順序付けされない (unordered) ため、数値比較演算子`<`、`<=`、`>`、`>=`は、オペランドのいずれかまたは両方が`NaN`である場合に`false`を返す。等値演算子`==`はいずれかのオペランドが`NaN`である場合に`false`を返し、非等値演算子`!=`はいずれかのオペランドが`NaN`である場合に`true`を返す。

`NaN`が順序付けされないというこの性質は、しばしばプログラマの想定外であるため、`NaN`との直接の比較は行うべきでない。`NaN`のセマンティクスを考慮することなく浮動小数点数の比較を行うコードを書くと、問題が発生する可能性がある。たとえば、入力に`NaN`値が含まれることを考慮しないような入力値検査は予期せぬ結果をもたらす可能性がある (「[NUM08-J. 浮動小数点数入力が例外値でないかを検査する](/sei-cert-oracle-coding-standard-for-java/rules/numeric-types-and-operations-num/num08-j)」を参照)。

## 違反コード

以下の違反コードでは`NaN`との直接の比較を行っている。`NaN`のセマンティクスに従い、`NaN`との比較はすべて`false`となる (`!=`演算子だけは例外的に`true`を返す)。結果的に、この比較は常に`false`を返し、`"result is NaN"`メッセージが出力されることはない。

::code-block{quality="bad"}
``` java
public class NaNComparison {
  public static void main(String[] args) {
    double x = 0.0;
    double result = Math.cos(1/x); // 入力が infinity のとき NaN を返す
    if (result == Double.NaN) { // 比較は常に false!
      System.out.println("result is NaN");
    }
  }
}
```
::

## 適合コード

以下のコードでは、`Double.isNaN()`メソッドを使用し、式が`NaN`値であるかどうかをチェックしている。

::code-block{quality="good"}
``` java
public class NaNComparison {
  public static void main(String[] args) {
    double x = 0.0;
    double result = Math.cos(1/x); // 入力が infinity のとき NaN を返す
    if (Double.isNaN(result)) {
      System.out.println("result is NaN");
    }
  }
}
```
::

## リスク評価

`NaN`値との比較は予期せぬ結果をもたらす可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM07-J | 低 | 中 | 可 | 可 | **P6** | **L2** |

### 自動検出

`NaN`との比較を自動検出することは容易である。しかし、`NaN`が含まれている可能性まで考慮して計算結果が正しく処理されたかどうかを判断するのは一般に困難である。ヒューリスティックな検査は役に立つかもしれない。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **JAVA.COMPARE.NAN** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.NUM07.NAN** | Avoid comparisons to Double.NaN or Float.NaN |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6038](https://pvs-studio.com/en/docs/warnings/v6038/)** | <br /> |

## 参考文献

|  |  |
| --- | --- |
| \[[FindBugs 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-FindBugs08)] | [FE: Doomed test for equality to NaN](http://findbugs.sourceforge.net/bugDescriptions.html#FE_TEST_IF_EQUAL_TO_NOT_A_NUMBER) |
| \[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] | [§4.2.3, "Floating-Point Types, Formats, and Values"](http://docs.oracle.com/javase/specs/jls/se8/html/jls-4.html#jls-4.2.3) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM07-J. Do not attempt comparisons with NaN](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part26.html) LiveLesson |
