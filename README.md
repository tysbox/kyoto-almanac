# 「旬巡」京歳時記 — Kyoto Almanac Quest

京都の移ろいゆく季節を「歳時記（七十二候）・京都カレンダー（行事）・時節の過ごし方（行動カード）」の3層で巡る、日英バイリンガル対応のインタラクティブ歳時記Webアプリケーションです。

和紙（`#EEEFE6`）・墨色（`#2B2F36`）・金茶（`#7A5810`）を基調としたデザインに、選択した七十二候や8季節に応じて平安の配色美である**襲（かさね）の色目**グラデーションが動的に変化します。

---

## 主な特徴

- **日英バイリンガル切替（JP / EN）**: ヘッダー右上のボタンで全UI・解説・検索を日本語／英語で即時切替。
- **4つの体験ビュー**:
  1. **ポータル画面（Portal View）**: 今日の七十二候の気配、日付指定、8季節セレクター、キーワード＆6カテゴリー逆引き検索。
  2. **3層統合ビュー（3-Layer Almanac View）**: 第1層（七十二候・旬・解説）・第2層（該当時期の京都カレンダー横スクロール）・第3層（時間帯 × 空模様フィルター付きの過ごし方カード一覧）。
  3. **逆引き検索結果ビュー（Search View）**: 自由キーワードおよび「草花・食材・料理・景色・庭園・天候」の6プルダウンによる横断検索と該当季節へのジャンプ。
  4. **行動詳細ボトムシート（Action Detail Bottom Sheet）**: 五感のレンズ、空間に溶け込む所作（マナー翻訳）、ゆかりの場所、共有テキストコピー。
- **ビルド不要の単体動作**: 静的HTML + CSS + JavaScript（Tailwind CSS / SheetJS CDN利用）で構成されており、そのままブラウザで開いて利用できます。

---

## データ構造（8季節・72候・96行事・80カード）

マスターデータ（`data/master/Shinso_Saijiki_Master_v5_Batch4_Complete80.xlsx`）およびアプリ内蔵JSONは、以下の4つのデータテーブルで構成されています（Excelブックには集計用の `Summary_Dashboard` シートも含まれます）。

| シート名 | 件数 | 内容 |
| --- | --- | --- |
| `M_Seasons_8` | 8季節 | 京都独自の8つの季節区分（早春〜厳冬）、時期、気候概要、襲の色目（上下2色のHEX値） |
| `L1_72Kou` | 72候 | 二十四節気・七十二候（`K01`〜`K72`）、開始/終了日（`MMDD`）、エッセイ、旬の気配、候ごとの襲の色目 |
| `L2_Calendar` | 96行事 | 京都市内の祭礼・神事・法要・縁日・特別拝観・花の見頃（日程ルール・会場・由来・公式URL） |
| `L3_ActionCards` | 80カード | 4つの漢字アクション（観・味・歩・調）に基づく体験ガイド（時間帯・空模様・エリア分散・五感のレンズ・所作） |

---

## Excel直接読込の仕組み

`kyoto_almanac_quest.html` には初期表示用の8季節・72候・96行事・80カードが `<script id="saijiki-embedded-data" type="application/json">` として埋め込まれていますが、フッターの **「Excelデータを反映」** ボタンからローカルのExcelファイルを直接読み込むことも可能です。

1. ブラウザ上で [SheetJS (`xlsx-0.20.3`)](https://cdn.sheetjs.com/) を読み込み、`FileReader.readAsArrayBuffer()` を使ってクライアントサイドのみで解析します（外部サーバーへのアップロードは行いません）。
2. ブック内の `M_Seasons_8` / `L1_72Kou` / `L2_Calendar` / `L3_ActionCards` の各シートを `XLSX.utils.sheet_to_json()` でパースし、アプリケーションの `state.data` を差し替えて即時再描画します。
3. **「初期データに戻す」** ボタンで、いつでも内蔵データセットに復帰できます。

---

## ディレクトリ構成

```text
Kyoto Almanac Quest/
├── kyoto_almanac_quest.html                         # アプリ本体（ポータル / 3層ビュー / 検索 / ボトムシート / 内蔵JSON）
├── styles/
│   └── almanac.css                                  # 和紙・墨色・金茶・襲の色目・カード・ボトムシートのスタイル定義
├── data/
│   └── master/
│       └── Shinso_Saijiki_Master_v5_Batch4_Complete80.xlsx  # マスターデータExcel
├── docs/                                            # 企画・調査資料用ディレクトリ
├── .gitignore
└── README.md
```

---

## ローカルでの起動方法

### 方法1: HTMLファイルを直接開く（最も簡単）
`kyoto_almanac_quest.html` をダブルクリック、またはブラウザへドラッグ＆ドロップして開きます（`styles/almanac.css` は相対パスで読み込まれるため、同フォルダ構成のまま開いてください）。

> **注意**: スタイル適用・Excel読込・Webフォントにはインターネット接続（Tailwind CSS / SheetJS / Google Fonts CDN）を利用します。

### 方法2: ローカルHTTPサーバーで起動する（推奨）
プロジェクトルートで以下のいずれかを実行し、ブラウザで `http://localhost:8000/kyoto_almanac_quest.html` を開きます。

```bash
# Python 3 を使用する場合
python3 -m http.server 8000

# Node.js (npx serve) を使用する場合
npx serve .
```
