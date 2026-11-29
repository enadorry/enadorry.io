# 11月29日　制作ことば辞典の設計記録

## 検討した入口

公開内容を「作品名から探す」「技術から探す」「音や庭を試す」「制作の背景を読む」に書き出した。作品の内容や初めて見る用語を手掛かりにできる辞典を選んだ。

| 案 | 最初に見えるもの | 発見と詳細への経路 | 操作に対する反応 |
|---|---|---|---|
| 制作ことば辞典 | 辞典名、検索欄、制作分野の分類と索引 | 技術や作品名で検索、または分野を選択。見出しから説明、作品ページへ進む。 | 入力で件数と候補が変わる。索引から引くと該当語まで移動する。 |
| 制作星図 | 制作分野を示す星の集まりと作品名 | 分野を選び、周囲の作品を順に開く。 | 選択した星と関連作品が結ばれ、選択を外すと全体に戻る。 |
| 制作便り | 短い近況と各作品への見出し | 短い記事から作品説明や体験へ進む。 | 見出しの開閉で本文が現れ、前後の記事に移れる。 |

## 検索・索引の根拠

| 一次資料 | 読んだ箇所と採用理由 | 辞典用に定めた設計 |
|---|---|---|
| [W3C G64 – Table of Contents](https://www.w3.org/WAI/WCAG22/Techniques/general/G64) | 内容を俯瞰し、個別の節にも直接移動できる目次を扱っている。検索条件が狭くても全項目の範囲を知れるようにしたい。 | 検索結果とは別の6件の索引を常時表示。隠れている項目を索引で選ぶと条件を解除し、その見出しへフォーカスを移す。 |
| [W3C SC 4.1.3 – Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | 検索結果本文と、その件数や失敗を知らせる短い状態表示についての説明を読んだ。 | 入力のたびにフォーカスを奪わず、件数だけをstatusとして更新する。件数が変わらない時は同一の文を再通知しない。 |
| [W3C APG – Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | 押された状態の表現、Enter・Space、同じ画面で絞り込む場合と移動する場合のフォーカスの違いを参照した。 | 分類のボタン名を固定し、選択状態をaria-pressedで表す。左右キーとHome/Endでも分類を直接移れる。索引のページ内移動は通常のリンクを使う。 |

## DesignBookmarkの参照と実装

11月29日に[Motion](https://designbookmark.com/motion)の下記7作例でそれぞれCodexボタンをクリックし、クリップボードのプロンプト本文で作例名と対応URLを確認した。本文の共通指示は、該当作例のHTML、CSS、JavaScript、共通ばね設定を先に読み、対象サイトの技術・文言・配色に合わせて再構築し、実行して結果を確認するという内容だった。個別ソースと[共通トークン](https://designbookmark.com/motion-src/shared/tokens.css)、[基礎スタイル](https://designbookmark.com/motion-src/shared/base.css)、[モーション処理](https://designbookmark.com/motion-src/shared/motion.js)を開いた。

表の「採用指示」は当日用に作成した指示であり、取得したプロンプトの転載ではない。検索文字の入力、選択、数値変更の短い反応に共通設定の減衰を取り入れ、CSSやWeb Animationsの有限時間の動きに置き換えた。

| 取得したCodex指示の対象とソース | 配布デモで試した操作と観察 | 当日の採用指示 | ローカル実装での確認 |
|---|---|---|---|
| [Segmented control](https://designbookmark.com/motion#db-segmented-control)・[動作とソース](https://designbookmark.com/motion-src/segmented-control/index.html) | Year、Dayと押すと、選択背景が横へ伸びて新しい区分に収まり、逆選択で戻った。 | 分類語の下線を選択先へ滑らせる。画面幅に応じて位置と長さを測り直し、新しい件数を同時に示す。 | 「聴く・読む」を選ぶと下線の座標が変わり2件になった。Homeで「すべて」にフォーカスと選択が戻り6件になった。 |
| [Springy input](https://designbookmark.com/motion#db-springy-input)・[動作とソース](https://designbookmark.com/motion-src/springy-input/index.html) | 6文字入力すると各文字が跳ねて入り、Backspaceでは削除文字が浮いて消えた。約0.6秒後に削除用の文字は残らなかった。 | 日本語入力とカーソルの視認性を保つため、文字自体は標準入力で描き、確定した入力で検索欄のラベルだけを短く弾ませる。 | 全角「ＥＳＰ３２」で水中ロボット1件。ラベルの動きを確認し、フォーカスが入力欄に残ることを確認した。 |
| [Word roll](https://designbookmark.com/motion#db-word-roll)・[動作とソース](https://designbookmark.com/motion-src/word-roll/index.html) | Enterとクリックでdesignersからfounders、makersへ切り替わり、新旧の語が順に入れ替わった。 | 更新される件数と新しく見える見出しを下から入れる。初回のページ名は一度持ち上げ、文章を読んでいる間は動かさない。 | 絞り込みで件数が変わった直後に件数要素の動きを検出。手動停止中は表示内容だけが即時更新された。 |
| [Roll links](https://designbookmark.com/motion#db-roll-links)・[動作とソース](https://designbookmark.com/motion-src/roll-links/index.html) | Studioにカーソルを置くと文字帯が上へ約50%回転し、外すと元の位置に戻った。 | 共通ナビの文字を順に送る。タップの押下状態とキーボードフォーカスにも適用し、支援技術が読むリンク名は1つにする。 | Tabで戻ったナビリンクの文字位置が変化した。端末幅を変えてもリンクにフォーカスできた。 |
| [Expand card](https://designbookmark.com/motion#db-expand-card)・[動作とソース](https://designbookmark.com/motion-src/expand-card/index.html) | 開いていた宿泊カードをクリックすると高さ約271pxから72pxへ畳まれ、再クリックで約271pxに戻った。 | FAQの質問を残し、回答だけを縦に開閉する。展開状態を伝えるHTMLのdetailsを使用する。 | Enterで回答領域が開き、Spaceで高さが0に戻った。 |
| [Jelly slider](https://designbookmark.com/motion#db-jelly-slider)・[動作とソース](https://designbookmark.com/motion-src/jelly-slider/index.html) | 横ドラッグで40から67へ変化し、左矢印で62へ戻った。ドラッグ中は値ラベルがレールから浮き、離すと収まった。 | 音量、テンポなどの表示値を入力方向へわずかに傾け、約0.27秒で元の位置へ戻す。標準rangeを使い、キーでも値を調整できる。 | ホームの音量を右矢印で変更し、値と数値表示の動きが追従することを確認した。 |
| [Copy button](https://designbookmark.com/motion#db-copy-button)・[動作とソース](https://designbookmark.com/motion-src/copy-button/index.html) | 押すとチェックが拡大表示され、しばらく経つと縮んで元の表示に戻った。 | 連絡先の書き込み成功時にチェックと「コピーしました」を表示し、2.2秒で通常に戻す。書き込みを拒否された時はメールのリンクを案内する。 | クリックとタップで公開アドレスがクリップボードと一致し、成功表示が元に戻った。 |

上記の実装確認にはWindows版Chrome 158.0.8127.88を使用した。PC 1440×900とタッチ端末エミュレーション390×844で個別に操作した。どちらでも0件時の案内、索引からの条件解除と見出しフォーカス、Escapeとクリア、手動停止のページ間継承、OSの動き軽減に応じた切り替えが動作した。
