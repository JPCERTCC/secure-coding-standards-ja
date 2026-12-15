---
title: "INT07-C. 数値には符号の有無を明示した char 型のみを使用する"
description: ""
legacy: true
lastUpdatedDate: "2020-06-16"
tags:
  - recommendation
  - fortify
  - char-strings
  - compass/rose
  - ldra
  - int
  - character
  - rose-complete
  - splint
  - exceptions
  - android-applicable
  - cwe-682
---

3つの型 `char`、`signed char`、および `unsigned char` を総称して*文字型(character type)*と呼ぶ。処理系は、`char` を、`signed char` または `unsigned char` の*いずれか*と同じ値の範囲、同じ表現形式、そして同じ動作をするものとして定義しなければならない。`char` はどちらに定義されたとしても、`signed char` とも `unsigned char` とも異なる型であり、それらと互換性は*ない*。

文字型変数に数値を格納し、使用するには、`signed char` もしくは `unsigned char` 型のみを使うこと。この方法が唯一型の符号を保証できる手段である。文字の表現に関する詳細は、「[STR00-C. 文字の表現には適切な型を使用する](/sei-cert-c-coding-standard/recommendations/characters-and-strings-str/str00-c)」を参照のこと。

## 違反コード

以下のコード例では、`char` 型の変数 `c` は符号付きかもしれないし、符号無しかもしれない。文字型が8ビットの2の補数表現であると仮定すると、このコードは `i/c = 5` (符号無し) あるいは `i/c = -17` (符号付き) のいずれかを出力する。これらの整数が符号付きであるか符号無しであるかを知らずして、プログラムの正しさを判断することは難しい。

::code-block{quality="bad"}
``` c
char c = 200;
int i = 1000;
printf("i/c = %d\n", i/c);
```
::

## 適合コード

以下の適合コードでは、変数 `c` を `unsigned char` として宣言している。つづく除算演算は `char` の符号に左右されることなく、予測可能な結果になる。

::code-block{quality="good"}
``` c
unsigned char c = 200;
int i = 1000;
printf("i/c = %d\n", i/c);
```
::

## 例外

**INT07-EX1:** 「[FIO34-C. 文字入出力関数の返り値の取得には int 型を使用する](/sei-cert-c-coding-standard/rules/input-output-fio/fio34-c)」は `int` 型の返り値を返す文字入出力関数について言及している。これらの関数は返り値を算術型で返すが、値は本質的には数値ではないため、その値を後で `char` 型変数に格納してもよい。

## リスク評価

コード上はごく小さなエラーだが、きわめて幅広い範囲の深刻な脆弱性を招く可能性がある。最低でも、このエラーが原因で異なるプラットフォームで予期せぬ数値になる可能性がある。予期せぬ整数値が配列やポインタに利用されると、バッファオーバーフローや無効なメモリアクセスを引き起こすおそれがある。

| レコメンデーション | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| INT07-C | 中 | 中 | 中 | **P8** | **L2** |

### 自動検出（最新の情報は[こちら](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/recommendations/integers-int/int07-c/#INT07-C.Useonlyexplicitlysignedorunsignedchartypefornumericvalues-AutomatedDetection)）

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Compass/ROSE](https://www.securecoding.cert.org/confluence/display/seccode/Rose) |  |  | このレコメンデーションの違反を検出できる。特に、(`signed` もしくは `unsigned` 修飾子がついていない) `char` 型の値が数式に出現すると警告を発する。 |
| ECLAIR | 1.1 | **idb_charplan** | 実装済み |
| [Fortify SCA](https://www.securecoding.cert.org/confluence/display/seccode/Fortify) | 5.0 |  | CERT C Rule Packを使ってこのレコメンデーションの違反を検出できる |
| LDRA tool suite | V. 8.5.4 | **93 S**<br />**329 S**<br />**432 S**<br />**458 S** | 実装済み |
| [Splint](https://www.securecoding.cert.org/confluence/display/seccode/Splint) | V. 3.1.1 |  |  |
| PRQA QA-C | 8.1 | **3711<br />3722<br />3733<br />3744<br />3755<br />3766<br />3777<br />3788<br />3850<br />3863<br />3911<br />3922<br />3933<br />3944<br />3955<br />3966<br />3977<br />3988<br />4050<br />4063** | 部分的に実装済み |

## 関連するガイドライン

|  |  |
| --- | --- |
| CERT C++ Coding Standard | INT07-CPP. Use only explicitly signed or unsigned char type for numeric values |
| ISO/IEC TR 24772:2013 | Bit Representations \[STR] |
| MISRA C:2012 | Rule 10.1 (required)<br />Rule 10.3 (required)<br />Rule 10.4 (required) |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-682](http://cwe.mitre.org/data/definitions/682.html), Incorrect calculation |
