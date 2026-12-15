---
title: "FIO10-J. read() を使って配列にデータを読み込むときには配列への読み込みが意図した通りに行われたことを確認する"
description: ""
legacy: true
lastUpdatedDate: "2026-07-14"
tags:
  - fio
  - draft
  - android-applicable
  - rule
---

`InputStream`クラスおよび`Reader`クラスとそれらのサブクラスの`read()`メソッドの一般契約は、バイト配列もしくは文字配列にどう書き込むかという点において複雑である。Java API 仕様 \[API 2006] には、`InputStream`クラスの `read(byte[], int, int)` メソッドは以下の動作をすると記されている。

> このメソッドのデフォルトの実装は、入力データが要求された長さに達するか、EOFを検出するか、例外が投げられるまでブロックする。サブクラスではこのメソッドをより効率的な実装にすることが推奨される。

一方、`read(byte[])`メソッドについては以下のように記されている。

> 入力ストリームから、あるバイト数だけ読み取り、バッファ配列`b`にデータを格納する。実際に読み取られたバイト数が整数値で返される。読み取られるバイト数は、最大で `b`の長さに等しい。

`read()` メソッド群は、読み取り可能な入力データを見つけるやいなやリターンする。つまり、配列の要素すべてを満たすほどの数のデータがなかった場合、これらのメソッドはその時点で読み込みを終了する場合がある。

`read()` メソッドの返り値を無視することは、「[EXP00-J. メソッドの返り値を無視しない](/sei-cert-oracle-coding-standard-for-java/rules/expressions-exp/exp00-j)」に違反する。たとえ返り値を検証していても、セキュリティ上の問題が発生する可能性はある。なぜなら、`read()`メソッドのデフォルトの動作は、配列全体がデータで埋められることを保証しないからである。したがって、`read()`メソッドを使って配列を埋める場合、`read()` の返り値をチェックし、配列の一部しかデータで埋められていない場合にも対処しなくてはならない。その場合の選択肢としては、残りの配列をデータで埋める、データで満たされている配列の一部のみを使って動作する、例外を投げるなどが考えられるであろう。

このルールは、配列を引数にとる`read()`メソッドにのみ適用される。1バイト読み取る場合は、引数を取らず`int`を返り値とする`InputStream.read()`メソッドを呼び出せばよい。1文字読み取る場合は、引数を取らず読み取った文字を`int`として返す `Reader.read()` メソッドを呼び出せばよい。

## 違反コード (`read()`)

以下の違反コード例では、`UTF-8`にエンコードされた`1024`バイトのデータを`InputStream`から読み取り、`String`として返そうとしている。`String` を作成する際に明示的に文字エンコーディングを指定しており、「[IDS13-J. ファイル入出力やネットワーク入出力の両端で互換性のある文字エンコーディングを使う](/sei-cert-oracle-coding-standard-for-java/rules/input-validation-and-data-sanitization-ids/ids13-j)」に適合している。

::code-block{quality="bad"}
``` java
public static String readBytes(InputStream in) throws IOException {
  byte[] data = new byte[1024];
  if (in.read(data) == -1) {
    throw new EOFException();
  }
  return new String(data, "UTF-8");
}
```
::

プログラマは`read()`メソッドの一般契約を正しく理解しておらず、意図したデータを完全に読み取れない可能性がある。読み取るデータは1024バイトより少なく、続きのデータがまだ 入力ストリームに残っているかもしれない。

## 適合コード (複数の `read()` 呼出し)

以下の解決法では、読み取られた総バイト数に応じて残りバイト数のオフセットを調整し、求められるすべてのバイトをバッファに読み込んでいる。また、データが完全に読み取られてから文字列を作成することで、マルチバイト文字を分割してしまうことを避けている。(詳しくは「[IDS10-J. 一文字を構成するデータを分割しない](/sei-cert-oracle-coding-standard-for-java/rules/input-validation-and-data-sanitization-ids/ids10-j)」を参照。)

::code-block{quality="good"}
``` java
public static String readBytes(InputStream in) throws IOException {
  int offset = 0;
  int bytesRead = 0;
  byte[] data = new byte[1024];
  while ((bytesRead = in.read(data, offset, data.length - offset)) 
    != -1) {
    offset += bytesRead;
    if (offset >= data.length) {
      break;
    }
  }
  String str = new String(data, "UTF-8");
  return str;
}
```
::

## 適合コード (`readFully()`)

引数がないあるいは引数が1つの`DataInputStream`クラスの`readFully()`メソッドは、要求されたすべてのデータを読み取るか、そうでなければ例外を投げる。これらのメソッドは、必要なバイト数を読み取る前に入力の終端に達した場合、`EOFException` を投げる。また、なんらかの I/O エラーが生じた場合は `IOException` を投げる。

::code-block{quality="good"}
``` java
public static String readBytes(FileInputStream fis) 
                               throws IOException {
  byte[] data = new byte[1024];
  DataInputStream dis = new DataInputStream(fis);
  dis.readFully(data);
  String str = new String(data, "UTF-8");
  return str;
}
```
::

## リスク評価

`read()`メソッドの使用を誤ると、読み取るバイト数が期待したものと異なったり、文字データの並びが誤って解釈されることにつながる。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| FIO10-J | 低 | 低 | 中 | **P2** | **L3** |

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-135](http://cwe.mitre.org/data/definitions/135.html). Incorrect calculation of multi-byte string length |

## 参考文献

|  |  |
| --- | --- |
| \[API 2006] | Class `InputStream`, `DataInputStream` |
| \[Chess 2007] | 8.1 Handling Errors with Return Codes |
| \[Harold 1999] | Chapter 7: Data Streams, Reading Byte Arrays |
| \[Phillips 2005] |  |
