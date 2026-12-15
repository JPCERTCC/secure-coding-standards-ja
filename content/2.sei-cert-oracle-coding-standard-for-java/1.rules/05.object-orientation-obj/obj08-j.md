---
title: "OBJ08-J. 入れ子クラスから外側のクラスのprivateメンバを公開しない"
description: ""
legacy: true
lastUpdatedDate: "2012-01-19"
tags:
  - android-applicable
  - obj
  - draft
  - capability
  - exportable-c++
  - analyzable
  - rule
---

入れ子クラスとは、クラスあるいはインタフェースの本体内で宣言されたクラスである\[JLS 2005]。セマンティクスをよく理解しないまま入れ子クラスを使用すると、間違いが発生しやすい。（入れ子クラスのセマンティクスとして）よく言われるのは、入れ子クラスだけがその外側にあるクラスのコンテンツにアクセスできる、というものである。入れ子クラスが`public`宣言されている、あるいは入れ子クラスが`public`メソッドやコンストラクタを持つ場合、外側のクラスの`private`フィールドは、入れ子クラスからアクセスできるのはもちろん、同一パッケージの他のクラスからもアクセスすることができる。そのため、入れ子クラスは、外側のクラスの`private`メンバを、外部のクラスやパッケージからアクセスできるようにしてはならない。

また、*Java言語仕様*「[§8.3](http://java.sun.com/docs/books/jls/third_edition/html/classes.html#8.3) フィールド宣言」には以下のような記載がある\[JLS 2005]。

> スーパークラスの`private`フィールドが、サブクラスでアクセス可能となる場合があることに注意されたい（たとえば双方のクラスが同じクラスのメンバである場合）。しかしながら`private`フィールドがサブクラスへと継承されることはない。

## 違反コード

以下の違反コード例では、`private`宣言されている`(x,y)`座標を内部クラスの`getPoint()`メソッドを通じて外部に公開している。そのため、同じパッケージに属する`AnotherClass`クラスはこの情報にアクセスすることができる。

::code-block{quality="bad"}
``` java
class Coordinates {
  private int x;
  private int y;

  public class Point {
    public void getPoint() {
      System.out.println("(" + x + "," + y + ")");
    }
  }
}

class AnotherClass {
  public static void main(String[] args) {
    Coordinates c = new Coordinates();
    Coordinates.Point p = c.new Point();
    p.getPoint();
  }
}
```
::

## 適合コード

内部のクラスやそのメソッドとコンストラクタを隠蔽するには、内部のクラスの宣言に `private` 修飾子をつける。

::code-block{quality="good"}
``` java
class Coordinates {
  private int x;
  private int y;

  private class Point {
    private void getPoint() {
      System.out.println("(" + x + "," + y + ")");
    }
  }
}

class AnotherClass {
  public static void main(String[] args) {
    Coordinates c = new Coordinates();
    Coordinates.Point p = c.new Point();    // コンパイルできない
    p.getPoint();
  }
}
```
::

`AnotherClass` は、`private` 宣言されたクラスにアクセスしようとしているので、コンパイルエラーになる。

## リスク評価

Java 言語では、内部クラスが存在する場合、`private` メンバへのアクセス制限が弱められ、セキュリティ上の問題となる可能性がある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| OBJ08-J | 中 | 中 | 中 | **P8** | **L2** |

### 自動検出

`private` でないメソッドやコンストラクタを定義する`private`でない内部クラスを検出するのは容易である。

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-492](http://cwe.mitre.org/data/definitions/492.html). Use of Inner Class Containing Sensitive Data |

## 参考文献

|  |  |
| --- | --- |
| \[JLS 2005] | [§8.1.3, Inner Classes and Enclosing Instances](http://java.sun.com/docs/books/jls/third_edition/html/classes.html#8.1.3) |
|  | [§8.3, Field Declarations](http://java.sun.com/docs/books/jls/third_edition/html/classes.html#8.3) |
| \[Long 2005] | §2.3, Inner Classes |
| \[McGraw 1999] | Securing Java, Getting Down to Business with Mobile Code |
