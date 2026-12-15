---
title: "MET03-J. セキュリティチェックを行うメソッドは private もしくは final 宣言する"
description: ""
legacy: true
lastUpdatedDate: "2012-02-06"
tags:
  - android-implementation-detail-java
  - met
  - deprecated-applet
  - draft
  - android
  - rule
---

セキュリティチェックを行うメンバメソッドが`final`宣言されていないと、悪意あるサブクラスがそのメソッドをオーバーライドし、セキュリティチェックを削除してしまう危険がある。オーバーライドされる危険を防ぐために、これらのメソッドは`private`もしくは`final`宣言しなければならない。

## 違反コード

以下の違反コードでは、サブクラスが`readSensitiveFile()`メソッドをオーバーライドし、本来行うべきセキュリティチェックを削除できる。

::code-block{quality="bad"}
``` java
public void readSensitiveFile() {
  try {
    SecurityManager sm = System.getSecurityManager();
    if (sm != null) {  // ファイルの読取り権限をチェック
      sm.checkRead("/temp/tempFile");
    }
    // ファイルにアクセスする
  } catch (SecurityException se) {
    // 例外をログに保存
  }
}
```
::

## 適合コード

以下の適合コードでは、`readSensitiveFile()`メソッドを`final`宣言することで、オーバーライドを防いでいる。

::code-block{quality="good"}
``` java
public final void readSensitiveFile() {
  try {
    SecurityManager sm = System.getSecurityManager();
    if (sm != null) {  // ファイルの読取り権限をチェック
      sm.checkRead("/temp/tempFile");
    }
    // ファイルにアクセスする
  } catch (SecurityException se) {
    // 例外をログに保存
  }
}
```
::

## 適合コード

以下の適合コードでは、`readSensitiveFile()`メソッドを`private`宣言することで、オーバーライドを防いでいる。

::code-block{quality="good"}
``` java
private void readSensitiveFile() {
  try {
    SecurityManager sm = System.getSecurityManager();
    if (sm != null) {  // ファイルの読取り権限をチェック
      sm.checkRead("/temp/tempFile");
    }
    // ファイルにアクセス
  } catch (SecurityException se) {
    // 例外をログに保存
  }
}
```
::

## 例外

**MET03-EX0:** クラス自体を`final`宣言している場合、メンバメソッドをオーバーライドすることができないため、このルールの適用外である。

## リスク評価

クラスのメソッドを`private`もしくは`final`宣言しないと、悪意あるサブクラスが、メソッドの中で行われるセキュリティチェックを回避する可能性がある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| MET03-J | 中 | 中 | 中 | **P8** | **L2** |

## 参考文献

|  |
| --- |
| \[Ware 2008] |
