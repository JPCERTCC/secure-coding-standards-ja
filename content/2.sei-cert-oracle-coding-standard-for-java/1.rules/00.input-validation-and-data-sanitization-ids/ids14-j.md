---
title: "IDS14-J. hiddenが指定された入力欄の内容を信頼しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - ids
  - rule
---

HTMLでは、ウェブフォームのフィールドに`type=hidden`を指定できる。`hidden`が指定されたフィールドはサーバに値を送るが、ユーザにはその内容を変更する手段が提供されない。しかし、攻撃者がこれらの内容を変更する手段は存在する。また、パラメータの取得に`GET`フォームを使うウェブサーブレットは、URLを通じてこれらのパラメータを受け入れる場合もある。URLでは、ユーザがウェブリクエストで任意のパラメータ名と値を設定できる。したがって、`hidden`が指定された入力欄は、通常の入力欄より信頼できると考えるべきではない。

## 違反コード

以下の違反コード例は、通常のフィールドと`hidden`が指定されたフィールドを受け入れ、ユーザにエコーバックするサーブレットを示している。通常のパラメータはブラウザに渡される前に無害化されるが、`hidden`が指定されたフィールドは無害化されない。

::code-block{quality="bad"}
``` java
public class SampleServlet extends HttpServlet {

  public void doGet(HttpServletRequest request, HttpServletResponse response)
    throws IOException, ServletException {
    response.setContentType("text/html");
    PrintWriter out = response.getWriter();
    out.println("<html>");

    String visible = request.getParameter("visible");
    String hidden = request.getParameter("hidden");

    if (visible != null || hidden != null) {
      out.println("Visible Parameter:");
      out.println( sanitize(visible));
      out.println("<br>Hidden Parameter:");
      out.println(hidden);
    } else {
      out.println("<p>");
      out.print("<form action=\"");
      out.print("SampleServlet\" ");
      out.println("method=POST>");
      out.println("Parameter:");
      out.println("<input type=text size=20 name=visible>");
      out.println("<br>");

      out.println("<input type=hidden name=hidden value=\'a benign value\'>");
      out.println("<input type=submit>");
      out.println("</form>");
    }
  }

  public void doPost(HttpServletRequest request, HttpServletResponse response)
    throws IOException, ServletException {
    doGet(request, response);
  }

  // 渡された文字列から、HTMLでセンシティブな文字を取り除く。
  public static String sanitize(String message) {
    // ...
  }
}
```
::

`param1`が渡されると、ウェブページは以下のように表示される。

> Visible Parameter: param1
> Hidden Parameter: a benign value

しかし、以下のようにURLにエンコードすることで、攻撃者は`hidden`が指定されたパラメータの値を容易に設定できる。

> http://localhost:8080/sample/SampleServlet?visible=dummy&hidden=%3Cfont%20color=red%3ESurprise%3C/font%3E!!!

このURLがブラウザに渡されると、ブラウザは以下のように表示する。

> Visible Parameter: dummy 
> Hidden Parameter: Surprise!!!

## 適合コード

以下の適合コードでは、通常のパラメータに適用されるものと同じ無害化処理が`hidden`が指定されたパラメータにも適用される。

::code-block{quality="good"}
``` java
public class SampleServlet extends HttpServlet {
  public void doGet(HttpServletRequest request, HttpServletResponse response)
    throws IOException, ServletException {
    response.setContentType("text/html");
    PrintWriter out = response.getWriter();
    out.println("<html>");

    String visible = request.getParameter("visible");
    String hidden = request.getParameter("hidden");

    if (visible != null || hidden != null) {
      out.println("Visible Parameter:");
      out.println( sanitize(visible));
      out.println("<br>Hidden Parameter:");
      out.println( sanitize(hidden));          // hiddenが指定された変数を無害化する
    } else {
      out.println("<p>");
      out.print("<form action=\"");
      out.print("SampleServlet\" ");
      out.println("method=POST>");
      out.println("Parameter:");
      out.println("<input type=text size=20 name=visible>");
      out.println("<br>");

      out.println("<input type=hidden name=hidden value=\'a benign value\'>");
      out.println("<input type=submit>");
      out.println("</form>");
    }
  }

  public void doPost(HttpServletRequest request, HttpServletResponse response)
    throws IOException, ServletException {
    doGet(request, response);
  }

  // 渡された文字列から、HTMLでセンシティブな文字を取り除く。
  public static String sanitize(String message) {
    // ...
  }
}
```
::

この結果、悪意あるURLがブラウザに入力されると、サーブレットは以下のように表示する。

> Visible Parameter: dummy 
> Hidden Parameter: \<font color=red>Surprise\</font>!!!

## リスク評価

`hidden`が指定された入力欄の内容を信頼すると、様々な厄介な問題を引き起こす可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| IDS14-J | 高 | 中 | 不可 | 不可 | **P6** | **L2** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [The Checker Framework](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/the-checker-framework/) | 2.1.3 | **Tainting Checker** | Trust and security errors (see Chapter 8) |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.IO.INJ.CODE**<br />**JAVA.IO.INJ.COMMAND**<br />**JAVA.IO.INJ.XSS**<br />**JAVA.IO.INJ.DLL**<br />**JAVA.IO.INJ.DENIAL**<br />**JAVA.IO.TAINT.REFLECTION**<br />**JAVA.IO.INJ.SQL**<br />**JAVA.IO.TAINT.TRUSTED**<br />**JAVA.IO.TAINT.BUNDLE**<br />**JAVA.IO.TAINT.CONTROL**<br />**JAVA.IO.TAINT.EVAL**<br />**JAVA.IO.TAINT.HTTP**<br />**JAVA.IO.TAINT.DEVICE**<br />**JAVA.IO.TAINT.LDAP.ATTR**<br />**JAVA.IO.TAINT.LDAP.FILTER**<br />**JAVA.IO.TAINT.LOG**<br />**JAVA.IO.TAINT.MESSAGE**<br />**JAVA.IO.TAINT.ADDR**<br />**JAVA.IO.TAINT.PATH**<br />**JAVA.IO.TAINT.REGEX**<br />**JAVA.IO.TAINT.RESOURCE**<br />**JAVA.IO.TAINT.SESSION**<br />**JAVA.IO.TAINT.URL**<br />**JAVA.IO.TAINT.XAML**<br />**JAVA.IO.TAINT.XML**<br />**JAVA.IO.TAINT.XPATH<br />JAVA.IO.INJ.XSS.EMWP<br />** | Code Injection (Java)<br />Command Injection (Java)<br />Cross Site Scripting (Java)<br />DLL Injection (Java)<br />DOS Injection (Java)<br />Reflection Injection (Java)<br />SQL Injection (Java)<br />Tainted @Trusted Value (Java)<br />Tainted Bundle (Java)<br />Tainted Control (Java)<br />Tainted Expression Evaluation (Java)<br />Tainted HTTP Response (Java)<br />Tainted Hardware Device Property (Java)<br />Tainted LDAP Attribute (Java)<br />Tainted LDAP Filter (Java)<br />Tainted Log (Java)<br />Tainted Message (Java)<br />Tainted Network Address (Java)<br />Tainted Path (Java)<br />Tainted Regular Expression (Java)<br />Tainted Resource (Java)<br />Tainted Session (Java)<br />Tainted URL (Java)<br />Tainted XAML (Java)<br />Tainted XML (Java)<br />Tainted Xpath (Java)<br />Cross Site Scripting In Error Message Web Page (Java) |
| Fortify | 6.10.0120 | **Hidden_Field** | Implemented |

## 参考文献

|  |  |
| --- | --- |
| \[[Fortify 2014](https://www.securecoding.cert.org/confluence/display/java/AA.+References#AA.References-Fortify14)] | [Fortify Diagnostic](http://www.hpenterprisesecurity.com/vulncat/en/vulncat/html/hidden_field.html) |
