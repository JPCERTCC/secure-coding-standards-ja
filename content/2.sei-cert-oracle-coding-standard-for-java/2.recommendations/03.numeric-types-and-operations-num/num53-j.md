---
title: "NUM53-J. どのプラットフォームでも一貫した浮動小数点数演算を行うために strictfp 修飾子を使う"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android
  - num
  - normative
  - recommendation
  - tech-edit-done
---

Java言語では、`strictfp`修飾子がない場合、プリミティブ型`double`よりも多くの指数ビットを持つ「拡張浮動小数点数」を提供するハードウェアの使用をプラットフォームに許している。したがって、そのようなプラットフォームでは、標準の浮動小数点数型が表現できるよりも広い範囲の値を表現することができ、浮動小数点数演算の結果が標準の`float`や`double`だけを使って行われる演算の結果と異なることがある。Java言語仕様§15.4「FP-strict式」には以下のように規定されている \[[JLS 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)]。

> 大まかにいうと、FP-strictでない式では、`float`数値集合だけあるいは`double`数値集合だけを使用する計算ではオーバーフローやアンダーフローが発生するような場合でも、「正しい答」が得られることがある。

異なるJVMやプラットフォームにおいて、浮動小数点数演算の結果が一致する必要があるプログラムでは、`strictfp`修飾子を用いなければならない。この修飾子を用いると、JVMやプラットフォームは標準の`float`や`double`が表現できる値の範囲だけを使用して浮動小数点数演算を行うかのように動作する。その結果、異なるJVMやプラットフォーム間で同じ計算結果が得られることが保証される。

`strictfp`修飾子を用いたとしても、プラットフォーム固有の拡張浮動小数点数をサポートしないプラットフォームにおける実行は何ら変わらない。しかし、プラットフォーム固有の拡張浮動小数点数をサポートするプラットフォームで行われる浮動小数点数演算は、演算速度と結果の値の両面で大きな影響を受ける。このようなプラットフォームで`strictfp`修飾子を用いると、計算途中にオーバーフローやアンダーフローが発生する可能性が高くなる。なぜなら、計算途中の値を表現できる範囲が制限されるからである。計算速度も低下するかもしれない。プログラムの可搬性 (portability) が問題となる場合、これらの問題は避けて通ることができない。

`strictfp`修飾子はクラス、メソッド、インタフェースに適用することができる。

| 対象 | 適用範囲 |
| --- | --- |
| クラス | クラス内のすべてのコード (インスタンス、変数、静的初期化子(static initializer)) と入れ子クラスのコード |
| メソッド | メソッド内のすべてのコード |
| インタフェース | インタフェースを実装するクラスのすべてのコード |

式が*FP-strict*であるとは、その式を含むクラス、メソッド、インタフェースのいずれかが`strictfp`宣言されている場合を指す。浮動小数点数演算を含む定数式もFP-strictに従って評価される。コンパイル時の定数式は常にFP-strictである。

FP-strictであるスーパークラスを拡張するサブクラスにはFP-strictの動作は継承されない。オーバーライドされるメソッドがFP-strictでない場合、それをオーバーライドするメソッドは個別にFP-strict化するかどうかを選択することができる。またその逆も可能である。

## 違反コード

以下の違反コードでは、FP-strictに従った計算が行われることを求めていない。式の評価順序に従い、`Double.MAX_VALUE`に`1.1`をかけ、次に`1.1`で割っている。`Double.MAX_VALUE`がプラットフォームで表現できる最大値である場合、計算結果は`infinity`になるだろう。

しかし、拡張浮動小数点数をサポートするプラットフォームでは、`Double.MAX_VALUE`とほとんど同じ値を出力するかもしれない。

JVM実装は、このケースをFP-strictとして取り扱うこともでき、その場合にはオーバーフローが発生する。式はFP-strictでないため、JVM実装は計算の途中結果を拡張指数部を使って表現するかもしれない。

::code-block{quality="bad"}
``` java
class Example {
  public static void main(String[] args) {
    double d = Double.MAX_VALUE;
    System.out.println("This value \"" + ((d * 1.1) / 1.1) + "\" cannot be represented as double.");
  }
}
```
::

## 適合コード

可搬性を最大限確保するには、式中 (クラス、メソッド、インタフェース) に`strictfp`を使用し、計算の途中結果が実装依存の動作の影響を受けないことを保証すること。以下の適合コードでは、計算結果は、プラットフォームがどのような浮動小数点数をサポートするかに関係なく、計算途中のオーバーフロー条件に従い、必ず`infinity`となる。

::code-block{quality="good"}
``` java
strictfp class Example {
  public static void main(String[] args) {
    double d = Double.MAX_VALUE;
    System.out.println("This value \"" + ((d * 1.1) / 1.1) + "\" cannot be represented as double.");
  }
}
```
::

## 違反コード

プラットフォーム固有の浮動小数点数ハードウェアは`double`よりも広い範囲の値を表現することができる。そのようなプラットフォームでは、`strictfp`修飾子がなければ、浮動小数点数レジスタがプリミティブ型よりも大きな指数部を持つ値をサポートしている場合でも、実行時コンパイラ (JIT) が`float`型もしくは`double`型の値を保持するために浮動小数点数レジスタを使うことを許されている。したがって、`float`から`double`への変換により絶対値を表現するビットの一部が失われてしまうかもしれない。

::code-block{quality="bad"}
``` java
class Example {
  double d = 0.0;

  public void example() {
    float f = Float.MAX_VALUE;
    float g = Float.MAX_VALUE;
    this.d = f * g;
    System.out.println("d (" + this.d + ") might not be equal to " +
                       (f * g));
  }

  public static void main(String[] args) {
    Example ex = new Example();
    ex.example();
  }
}
```
::

`float`型のフィールドへ値を格納する場合などのように、メモリに保存するだけでも、絶対値を表現するビットの一部が失われることがある。

## 適合コード

以下の適合コードでは、Java標準の浮動小数点数に厳密に適合するために`strictfp`キーワードを用いている。したがって、拡張指数部をサポートするプラットフォームにおいても、2つの`f * g`の途中結果の値は、`this.d`に格納された値と一致する。

::code-block{quality="good"}
``` java
strictfp class Example {
  double d = 0.0;

  public void example() {
    float f = Float.MAX_VALUE;
    float g = Float.MAX_VALUE;
    this.d = f * g;
    System.out.println("d (" + this.d + ") might not be equal to " +
                       (f * g));
  }

  public static void main(String[] args) {
    Example ex = new Example();
    ex.example();
  }
}
```
::

## 例外

**NUM53-J-EX0:** このルールは、すべてのプラットフォームで浮動小数点数演算の結果が同じであることが求められる場合のみに適用される。その必要がないプログラムは本ルールに適合する必要はない。

## リスク評価

`strictfp`修飾子を使用しないと、浮動小数点数演算に関する動作の可搬性が損なわれ、実装に左右されるおそれがある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM53-J | 低 | 低 | 不可 | 不可 | **P1** | **L3** |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [FLP00-C. 浮動小数点数の限界を理解する](/sei-cert-c-coding-standard/recommendations/floating-point-flp/flp00-c) |
| [SEI CERT C++ Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/) | [VOID FLP00-CPP. Understand the limitations of floating-point numbers](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/the-void/void-3-recommendations/void-rec-10-floating-point-arithmetic-flp/void-flp00-cpp-understand-the-limitations-of-floating-point-numbers/) |

## 参考文献

|  |  |
| --- | --- |
| \[[Darwin 2004](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Darwin04)] | Ensuring the Accuracy of Floating-Point Numbers |
| \[[JLS 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] | [§15.4, FP-strict Expressions ](http://java.sun.com/docs/books/jls/third_edition/html/expressions.html#15.4) |
| \[[JPL 2006](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JPL06)] | 9.1.3, Strict and Non-Strict Floating-Point Arithmetic |
| \[[McCluskey 2001](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-McCluskey01)] | Making Deep Copies of Objects, Using strictfp, and Optimizing String Performance |
