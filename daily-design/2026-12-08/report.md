# 2026年12月8日　作品の見開き

12月7日は1局ずつ作品を切り替える「制作ラジオ」。今日は最初に「音の庭」と「うちの子たちの庭」を左右に並べている。2作品の図版と短い紹介を同時に読み、それぞれの作品へ移動できる。同じ作品を指定すると左右が入れ替わる。検索すると、作品名・本文・使用技術から一致する紹介へ直接移動できる。比較と検索は既存のしおり・鑑賞順と併用できる。

## 参考にした制作指示

「左右の作品を同じ項目順で組む。各欄に独立した作品選択、図版、短い紹介と詳細リンクを置く。本文検索は目に見えるラベルと実行ボタンを備え、一致件数を読み上げる」。[GOV.UK Summary list](https://design-system.service.gov.uk/components/summary-list/) と [USWDS Search](https://designsystem.digital.gov/components/search/) を参照した。

[DesignBookmark Motion](https://designbookmark.com/motion) の6件でCodex用コピーボタンを押して指示本文を取得した。各指示にリンクされたHTML・CSS・JavaScriptと共通のばね処理を読み、デモをChromiumで開いた。共通の指示「デモとソースを読み、今の技術で動きを再構成し、実際の色・書体・文言で操作を確認する」をもとに、以下の要素を採用した。

|コピー用指示の掲載先|動作例|採用した動きと使い方|
|---|---|---|
|[Swipe deck](https://designbookmark.com/motion/swipe-deck)|[デモ](https://designbookmark.com/motion-src/swipe-deck/index.html)|つかんだ距離で図版を移動・傾斜させる。左右それぞれで横にスワイプして作品を切り替える。矢印キーと選択欄でも操作可能。|
|[Word roll](https://designbookmark.com/motion/word-roll)|[デモ](https://designbookmark.com/motion-src/word-roll/index.html)|作品の変更時、新しい作品名が一文字ずつ時間差で下から回り込む。|
|[Tab pill](https://designbookmark.com/motion/tab-pill)|[デモ](https://designbookmark.com/motion-src/tab-pill/index.html)|作品ボタンの選択面が位置と幅を変えて次の項目へ移動する。左右矢印・Home・Endでも選べる。|
|[Springy input](https://designbookmark.com/motion/springy-input)|[デモ](https://designbookmark.com/motion-src/springy-input/index.html)|検索文字の入力に応じて件数が弾む。一致なしで実行すると入力欄が揺れる。日本語の変換確定に対応。|
|[Copy button](https://designbookmark.com/motion/copy-button)|[デモ](https://designbookmark.com/motion-src/copy-button/index.html)|メールアドレスをコピーできたときにチェックと完了文言を表示し、ボタンを押し戻す。|
|[Jelly slider](https://designbookmark.com/motion/jelly-slider)|[デモ](https://designbookmark.com/motion-src/jelly-slider/index.html)|音量・音色・図版倍率を変えると、丸い数値ラベルが伸縮しながら浮かぶ。|

## 検証

- [公開内容一覧](inventory.json)に当日取得した公開8ページの本文・作品・リンク・画像・操作・スクリプト・カウンター設定を保存。版名と日付を除く本文片、リンク先、画像パス、要素ID、カウンターURLを変更後の8ページと照合した。
- [PC幅1440px](desktop.webp) と [スマホ幅390px](mobile.webp) で8ページを表示し、水平のはみ出し・未捕捉のJavaScript例外がないことを確認。
- 6作品の切替、左右の入替、画像の横送り、キーボード操作、図版を開くShift G・3倍拡大・Esc、検索の一致・0件、技術AND検索から比較作品への移動、メールコピー、しおり・鑑賞順の復元を検証。手動停止・OS軽減、庭の操作、水音・集中音の再生と停止、音量の値表示も確認した。
- カウンターの識別子は `@Enadorry`。既存の `kasuterura-4`、`booru-jaypee`、`booru-touhoulat` のランダム選択、padding・offset・align・scale・pixelated・darkmode設定を引き継いだ。今回の取得経路では全3テーマがHTTP 403。読み込み失敗の代替表示を確認し、実数字と加算は未確認。
- note新着・Spotify履歴・SNS表示設定APIは今回の取得経路でHTTP 503。各サービスの実データ、実機スマホ、スピーカーからの出音は未確認。外部リンク先はフラグメントを除いて10 URL。8件はHTTP 200、XとカウンターのサービスページはHTTP 403で、一覧の externalHTTP に記録した。リンク先のログイン後の機能は検証対象外。

## 公開前の再確認

- 同日ブランチの制作コミット e95d3f1 を引き継いだ。検索の件数表示の ID がフォームの標準メソッド `matches()` と衝突していたため、`match-count` に変更した。
- Chromium 158.0.8127.108、1440×900と390×844（タッチエミュレーション）で、トップから7ページへの往復、図版の3倍拡大・送り・Escとフォーカス復帰、左右の作品交換、絞り込み、検索の一致・0件を確認。320・768・1024pxでも8ページに横あふれ・重複IDなし。
- 6件のCodexボタンを再度操作し、個別プロンプト、デモと参照ソースを確認。デモではカード送り、Enterでの単語交代、選択タブの往復、無効な入力の反応、コピー表示が戻ること、左右キーでの値の増減を確認した。
- 庭の25体、キーボード移動、手動停止とOS軽減、音アプリ2種の再生・停止を操作。テストデータでnoteの6件→25件→6件・記事本文・フォーカス復帰、Spotifyの予備履歴、SNSの表示切替を確認。公開APIは3件とも引き続き503。
- 公開前の再検証で、実サービスからカウンターSVGを各画面1回ずつ取得（HTTP 200）。1440pxでは booru-touhoulat、390pxでは booru-jaypee が全幅内に表示された。識別子・パラメータを確認。サービス内部での実加算は未確認。外部リンクを再確認した際、Instagramは接続リセット、Xとカウンターのサービス案内は403だった。
- 当日の初回記録に不採用のデザイン案は残っていないため、制作前の候補の内容は未確認。
