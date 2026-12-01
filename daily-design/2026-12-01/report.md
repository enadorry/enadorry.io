# 12月1日　制作プレイリスト

昨日の「制作の見開き」は二作品を同時に比較する構成。今日は選んだ作品を好きな順で訪れる構成。鑑賞順は同じブラウザで保存する。作品そのものは未選択でもすべて読める。

## 参考資料と採用指示

[GOV.UK Checkboxes](https://design-system.service.gov.uk/components/checkboxes/) に基づき、一作品ずつ独立して選択・解除できる標準チェックボックスと日本語ラベルを使用。[USWDS Collection](https://designsystem.digital.gov/components/collection/) を参考に、各作品のタイトル・分野・詳細導線を同じ読み順に統一した。

[DesignBookmark Motion](https://designbookmark.com/motion) の実配信データをChromiumで開き、6件のCodexボタンのコピー本文を確認。採用指示の要旨は「各作例のHTML、個別JS・CSS、共有のばね設定を読んで、対象サイトの技術と掲載内容に合わせて再実装し、動作確認する」。各デモを開いて個別スクリプトと操作対象を確認した。次の表は今日のサイトへの翻案で、元デモの完全移植ではない。

| 作例 | 割り当てた操作と反応 |
|---|---|
| [Checkbox List](https://designbookmark.com/motion-src/checkbox-list/index.html) | 作品を選ぶとチェックが入り、行の色と鑑賞件数が変わる。 |
| [Like Burst](https://designbookmark.com/motion-src/like-burst/index.html) | 追加時だけチェックの周りに6粒が広がって消える。 |
| [Number Stepper](https://designbookmark.com/motion-src/number-stepper/index.html) | 件数が増減の方向から入り、順番の矢印では該当行が短く移動する。 |
| [Bottom Bar](https://designbookmark.com/motion-src/bottom-bar/index.html) | モバイル下部のナビは閲覧中の章に合わせて選択背景と幅が変わる。 |
| [Word Roll](https://designbookmark.com/motion-src/word-roll/index.html) | 注目作品を切り替えると新しいタイトルが文字ごとに下から現れる。 |
| [Range Slider](https://designbookmark.com/motion-src/range-slider/index.html) | 音量やテンポの変更方向へ値表示が傾き、元に戻る。 |

## 検証

[内容一覧](inventory.json) は公開サイトから取得した8文書の本文・操作・画像・リンク・キャラクター・カウンター設定を収録。改版後も全リンク先と画像URLを照合。Chromiumの1440×890と390×890（タッチエミュレーション）で全ページの横幅と例外を確認。キーボードとタップによる追加、並べ替え、リロード後の復元、鑑賞リストから紹介の展開、手動停止・OSの動き軽減、庭の操作、水音とEVERFLOWの再生状態を検査した。カウンターの実SVGを取得して両画面幅で表示。カウンターは設置されている各ページで1表示につき1要求。実機タッチ・スピーカーからの音・外部カウンターの増分は未確認。公開APIのnote・最近聴いた曲・SNS設定は取得時HTTP 503。

## 公開前の再検証

当日の制作ブランチを引き継ぎ、公開中の旧版（60cc846）の8文書、音アプリの別表記を含む10 URLを再取得し、配信元と照合した。掲載リンク、画像、代替テキストを突き合わせ、作品別の解説と「鑑賞順に戻る」リンクを整えた。レコード盤を使ったトップからチェック・並べ替え・詳細訪問・復帰まで試せる。[PC表示](desktop.webp)／[スマホ表示](mobile.webp)／[設計3案・6作例の指示と実測](motion.md)

Chrome 158.0.8127.88で1440×900、390×844（タッチエミュレーション）を検証した。8ページのリンク往復、6作品の追加・解除・順番保存、3作品のプレビュー、FAQ、庭の25体、音アプリ2本、設定継承を確認。幅320・768・1024pxでも8ページを開き、横あふれとID重複は0だった。メールコピーを復元し、実際のクリップボード内容を照合。庭の個別停止を維持し、全体停止時の波形表示とブラウザの履歴復帰時に停止状態を正しく表示するよう修正した。

カウンターは6ページに設置。識別子 @Enadorry、候補 kasuterura-4／booru-jaypee／booru-touhoulat、ランダム選択と既存の全パラメータを維持。検証用画像で各候補を全ページに割り当てて要求数を確認し、実サービスへの要求はPC・スマホ各1回とした。実SVGは両幅ともHTTP 200・539×176で全桁を表示。サービス内部の加算値は未確認。

公開APIのnote・SNS設定・Spotifyは3件ともHTTP 503。画面上の代替表示・リンクを確認し、記事6→25→6件の表示切替、曲の代替データ、SNS表示切替を検証用データで確認した。外部リンク12先の直接取得では10件がHTTP 200、Xとカウンターの案内ページがHTTP 403だった。カウンター画像は別に取得できた。
