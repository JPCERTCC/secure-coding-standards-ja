---
title: "MET01-J. メソッドの引数の検証にassertを使わない"
description: ""
legacy: true
lastUpdatedDate: "2012-01-17"
tags:
  - android-implementation-detail-java
  - met
  - android
  - rule
---

`public`メソッドの引数の検証に`assert`を使わないこと。Java言語仕様 §4.10「assert文」には以下のように規定されている。

> ...パブリックメソッドの引数チェックに`assert`を用いるべきでない。たいていの場合、引数チェックはメソッド契約の一部を成しており、この契約は`assert`が有効であるか否かに関わらず、守らなければならない。
> 
> `assert`を引数の検証に使った場合に発生するもう1つの問題として、誤った引数があった場合、適切な実行時例外（たとえば`IllegalArgumentException`、`IndexOutOfBoundsException`、`NullPointerException`）をスローしなければならないという点が挙げられる。`assert`が失敗しても、適切な例外がスローされるわけではない。

## 違反コード

`getAbsAdd()`メソッドは、引数`x`と`y`の絶対値の和を計算して返す。メソッドは引数の検証を行っておらず、「[MET00-J. メソッドの引数を検証する](/sei-cert-oracle-coding-standard-for-java/rules/methods-met/met00-j)」に違反している。したがって、整数オーバーフローが発生する場合や、引数のいずれかもしくは両方が`Integer.MIN_VALUE`である場合、誤った計算結果を返してしまう。

::code-block{quality="bad"}
``` java
public static int getAbsAdd(int x, int y) {
  return Math.abs(x) + Math.abs(y);
}
getAbsAdd(Integer.MIN_VALUE, 1);
```
::

## 違反コード

以下の違反コード例では、`assert`を用いてパブリックメソッドの引数を検証している。

::code-block{quality="bad"}
``` java
public static int getAbsAdd(int x, int y) {
  assert x != Integer.MIN_VALUE;
  assert y != Integer.MIN_VALUE;
  int absX = Math.abs(x);
  int absY = Math.abs(y);
  assert (absX <= Integer.MAX_VALUE - absY);
  return absX + absY;
}
```
::

`assert`によるチェックの条件自体は正しい。しかし、`assert`を無効にしてコードが実行されると、検証コードは実行されない。

## 適合コード

以下の適合コードでは、メソッドの引数の検証において、`Math.abs()`に渡す値が`Integer.MIN_VALUE`でないこと、また、整数オーバーフローを引き起こす値ではないことを確認している。

::code-block{quality="good"}
``` java
public static int getAbsAdd(int x, int y) {
  if (x == Integer.MIN_VALUE || y == Integer.MIN_VALUE) {
    throw new IllegalArgumentException();
  }
  int absX = Math.abs(x);
  int absY = Math.abs(y);
  if (absX > Integer.MAX_VALUE - absY) {
    throw new IllegalArgumentException();
  }
  return absX + absY;
}
```
::

別の解決策としては、`long`を使用して加算を行い、演算結果を`long`型のローカル変数に保存するという方法もある。この方法をとるのであれば、結果の`long`値が`int`の幅で表現できる範囲に収まることを確認しなくてはならない。この確認に失敗するということは、`int`の幅では加算が整数オーバーフローを引き起こすことを意味する。

## リスク評価

メソッドの引数の検証に`assert`を使うと、誤った計算、実行時例外、プログラムの制御フローに関する脆弱性を引き起こす恐れがある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| MET01-J | 中 | 中 | 中 | **P8** | **L2** |

## 関連ガイドライン

|  |  |
| --- | --- |
| MITRE CWE | [CWE-617](http://cwe.mitre.org/data/definitions/617.html). Reachable assertion |

## 参考文献

|  |  |
| --- | --- |
| \[Daconta 2003] | Item 7: My Assertions Are Not Gratuitous |
| \[ESA 2005] | Rule 68: Explicitly check method parameters for validity, and throw an adequate exception in case they are not valid. Do not use the assert statement for this purpose |
| \[JLS 2005] | §4.10 The assert statement |
