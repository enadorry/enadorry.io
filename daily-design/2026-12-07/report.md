# 12月7日　制作ラジオ

前日は「制作の材料帳」で、技術を組み合わせて探す構成だった。今日は6作品を受信機の選局ボタンに割り当てた。最初の局は「音の庭」。選局しても音は切り替わらず、図版・題名・短い紹介・詳細リンクがひとまとまりで変わる。トップの下には環境音と最近聴いた曲を置き、各詳細ページは番組の表題と本文を左右に組んだ。スマホでは上から順に読める。

## 参考と採用プロンプト

「6作品を同時に見渡せる選局器を作る。選ぶと作品紹介と移動先を一緒に更新する。紹介本文はボタンまたはキーボードで開き、ページ内ナビは着地点がわかる文言にする」。[WAI-ARIA Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) と [USWDS In-page navigation](https://designsystem.digital.gov/components/in-page-navigation/) を参照。

[DesignBookmark Motion](https://designbookmark.com/motion) で下記6件のCodexコピーボタンから指示本文を取得。各本文のリンク先と隣接するCSS・JavaScript、共通のばね処理を読み、動作例をChromiumで開いた。コピー用指示に共通する「動きをソースで確認し、プロジェクトの技術と書体・色・実際の文言で再構成し、操作確認する」を採用した。各指示をこのサイト用に要約する。

|コピー用指示の掲載先|動作例|採用した指示と操作|
|---|---|---|
|[Segmented control](https://designbookmark.com/motion/segmented-control)|[Demo](https://designbookmark.com/motion-src/segmented-control/index.html)|選択面を次の位置まで滑らせる。タップ、Enter、左右矢印、Home・Endで選局すると黄緑の面が移り、紹介文が浮かび上がる。|
|[Parallax ticket](https://designbookmark.com/motion/parallax-ticket)|[Demo](https://designbookmark.com/motion-src/parallax-ticket/index.html)|異なる奥行きを重ねる。図版上でポインターを動かすと画像が傾き、手前の目盛りは固定。局を変えると指針が動く。|
|[Roll links](https://designbookmark.com/motion/roll-links)|[Demo](https://designbookmark.com/motion-src/roll-links/index.html)|ナビの文字を時間差で回す。ホバー・キーボードフォーカスの際に、文字単位の既存のばね処理を使用。|
|[Expand card](https://designbookmark.com/motion/expand-card)|[Demo](https://designbookmark.com/motion-src/expand-card/index.html)|選んだ行で内容と写真を展開する。作品の「紹介とリンク」を開くと説明が現れ、作品写真が拡大して落ち着く。|
|[Range slider](https://designbookmark.com/motion/range-slider)|[Demo](https://designbookmark.com/motion-src/range-slider/index.html)|つまみの移動に応じて値の吹き出しを傾ける。音量・音色・図版倍率を操作すると数値が現れ、進行方向に応じて反応する。|
|[Odometer](https://designbookmark.com/motion/odometer)|[Demo](https://designbookmark.com/motion-src/odometer/index.html)|変わった桁だけを縦送りにする。選局でCHの末尾1桁が増減方向から入る。|

## 検証

- [掲載内容一覧](inventory.json) に公開8ページの本文、リンク先、画像、操作、スクリプト、カウンター設定を収録。変更後のHTMLと本文・リンク先・画像パス・要素ID・カウンターURLを照合。日付入りテーマ名を更新。
- [PC 1440 × 860](desktop.webp)／[スマホ 390 × 860](mobile.webp)。Chromiumで8ページを開き、横あふれと未捕捉のJavaScript例外を検査。キーボードとタッチで選局し、図版を3倍に拡大、Escで閉じる操作を確認。Unity絞り込み中も選局先の作品へ移動できる。
- しおり・鑑賞リスト・手動停止の再読込後の復元、OSの動き軽減、庭のリセットとキャラクター操作、音量吹き出し、水音と集中音の再生・停止を確認。
- カウンターは既存の識別子 `@Enadorry`、テーマ `kasuterura-4`・`booru-jaypee`・`booru-touhoulat` のランダム選択、表示パラメーターを継承。取得経路から3テーマともHTTP 403で、代替表示を確認。実画像とカウント増分は未確認。
- note・Spotify履歴・SNS表示設定APIは取得経路からHTTP 503。各サービスの実データ、全外部リンク先の稼働、スマホ実機、スピーカーでの聴取は未確認。

## 公開前の再確認

Chrome 1440×900と390×844（タッチエミュレーション）で、初期局「音の庭」、選局、Endで最終局への移動、Shift＋Gで選局中の図版を開く動作を確認した。Unityで絞り込んでから別の局の「作品の紹介へ」を押すと対象の紹介が開き、選んでいた環境音の種類は保持された。全8ページで図版の3倍拡大・前後送りのうち次送り・1倍への復帰・Escとフォーカス復帰を確認。320・768・1024pxでも全8ページで横あふれ・重複IDなし。

カウンター画像は追加確認で両幅とも1表示1要求、HTTP 200。PCはbooru-touhoulat、スマホ幅はbooru-jaypeeで全体を表示した。実際の加算は未確認。公開API3件は503。検証データで記事6→25→6件とフォーカス復帰、SNS切替、曲の代替表示を確認した。庭の25体と個別停止、水音・EVERFLOWの再生・調整・停止も確認した。外部12先の直接取得では10件がHTTP 200、Xとカウンター案内ページがHTTP 403。

採用6件のCodexコピーと参照ソースを再取得した。デモで選択状態の移動、チケットの表裏反転と復帰、フォーカスしたリンクの変化、カードの展開、スライダーの増減、金額表示の更新を操作した。
