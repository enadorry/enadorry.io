# 12月3日　制作チューナー

昨日の制作索引はキーワード検索が入口。今日は興味のある作品へ選局する。6つの局名、前後ボタン、画像のスワイプのどれでも選べる。自動送りは設けず、紹介を読みながら既存の鑑賞順にも追加できる。音の操作と最近聴いた曲を隣り合わせにし、詳細ページでは本文、図、制作情報を同じ配色の読書面に配置した。

[W3C Carousel Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) を前後操作と現在位置の通知に、[GOV.UK Radios](https://design-system.service.gov.uk/components/radios/) を作品名による単一選択に採用した。アプリの音声エンジン、作品データ、庭、カウンターなどの既存機能を新しい画面から呼び出す。

## 採用プロンプトと操作

[DesignBookmark Motion](https://designbookmark.com/motion) の各Codexボタンからプロンプト本文を取得し、リンクされたHTML、個別のJS・CSS、共通ばね設定を読み、デモをChromiumで開いた。6件の共通指示は「サンプルとばね設定を読み、対象サイトの技術・配色・文言でコンポーネントを再構築し、動作を確認する」。表は各指示の採用部分を日本語で記したもの。

| 作例・動作例URL | 当日版での操作と動き |
|---|---|
| [Segmented control](https://designbookmark.com/motion-src/segmented-control/index.html) | 局名をタップするかラジオボタンを矢印キーで移動すると、選んだ局の色が変わり、選択枠が横に膨らんで戻る。 |
| [Swipe deck](https://designbookmark.com/motion-src/swipe-deck/index.html) | 作品画像を横に引くと傾き、55pxを超えて離すと隣の作品が横から入る。前後ボタンでも同じ作品に移動できる。 |
| [Pagination dots](https://designbookmark.com/motion-src/pagination-dots/index.html) | 切替方向に現在位置の点が伸びて収まり、何件目かを数字と読み上げ用テキストで伝える。 |
| [Scramble text](https://designbookmark.com/motion-src/scramble-text/index.html) | トップ・詳細ページのタイトルに触れると、短い英数字の列が左から本来のタイトルに戻る。読み上げ名は固定。 |
| [Magnetic button](https://designbookmark.com/motion-src/magnetic-button/index.html) | ナビにポインターを重ねるとリンクがその位置へ少し動き、外すと戻る。Tabフォーカスでは短く浮く。 |
| [Range slider](https://designbookmark.com/motion-src/range-slider/index.html) | 音量・テンポを動かすと数値が調整方向へ傾いて戻る。音源アプリの標準スライダーは矢印キーでも操作できる。 |

## 12月3日の検証記録

[公開内容一覧](inventory.json) は公開8ページから本文、リンク先・ラベル、画像、操作項目、スクリプト、カウンターを抽出。旧版の日付とテーマ名を除く本文を照合し、全リンク先・画像URLを維持した。内部リンクのフラグメントを検査した。

Chromium 1440×860、390×860の全16表示で横はみ出し・未処理のJavaScript例外は0件。ラジオボタンの矢印操作、前後ボタン、マウスドラッグとタッチスワイプ、鑑賞順保存・再読み込み・リストから選局、注目作品切替、手動停止・OSの動き軽減、庭の応答・リセットを検証した。水音の庭とEVERFLOWは再生状態、スライダーのキー操作、停止を確認した。[PC画面](desktop.webp)／[スマホ幅の画面](mobile.webp)。

カウンター識別子は @Enadorry。公開コードの3テーマ（kasuterura-4、booru-jaypee、booru-touhoulat）を維持した。全3テーマの画像要求が今回の検証環境ではHTTP 403になり、設置ページで識別子付きURLと読込失敗時の代替表示を確認した。実画像・カウント増分は未確認。note、Spotify履歴、SNS設定は各APIがHTTP 503。正常時の最新データは未確認。物理端末とスピーカーでの実音は未検証。

## 公開前の追加確認

Chromeの1440×900と390×844（タッチエミュレーション）で全8ページを再検証。前後ボタン・矢印キー・鑑賞順からの選局、リロード後の復元、庭からトップへの復帰を確認した。320・768・1024pxでも横あふれ・重複IDは0件。庭の25体と個別停止、音アプリの再生・停止・パラメータ、動き軽減時の波形と時計を確認した。

実カウンターは再検証で両幅とも1表示1要求、HTTP 200となった。booru-touhoulatのSVG（805×250）を約288×89pxで全体表示。実際の計数増分は未確認。note・SNS設定・Spotifyの実APIは引き続きHTTP 503。検証用データでは記事6→25→6件、ダイアログを閉じた後のフォーカス復帰、SNS切替、Spotify予備データ表示が両幅で動作した。
