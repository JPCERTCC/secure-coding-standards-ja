---
title: "MET09-J. equals() メソッドを実装するクラスでは hashCode() メソッドも実装する"
description: ""
legacy: true
lastUpdatedDate: "2011-11-28"
tags:
  - met
  - android-applicable
  - android
  - analyzable
  - rule
---

`Object.equals()`メソッドをオーバーライドするクラスは `Object.hashCode()`メソッドもオーバーライドしなくてはならない。`java.lang.Object`クラスでは、`equals`メソッドを使って等価であると評価される2つのオブジェクトはすべて、`hashCode()`メソッドの呼び出し結果が同じ整数値になることを要求している。\[API 2006]

`equals()`メソッドはオブジェクト同士の論理的等価性を評価するために用いられる。したがって、等価なオブジェクトに`hashCode()`メソッドを適用した結果は同じ値でなければならない。この契約に従わない実装を行うと、プログラムの欠陥になる。

## 違反コード

以下の違反コードでは、`HashMap`を使ってクレジットカード番号と文字列を関連づけ、続いてクレジットカード番号に関連づけられた文字列を取得しようとしている。取得される値は`4111111111111111`であるはずが、実際には`null`が取得される。

::code-block{quality="bad"}
``` java
public final class CreditCard {
  private final int number;

  public CreditCard(int number) {
    this.number = number;
  }

  public boolean equals(Object o) {
    if (o == this) {
      return true;
    } 
    if (!(o instanceof CreditCard)) {
      return false;
    }
    CreditCard cc = (CreditCard)o;
    return cc.number == number; 
  }

  public static void main(String[] args) {
    Map<CreditCard, String> m = new HashMap<CreditCard, String>();
    m.put(new CreditCard(100), "4111111111111111");
    System.out.println(m.get(new CreditCard(100)));  
  }
}
```
::

このように間違った動作をする原因は、`CreditCard`クラスでは`equals`メソッドをオーバーライドしているが、`hashCode`メソッドをオーバーライドしていないからである。したがって、デフォルトの`hashCode`メソッドが使われ、オブジェクトが論理的には同一であっても異なる値を返してしまう。このため、異なるハッシュバケツを参照してしまい、`get()`メソッドは意図した値を見つけることができない。さらにこのコードは、`main()`でクレジットカード番号を指定しており、「[MSC03-J. センシティブな情報をハードコードしない](/sei-cert-oracle-coding-standard-for-java/rules/miscellaneous-msc/msc03-j)」にも違反している。

## 適合コード

以下の解決法では `hashCode()`もオーバーライドしており、`equals()`メソッドが同一であると見なすインスタンスに対して同一の値を生成することを保証している。Bloch はこのようなハッシュ関数の実装方法について詳細に検討している。\[Bloch 2008]

::code-block{quality="good"}
``` java
public final class CreditCard {
  private final int number;
  
  public CreditCard(int number) {
    this.number = number;
  }

  public boolean equals(Object o) {
    if (o == this) {
      return true;
    } 
    if (!(o instanceof CreditCard)) {
      return false;
    }
    CreditCard cc = (CreditCard)o;
    return cc.number == number; 
  }

  public int hashCode() {
    int result = 17;
    result = 31 * result + number;
    return result;
  }

  public static void main(String[] args) {
    Map<CreditCard, String> m = new HashMap<CreditCard, String>();
    m.put(new CreditCard(100), "4111111111111111");
    System.out.println(m.get(new CreditCard(100)));
  }
}
```
::

## リスク評価

`hashCode`メソッドをオーバーライドせずに`equals`メソッドをオーバーライドすると、予期せぬ結果をもたらす。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| MET09-J | 低 | 低 | 高 | **P1** | **L3** |

### 自動検出

`equals()`メソッドと`hashCode()`メソッドのいずれか一方のみをオーバーライドしているクラスの検出は容易であるが、これらのメソッドが相互に一貫性を持つかどうかを判別するのは一般に困難である。ヒューリスティックな手法が役に立つ可能性はある。

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-581](http://cwe.mitre.org/data/definitions/581.html). Object model violation: Just one of `equals` and `hashcode` Defined |

## 参考文献

|  |  |
| --- | --- |
| \[API 2006] | [Class Object](http://java.sun.com/javase/6/docs/api/java/lang/Object.html) |
| \[Bloch 2008] | Item 9. Always override `hashCode` when you override `equals` |
