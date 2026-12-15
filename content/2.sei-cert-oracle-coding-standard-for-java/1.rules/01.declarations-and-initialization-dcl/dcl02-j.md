---
title: "DCL02-J. 拡張 for 文ではコレクションの要素を変更しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - dcl
  - android-applicable
  - draft
  - analyzable
  - rule
---

拡張`for`文は、[コレクション](http://docs.oracle.com/javase/tutorial/collections/index.html)と[配列](http://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html)に対する繰り返し処理のために設計されている。

『Java言語仕様』[§14.14.2「拡張`for`文」](https://docs.oracle.com/javase/specs/jls/se8/html/jls-14.html#jls-14.14.2)\[[JLS 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS14)] では、以下の例が示されている。

> 拡張`for`文は、以下に示す通常の`for`文と等価である。
> 
> ``` java
> for (I #i = Expression.iterator(); #i.hasNext(); ) {
>     {VariableModifier} TargetType Identifier =
>         (TargetType) #i.next();
>     Statement
> }
> ```
> 
> `#i`は、拡張`for`文により自動で生成される識別子で、スコープ内にある他の識別子（自動で生成されたものもそうでないものも）とは区別される。

通常の`for`文とは異なり、ループ変数への代入は、元のコレクションと配列や繰り返しの順序に影響を与えない。つまり、ループ変数への代入と、ループ本体をスコープとしループのイテレータが参照するオブジェクトを初期値とする変数を変更することは、等価である。このようにループ変数に変更を加えることは、必ずしも間違いであるとは言えないが、ループの動作が分かりづらくなるだろうし、そもそもプログラマが拡張`for`文の動作を誤解していることを意味するかもしれない。

拡張`for`文のループ変数は必ず`final`宣言すること。`final`宣言することで、コンパイラはループ変数への代入を検出し、変数への代入を拒む。

## 違反コード

以下の違反コード例では、拡張`for`文を用いて整数のコレクションに対する処理を行っている。同時に、後の処理のためコレクションの最初の要素を変更することを意図している。

::code-block{quality="bad"}
``` java
List<Integer> list = Arrays.asList(new Integer[] {13, 14, 15});
boolean first = true;

System.out.println("Processing list...");
for (Integer i: list) {
  if (first) {
    first = false;
    i = new Integer(99);
  }
  System.out.println(" New item: " + i);
  // iを処理する
}

System.out.println("Modified list?");
for (Integer i: list) {
  System.out.println("List item: " + i);
}
```
::

しかし、このコードは実際にはリストを変更せず、プログラムの出力は以下のようになる。

> Processing list...
> New item: 99
> New item: 14
> New item: 15
> Modified list?
> List item: 13
> List item: 14
> List item: 15

## 適合コード

`i`を`final`で宣言すると、`i`に新しい値を代入することをコンパイラが許可しないため、この問題への対策になる。

::code-block{quality="bad"}
``` java
// ...
for (final Integer i: list) {
  if (first) {
    first = false;
    i = new Integer(99); // コンパイルエラー：変数 'i' はすでに代入されている可能性があります
  }
// ...
```
::

## 適合コード

以下の適合コードは、実際のリストはそのままに、「変更された」リストを処理する。

::code-block{quality="good"}
``` java
// ...

for (final Integer i: list) {
  Integer item = i;
  if (first) {
    first = false;
    item = new Integer(99);
  }
  System.out.println(" New item: " + item);
  // 要素を処理する
}

// ...
```
::

## リスク評価

拡張`for`文(`for-each`文)のループ変数への代入は、元のコレクションと配列や繰り返し処理の順序に影響を与えない。これは、プログラマを混乱させたり、データを壊れやすく不整合な状態に置きかねない。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| DCL02-J | 低 | 低 | 可 | 不可 | **P2** | **L3** |

### 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **JD.UNMOD** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.DCL02.ITMOD** | Do not modify collection while iterating over it |

## 参考文献

|  |  |
| --- | --- |
| \[[JLS 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] | [§14.14.2, "The Enhanced `for` Statement"](http://java.sun.com/docs/books/jls/third_edition/html/statements.html#14.14.2) |
