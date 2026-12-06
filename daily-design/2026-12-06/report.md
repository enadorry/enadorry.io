# 2026年12月6日　制作の材料帳

前日の「作品ライトテーブル」は図版を送って見る入口だった。今日は使った技術を索引にした。表紙の写真札から作品を開くか、Unity、ESP32、C#、Web、Python、Web Audio、noteを組み合わせて探せる。内部ページも生成りの紙色、藍の文字、同じナビと作品ビューアで統一した。

## 採用した制作指示

「技術ごとにラベル付きのチェックボックスを置き、選択したすべての条件に合う作品を表示する。選択結果の件数と解除操作を近くに置く。カードには使った技術を短いタグで印刷する」。複数選択の見せ方とタグの用途を参照した。[GOV.UK Checkboxes](https://design-system.service.gov.uk/components/checkboxes/)・[USWDS Tag](https://designsystem.digital.gov/components/tag/)

[DesignBookmark Motion](https://designbookmark.com/motion) の各項目でCodex用コピーボタンの本文を取得し、リンク先のデモとJS・CSS・共通のばね処理を読んだ。6件の指示に共通する要点は「動作例と隣接ファイルを先に読み、既存の技術スタックでばねの感触を再現し、サイトの色・書体・文言を使い、操作して確かめる」。以下は今回の適用内容。ばね定数や自動再生を含めた原作の完全移植ではない。

|採用した作例・コピー元|動作例|操作と反応|
|---|---|---|
|[Checkbox list](https://designbookmark.com/motion/checkbox-list)|[Demo](https://designbookmark.com/motion-src/checkbox-list/index.html)|技術をタップ／Spaceで選ぶとラベルが軽く縮んで戻り、作品が絞り込まれる。|
|[Fan cards](https://designbookmark.com/motion/fan-cards)|[Demo](https://designbookmark.com/motion-src/fan-cards/index.html)|表紙に重ねた3枚の写真札がホバー／フォーカスで開く。タップ／Enterで該当図版を開く。|
|[Rubber dock](https://designbookmark.com/motion/rubber-dock)|[Demo](https://designbookmark.com/motion-src/rubber-dock/index.html)|ナビ上でポインターやフォーカスを動かすと、近いリンクほど大きくなる。|
|[Weight wave](https://designbookmark.com/motion/weight-wave)|[Demo](https://designbookmark.com/motion-src/weight-wave/index.html)|タイトル上でポインターを動かすと近い文字が太くなる。離れると戻る。|
|[Jelly slider](https://designbookmark.com/motion/jelly-slider)|[Demo](https://designbookmark.com/motion-src/jelly-slider/index.html)|音量・図版倍率のつまみを動かすと進行方向に少し傾いて戻る。既存の範囲入力処理を使用。|
|[Number stepper](https://designbookmark.com/motion/number-stepper)|[Demo](https://designbookmark.com/motion-src/number-stepper/index.html)|技術を追加／解除すると該当件数が増減に応じた方向から入る。0件のときは選択の減らし方を表示。|

## 掲載内容と検証

[公開8ページの本文・リンク・画像・操作・スクリプト・カウンターの一覧](inventory.json)。新旧8ページの本文片、リンク先、画像パス、要素IDを照合し、日付とテーマ名を更新。作品6件、人物、制作の考え方、相互リンク、FAQ、note、Spotify、鑑賞順、しおり、図版、庭と環境音を収録した。

- ChromiumのPC幅1440pxとタッチ対応のスマホ幅390pxで全8ページを表示。横あふれと未捕捉のJavaScript例外を検査。[PC](desktop.webp)・[スマホ](mobile.webp)
- Unityは2件、Unity＋ESP32は1件、さらにnoteを足すと0件。解除で6件へ戻る。チェックボックスはキーボードとタップで確認。
- 図版を開く、3倍拡大、次送り、Escで閉じる、しおりと鑑賞順の再読込後の復元、手動停止、OSの動き軽減を確認。庭のリセットとキャラクター操作、水音・集中音の開始・停止を操作した。
- カウンターの識別子は `@Enadorry`。ランダム3テーマ `kasuterura-4`、`booru-jaypee`、`booru-touhoulat` と既存パラメーターを保持。今回の取得経路で3テーマともHTTP 403。失敗時の代替表示は確認できたが、数字と実際の加算は未確認。
- 公開サイトのnote・Spotify履歴・SNS表示設定APIは今回の取得経路でHTTP 503。実データの取得、外部リンク先すべての稼働、実機スマホ、スピーカーでの聴取は未確認。

## 公開前の再確認

Chrome 1440×900とタッチ相当390×844で、キーボードとタップの両方で検索結果と画面の件数を照合した。Unityのみは2件、ESP32も選ぶと1件、さらにnoteで0件となり、空の案内を表示。全解除で6件に復帰した。表紙の写真札から庭の図版・作品紹介へ移動できた。両幅の全8ページで図版を3倍に拡大し、次の図版で1倍に戻ること、Escで開いたボタンにフォーカスが戻ることを確認。320・768・1024pxでも全ページで横あふれ・重複IDなし。

カウンターは再検証時に各幅1要求でHTTP 200。PCはkasuterura-4、スマホ幅はbooru-touhoulatの実画像が全体表示された。サービス側の実計数増分は未確認。公開APIは3件とも503。検証用データで記事6→25→6件とフォーカス復帰、SNS設定とSpotify予備表示を確認。庭の25体、個別停止の保持、音アプリ2本の再生・停止・調整も検証した。外部12先の直接確認では10件がHTTP 200、Xとカウンター案内ページがHTTP 403だった。

6作例のCodexコピーボタンから指示を再取得してソースを確認。Checkbox listのチェック切替、Fan cardsで札が開閉する移動量、Rubber dockで選択先が変わること、Weight waveで文字の太さが変わること、Jelly sliderの45→40への戻り、Number stepperの増減をデモで操作した。表中の動作はこれを当日のサイトに合わせたもの。
