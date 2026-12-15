---
title: "NUM13-J. プリミティブ整数を浮動小数点数に変換する際、精度を低下させない"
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

以下に挙げる19の型変換は、「プリミティブ型の拡大変換」と呼ばれる。

- `byte` から `short`, `int`, `long`, `float`, または `double`
- `short` から `int`, `long`, `float`, または `double`
- `char` から `int`, `long`, `float`, または `double`
- `int` から `long`, `float`, または `double`
- `long` から `float`, または `double`
- `float` から `double`

`int`あるいは`long`から`float`へ、もしくは`long`から`double`への型変換は、精度の低下 (最下位ビットの欠損) を伴う。これらの変換では、変換後の浮動小数点数は、IEEE 754による最近接丸め (round-to-nearest) モードに基づき、整数を丸めた値となる。精度の低下が発生するにも関わらず、『Java言語仕様』では、実行時例外をスローすることなく変換や丸めこみを行うことを要求している (詳しくはJava言語仕様[§5.1.2「プリミティブ型の拡大変換」](http://docs.oracle.com/javase/specs/jls/se8/html/jls-5.html#jls-5.1.2)\[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS15)] を参照)。`int`より小さな整数型から浮動小数点数型への変換や、`int`から`double`への変換では精度の低下は発生しない。したがって、`int`もしくは`long`から浮動小数点数型への変換あるいは、`long`から`double`への変換において、必要とされる精度が低下しないように注意しなくてはならない。

`float`から`double`への変換においても絶対値を表すビットの一部が失われる可能性があることに注意 (詳細は「[NUM53-J. どのプラットフォームでも一貫した浮動小数点数演算を行うために strictfp 修飾子を使う](/sei-cert-oracle-coding-standard-for-java/recommendations/numeric-types-and-operations-num/num53-j)」を参照)。

## 違反コード

以下の違反コードでは、2つの大きな、同じ値の整数リテラルを`subFloatFromInt()`メソッドの引数に渡している。第2引数は`float`に変換され、次に`int`にキャストされ、最後に`int`型の値から減算されている。結果は`int`型の値として呼び出し元に返される。

精度の低下が原因で、このメソッドは予期せぬ計算結果を返すかもしれない。FP-strictモードでは、`float`型の値は仮数部23ビット、符号部1ビット、指数部8ビットを持つ (FP-strictモードの詳細については「[NUM53-J. どのプラットフォームでも一貫した浮動小数点数演算を行うために strictfp 修飾子を使う](/sei-cert-oracle-coding-standard-for-java/recommendations/numeric-types-and-operations-num/num53-j)」を参照)。この指数部によって`float`型は`int`型よりも広い範囲の値を表現することができる。しかし、仮数部が23ビットであるということは、`float`は23ビット以内で表現できる整数しか正確に表現できないということを意味する。言い換えると、その範囲外の整数の表現は近似値になるということである。

::code-block{quality="bad"}
``` java
strictfp class WideSample {
  public static int subFloatFromInt(int op1, float op2) {
    return op1 - (int)op2;
  }

  public static void main(String[] args) {
    int result = subFloatFromInt(1234567890, 1234567890);
    // 想定される 0 ではなく、-46 を出力する
    System.out.println(result);
  }
}
```
::

`long`から`float`もしくは`double`への変換でも同様の精度低下が発生しうる。

## 適合コード (`ArithmeticException`)

以下の適合コードでは、`op2`が`subFloatFromInt()`の第二引数として使われ、`float`型へ暗黙的にキャストされる前に範囲検査を行っている。この範囲検査は、第二引数が精度の低下を引き起こすことなく`float`型の値に変換できることを保証している。

::code-block{quality="good"}
``` java
strictfp class WideSample {
  public static int subFloatFromInt(int op1, float op2) {
    return op1 - (int)op2;
  }

  public static void main(String[] args) throws ArithmeticException {
    int op1 = 1234567890;
    int op2 = 1234567890;

    // floatへの暗黙的キャストの前にop2を検査する。floatの仮数部は最大23ビット保持できる。
    if ((op2 > 0x007fffff) || (op2 < -0x800000)) {
      throw new ArithmeticException("Insufficient precision");
    }

    int result = subFloatFromInt(op1, op2);
    System.out.println(result);
  }
}
```
::

この例では、`main()`メソッドは例外`ArithmeticException`をスローする。`long`から`float`や`double`への変換を行う場合にも、このような値の範囲検査を行う方法をとることができる。

## 適合コード (より大きな型を使う)

以下の適合コードでは、`float`型ではなく`double`型の引数を受け取る。FP-strictモードでは、`double`型の値は、仮数部52ビット、符号部1ビット、指数部11ビットをとる。`int`型およびそれより小さな型の整数値は、精度の低下を伴うことなく`double`へ変換することができる。

::code-block{quality="good"}
``` java
strictfp class WideSample {
  public static int subDoubleFromInt(int op1, double op2) {
    return op1 - (int)op2;
  }

  public static void main(String[] args) {
    int result = subDoubleFromInt(1234567890, 1234567890);
    // 期待通りの動作をする
    System.out.println(result);
  }

}
```
::

プリミティブ整数の型が`long`である場合、この解決法は使えないことに注意。Javaには`long`型のすべての範囲を表現できる仮数部を持つような浮動小数点数型は存在しない。

## 例外

**NUM13-J-EX0:** 最下位ビットの欠損を許容できることが数値解析上わかる場合、範囲検査を行わずに整数型から浮動小数点数型へ変換してもよい。

## リスク評価

整数値をそれより仮数部のビット数の少ない浮動小数点数に変換すると、丸め誤差を引き起こすことがある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM13-J | 低 | 低 | 不可 | 不可 | **P1** | **L3** |

### 自動検出

精度の低下を招くキャストを自動検出するのは容易である。そのようなキャストが、プログラマが意図したものかどうかを判断するのは一般に不可能である。ヒューリスティックな警告は役に立つであろう。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.CAST.FTRUNC** | Cast: integer to floating point |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2025.2 | **CERT.NUM13.AIC** | Avoid implicit casts from integer data types to floating point data types |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.40 | **[V6011](https://pvs-studio.com/en/docs/warnings/v6011/)** | <br /> |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [FLP36-C. 整数型から浮動小数点型への変換時に精度を確保する](/sei-cert-c-coding-standard/rules/floating-point-flp/flp36-c) |

## 参考文献

|  |  |
| --- | --- |
| \[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS15)] | [§5.1.2, "Widening Primitive Conversion" ](http://docs.oracle.com/javase/specs/jls/se8/html/jls-5.html#jls-5.1.2) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM13-J. Avoid loss of precision when converting primitive integers to floating-point](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part32.html) LiveLesson |
