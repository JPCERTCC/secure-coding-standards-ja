---
title: "NUM54-J. 非正規化数を使用しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - num
  - recommendation
  - tech-edit-done
---

Java は浮動小数点数の表現に IEEE 754 標準を使用している。この表現形式では、単精度浮動小数点数は、符号部1ビット、指数部8ビット、仮数部23ビットでエンコードされる。倍精度浮動小数点数も同様にエンコードされるが、符号部1ビット、指数部11ビット、仮数部52ビットとなる点が異なる。これらのビット列が表現する値をそれぞれ、符号部 `s`、仮数部 `M`、指数部 `E` とすると、浮動小数点数の値は <code>(-1)<sup>s</sup> \* M \* 2<sup>E</sup></code> と計算される。

![浮動小数点数の表現形式。単精度浮動小数点数は、符号部1ビット、指数部8ビット、仮数部23ビットの計32ビット。倍精度浮動小数点数は、符号部1ビット、指数部11ビット、仮数部52ビットの計64ビット。](/images/java/num54-j-fp-representation.jpg)

通常、仮数部のすべてのビットを使って有効数字を表現しており、先頭の 1 は省略している。そのため、単精度浮動小数点数は有効数字24ビット、倍精度浮動小数点数は有効数字53ビットとなる。これらは正規化数と呼ばれる。

表現したい値が小さすぎて正規化数としては表現できない場合、「非正規化」形式でエンコードされる。非正規化数は、指数部の値を (単精度浮動小数点数の場合) `Float.MIN_EXPONENT - 1`、あるいは (倍精度浮動小数点数の場合) `Double.MIN_EXPONENT - 1` とする。非正規化数では1の位は0とし、小数部分を表す仮数部の先頭部分には1個以上の0が続く。これら先頭からの0の列は有効数字を表さない。したがって、非正規化数の有効数字は正規化数のそれよりも小さくなる。精度が求められる場合には、非正規化数ではなく正規化数を使ったとしてもリスクは存在する。詳しくは「[NUM04-J. 正確な計算が必要なときは浮動小数点数を使わない](/sei-cert-oracle-coding-standard-for-java/rules/numeric-types-and-operations-num/num04-j)」を参照。

非正規化数を使用すると浮動小数点数演算の精度は大きく損われる。したがって、非正規化数は使うべきではない。

### 非正規化数の検出

以下のコードは、FP-strictモードにおいて、または拡張指数部をサポートしていないプラットフォームにおいて、`float` の値が非正規化されているかどうかを検査している。拡張指数部のサポートがある場合に行う非正規化数の検査は、プラットフォーム依存である。詳しくは「[NUM53-J. どのプラットフォームでも一貫した浮動小数点数演算を行うために strictfp 修飾子を使う](/sei-cert-oracle-coding-standard-for-java/recommendations/numeric-types-and-operations-num/num53-j)」を参照。

``` java
strictfp public static boolean isDenormalized(float val) {
  if (val == 0) {
    return false;
  }
  if ((val > -Float.MIN_NORMAL) && (val < Float.MIN_NORMAL)) {
    return true;
  }
  return false;
}
```

`double` 型の値が非正規化されているかどうかの検査も同様である。

### 非正規化数の表示

非正規化数はその表示形式も通常と異なるので、問題となりうる。単精度浮動小数点数と正規化された倍精度浮動小数点数を `%a` 書式指定子を使って表示すると、0でない数字が先頭に現れる。非正規化倍精度浮動小数点数の場合、仮数部の小数点の左側にゼロがくることがある。

非正規化浮動小数点数の表示形式を確認するプログラムとその出力を以下に示す。

``` java
strictfp class FloatingPointFormats {
  public static void main(String[] args) {
    float x = 0x1p-125f;
    double y = 0x1p-1020;
    System.out.format("normalized float with %%e    : %e\n", x);
    System.out.format("normalized float with %%a    : %a\n", x);
    x = 0x1p-140f;
    System.out.format("denormalized float with %%e  : %e\n", x);
    System.out.format("denormalized float with %%a  : %a\n", x);
    System.out.format("normalized double with %%e   : %e\n", y);
    System.out.format("normalized double with %%a   : %a\n", y);
    y = 0x1p-1050;
    System.out.format("denormalized double with %%e : %e\n", y);
    System.out.format("denormalized double with %%a : %a\n", y);
  }
}
```

``` java
normalized float with %e    : 2.350989e-38
normalized float with %a    : 0x1.0p-125
denormalized float with %e  : 7.174648e-43
denormalized float with %a  : 0x1.0p-140
normalized double with %e   : 8.900295e-308
normalized double with %a   : 0x1.0p-1020
denormalized double with %e : 8.289046e-317
denormalized double with %a : 0x0.0000001p-1022
```

## 違反コード

以下の違反コード例では、浮動小数点数から非正規化数を計算し、さらに元の値を得ようとしている。

::code-block{quality="bad"}
``` java
float x = 1/3.0f;
System.out.println("Original    : " + x);
x = x * 7e-45f;
System.out.println("Denormalized: " + x);
x = x / 7e-45f;
System.out.println("Restored    : " + x);
```
::

この演算では正確な値は得られないため、FP-strictモードで実行すると以下が出力される。

``` java
Original    : 0.33333334
Denormalized: 2.8E-45
Restored    : 0.4
```

## 適合コード

非正規化数が発生する可能性のあるコードを使わないこと。`float` 型データを使用した計算で非正規化数が発生する場合、`double` 型を使うことで十分な精度が得られる場合がある。

::code-block{quality="good"}
``` java
double x = 1/3.0;
System.out.println("Original  : " + x);
x = x * 7e-45;
System.out.println("Normalized: " + x);
x = x / 7e-45;
System.out.println("Restored  : " + x);
```
::

このコードをFP-strictモードで実行すると、出力は以下のようになる。

``` java
Original  : 0.3333333333333333
Normalized: 2.333333333333333E-45
Restored  : 0.3333333333333333
```

## 例外

**NUM54-J-EX0:** アプリケーションが要求する精度や振舞いを計算結果が満たしていることを数値解析によって確認できるのであれば、非正規化数を使ってもよい。

## リスク評価

浮動小数点数は近似であり、非正規化浮動小数点数はさらに精度の低い近似である。非正規化数を使うと、精度が低下し、不正確なあるいは予期せぬ計算結果が得られる可能性がある。以下に示すリスク評価における深刻度は「低」であるが、正確な計算結果を必要とするアプリケーションでは、できるかぎり本ルールに適合するべきである。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM54-J | 低 | 中 | 不可 | 不可 | **P2** | **L3** |

## 関連する脆弱性

[CVE-2010-4476](http://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2010-4476) \[[CVE 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-CVE08)] は、Java 1.6 update 23 およびそれ以前、Java 1.5 update 27 およびそれ以前、1.4.2_29 およびそれ以前に実装されている `Double.parseDouble()` メソッドの脆弱性であり、細工された文字列を引数に与えるとサービス運用妨害を引き起こす。値 2.2250738585072012e-308 は正の正規化倍精度浮動小数点数の最小値に近い値であり、この値を表す文字列を浮動小数点数に変換する際、`double` 型の正規化数あるいは非正規化数で近似しようとして、無限ループを引き起こす。

## 関連するガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [FLP05-C. 非正規化数を使用しない](/sei-cert-c-coding-standard/recommendations/floating-point-flp/flp05-c) |

## 参考文献

|  |  |
| --- | --- |
| \[[Bryant 2003](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Bryant03)] | Computer Systems: A Programmer's Perspective, Section 2.4, Floating Point |
| \[[CVE 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-CVE08)] | [CVE-2010-4476](http://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2010-4476) |
| \[[IEEE 754](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-IEEE7542006)] | <br /> |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM05-J. Do not use denormalized numbers](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part25.html) LiveLesson |
