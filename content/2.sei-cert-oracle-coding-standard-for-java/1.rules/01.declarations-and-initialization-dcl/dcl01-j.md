---
title: "DCL01-J. Java標準ライブラリが使用するパブリック宣言された識別子を再利用しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - dcl
  - android-applicable
  - draft
  - android
  - move-to-guideline
  - rule
---

パブリックな識別子、インタフェース、ユーティリティクラス、Java標準ライブラリのパッケージと、同じ名前を再利用してはならない。

たとえば`Vector`クラスのようなパブリッククラスと同じ名前を持つ識別子を使うと、コードを後でメンテナンスする別のプログラマは、この識別子が`java.util.Vector`クラスのことではないとは知らず、オリジナルの`java.util.Vector`クラスを使うはずが独自の`Vector`を意図せず使用してしまうかもしれない。独自の`Vector`型が `java.util.Vector`のクラス名をシャドーイング(*shadow*)してしまうことは、『Java言語仕様』§6.3.2「オブスキュアな宣言」に記述されている通り \[[JLS 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)]。これはプログラムの意図せぬ動作を引き起こしかねない。

import文を正しく定義すればこの問題を解決できる。しかし、再利用した名前の定義を他のパッケージからインポートする場合に、要求時の型インポート宣言(*type-import-on-demand declaration*、Java言語仕様§7.5.2 「要求時の型インポート宣言」を参照\[[JLS 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)])を使用すると、どの定義を使うべきか混乱を招くかもしれない。さらによくある失敗は、コードを書いた「後」でインポート文を書いてしまうということである。これはIDEが自動的に行うために発生することも少なくない。こうなると名前の問題はより曖昧になる。Javaのインクルードパスに、本来意図した型より先に独自の型名が見つかると、それ以上検索は行われず、結果として気づかないうちに間違った型が適用されてしまう。

## 違反コード (クラス名)

以下の違反コード例では、クラス`java.util.Vector`と同じ名前を持つクラスを実装している。独自のクラスでは、`java.util.Vector`の`isEmpty()`メソッドをオーバーライドすることで、異なる条件に基づいて動作する`isEmpty()`を導入し、レガシーコードとやりとりしている。しかし、独自の`isEmpty()`を`java.util.Vector.isEmpty()`メソッドと勘違いしてコードを保守すると、プログラムの予期せぬ動作をするかもしれない。

::code-block{quality="bad"}
``` java
class Vector {
  private int val = 1;

  public boolean isEmpty() {
    if (val == 1) {   // 0ではなく1と比較する
      return true;
    } else {
      return false;
    }
  }
  // 他の機能は java.util.Vector と同じ
}

// import java.util.Vector; 略
public class VectorUser {
  public static void main(String[] args) {
    Vector v = new Vector();
    if (v.isEmpty()) {
      System.out.println("Vector is empty");
    }
  }
}
```
::

## 適合コード (クラス名)

以下の適合コードでは、クラス名に別の名前を使用しており、Java標準ライブラリのクラスをシャドーイングする可能性を排除している。

::code-block{quality="good"}
``` java
class MyVector {
  //Other code
}
```
::

シャドーイングされる元のクラスも独自に管理しているのであれば、Blochの『Effective Java』に従って元のクラスの設計方針を見直すほうがよいだろう \[[Bloch 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Bloch08)]。元のクラスをインタフェースに変更することで、`MyVector`が`Vector`インタフェースを実装するように宣言することが可能になる。このように変更することで、`MyVector`を使用することを意図したクライアントコードは、`Vector`の元の実装を使用するコードと互換性を保つことができる。

## リスク評価

パブリックな識別子を再利用すると、コードの可読性と保守性が低下する。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| DCL01-J | 低 | 低 | 可 | 不可 | **P2** | **L3** |

### 自動検出

自動化ツールを使うことで、Java標準ライブラリのパブリッククラスやインタフェースの名前の再利用を容易に検出することができる。

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [PRE04-C. 標準ヘッダファイル名を再利用しない](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre04-c) |
| [SEI CERT C++ Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/) | [VOID PRE04-CPP. Do not reuse a standard header file name](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/the-void/void-3-recommendations/void-rec-14-preprocessor-pre/void-pre04-cpp-do-not-reuse-a-standard-header-file-name/) |

## 参考文献

|  |  |
| --- | --- |
| \[[Bloch 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Bloch05)] | Puzzle 67, "All Strung Out" |
| \[[Bloch 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Bloch08)] | Item 16, "Prefer Interfaces to Abstract Classes" |
| \[[FindBugs 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-FindBugs08)] | <br /> |
| \[[JLS 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS05)] | [§6.3.2, "Obscured Declarations"<br />](http://java.sun.com/docs/books/jls/third_edition/html/names.html#6.3.2)[§6.3.1, "Shadowing Declarations"](http://java.sun.com/docs/books/jls/third_edition/html/names.html#6.3.1)<br />[§7.5.2, "Type-Import-on-Demand Declaration"<br />](http://java.sun.com/docs/books/jls/third_edition/html/packages.html#7.5.2)[§14.4.3, "Shadowing of Names by Local Variables"](http://java.sun.com/docs/books/jls/third_edition/html/statements.html#14.4.3) |
