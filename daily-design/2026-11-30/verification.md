# 11月30日　制作の見開き

作品を探す辞典と音から入るプレーヤーも候補にし、Unity、物理制御、キャラクターという異なる制作領域を同時に読める二作品の比較を選んだ。PCは左右、スマホは上下に配置する。各面が独立して選択・ページ送りできる。共通の移動先検索から作品・記事・音へ直行できる。

## 採用指示と実装

[DesignBookmark Motion](https://designbookmark.com/motion) の配信ファイルをChromiumで開き、以下6件のCodexボタンをクリックしてクリップボードの本文を確認した。各指示は、リンク先のHTML、個別CSS・JSと共有の動作設定を読み、既存技術に合わせて動きを組み込んで検証するもの。日本語入力と標準コントロールを維持するため、以下のように調整した。

| 動作例 | 今回の操作と反応 |
|---|---|
| [Command Palette](https://designbookmark.com/motion-src/command-palette/index.html) | 目次ボタンまたはCtrl/Cmd＋Kで検索ダイアログが開く。入力で移動先を絞り、矢印・Enterで選ぶ。Escapeで戻る。 |
| [Springy Input](https://designbookmark.com/motion-src/springy-input/index.html) | 検索文字を追加すると入力欄が弾み、件数表示が浮き上がる。 |
| [Read Along](https://designbookmark.com/motion-src/read-along/index.html) | スクロールで本文の見出しが現れると背後の色が横に伸びる。文章単位の自動送りは採用しない。 |
| [Tab Pill](https://designbookmark.com/motion-src/tab-pill/index.html) | 注目作品の選択に合わせて背景が移動・伸縮し、画像とリンク先が変わる。 |
| [Toggle Switch](https://designbookmark.com/motion-src/toggle-switch/index.html) | 「動きを止める」で状態表示と設定を切り替え、次のページにも引き継ぐ。 |
| [Range Slider](https://designbookmark.com/motion-src/range-slider/index.html) | 音量などの入力値が更新方向へ傾いて戻る。単一値の音量には単一ハンドルを使う。 |

検索のラベルと件数には[USWDS Search](https://designsystem.digital.gov/components/search/)、開閉とフォーカスには[WAI Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)を参照。

## 内容と検証

公開中の8文書の本文、リンク、画像、操作、スクリプト、カウンターとペットの一覧を [inventory.json](inventory.json) に記録。公開リンクと画像URLの差分を照合した。動的データの取得元である /api/notes、/api/spotify/history、/api/social-settings は11月30日の取得時にHTTP 503。

ローカルHTTP配信でChromiumを使用。1440×900と390×900（タッチエミュレーション）で8ページの表示、横あふれ、JavaScript例外、停止設定の引き継ぎを検査した。作品選択、検索の絞り込み、タップ、Ctrl＋K、Escape、OSの動き軽減、庭の操作、音アプリ2本の再生状態を確認。カウンターは @Enadorry と3テーマを継承。カウンターを持つ6文書で各1回の画像要求を観測し、実サービスから取得したSVGが両画面幅で表示された。実機の音・タッチとカウント増分は未確認。
