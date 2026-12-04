# 12月4日　制作読本

昨日の「制作チューナー」は1作品ずつ選局する画面。今日は6作品を見渡せる読本にした。図版から紹介を開き、読みかけの作品・詳細ページ・音アプリにしおりを1つ挟める。保存先は同じブラウザのローカルストレージ。「しおりを開く」で戻り、同じ項目で「しおりを外す」と解除する。鑑賞順リストは独立して利用できる。

[USWDS In-page navigation](https://designsystem.digital.gov/components/in-page-navigation/) を参考に本文の見出しに移れる目次と現在位置表示を設計した。作品名と図版を常時表示し、紹介とリンクは [GOV.UK Details](https://design-system.service.gov.uk/components/details/) を参考に標準の開閉操作にまとめた。

## 採用プロンプトと操作の対応

[DesignBookmark Motion](https://designbookmark.com/motion) の下記6件でCodexボタンから本文を取得。各指示が参照するデモのHTML・固有のJSとCSS・共有ばね設定を読み、Chromiumで動作例を表示した。共通指示の要旨は、手本のソースとばね設定を確認し、対象の技術・色・角・文言で再実装して操作結果を確かめること。採用した部分を各行に示す。

| 作例とリンクされたデモ | 当日版への適用 |
|---|---|
| [Read along](https://designbookmark.com/motion-src/read-along/index.html) | トップと詳細のタイトルに触れると文字の背景が左から順に点灯。本文スキップリンクの実行でも再生。読み上げ名は固定。 |
| [Parallax ticket](https://designbookmark.com/motion-src/parallax-ticket/index.html) | 図版がポインター位置で傾く。タップ・Enterで作品紹介を開き、横スワイプ・矢印キーで前後の作品に移る。 |
| [Tab pill](https://designbookmark.com/motion-src/tab-pill/index.html) | 目次の現在位置が移ると選択帯が横に伸びて収まる。リンクにフォーカスした時も短く反応する。 |
| [Odometer](https://designbookmark.com/motion-src/odometer/index.html) | 作品選択または前後操作で通し番号が移動方向から入る。件数は読み上げにも通知。 |
| [Toggle switch](https://designbookmark.com/motion-src/toggle-switch/index.html) | しおりを挟む・外すと、帯状の印とボタンの幅が短く伸縮し、文言・色・押下状態が切り替わる。 |
| [Jelly slider](https://designbookmark.com/motion-src/jelly-slider/index.html) | 音量やテンポのスライダーが入力方向にしなって戻る。標準入力でキー操作・タッチに対応。 |

## 照合と検証

公開サイトの内部リンクを辿って取得した[8ページの内容一覧](inventory.json)と改版後を照合した。旧テーマと日付の見出しを更新し、それ以外の掲載本文、全リンク先、全画像URLを確認した。内部フラグメントの飛び先も検査済み。

Chromiumの[PC幅1440px](desktop.webp)と[スマホ幅390px](mobile.webp)で全8ページを表示。横はみ出し・未処理JavaScript例外は全16表示で0件。しおりの保存・再読込・詳細ページへの復帰、作品選択、図版の矢印キー・タッチスワイプ、鑑賞順の保存、注目作品切替、手動停止・OS軽減、庭の反応とリセット、水音の庭とEVERFLOWの再生・調整・停止を確認した。

カウンター識別子は @Enadorry。kasuterura-4、booru-jaypee、booru-touhoulat の3テーマすべてが検証時にHTTP 403を返した。識別子・テーマ設定・失敗時の代替表示を確認。画像の実表示とサーバー側の増分は未確認。公開APIのnote、Spotify履歴、SNS設定はHTTP 503で、正常時の最新データ表示は未確認。実機タッチとスピーカー出力は今回の検証範囲外。

## 公開前の再検証

本番では作品詳細に拡張子のないURLが使われる。しおりの保存先をページ間で統一し、再読み込みで詳細のしおりが失われる問題を修正した。Chrome 1440×900、タッチ相当390×844で、作品紹介へのしおり、詳細への付け替え、再読み込み、トップからの復帰、解除を確認。全8ページを開き、320・768・1024pxでも横あふれ・重複IDは0件。庭の25体、個別停止、音アプリ2本の再生・停止・調整を確認した。

カウンターの再検証では両幅とも1表示1要求でHTTP 200。booru-jaypeeの539×176の実SVGが両幅で全体表示された。計数増分は未確認。実APIは3件とも503。検証用データで記事6→25→6件とフォーカス復帰、SNS切替、曲の予備データ表示を確認した。外部リンク取得ではXとカウンターの案内ページが403、Instagramは接続リセット。

DesignBookmarkの6件を再度Codexボタンでコピーし、各デモとリンク先ソースを開いて操作した。Read alongは単語クリックで強調が移り、Parallax ticketはEnterで表裏が切り替わって戻った。Tab pillは選んだタブへ選択が移り、OdometerはEnterごとに金額が変わった。Toggle switchはオン→オフ→オン、Jelly sliderは矢印キーで40→45→40と変化した。上の対応表はこれらを読本の操作に合わせて翻案したもの。
