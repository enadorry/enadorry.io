# 12月5日　作品ライトテーブル

前日の「制作読本」は作品を読み、しおりを挟む体験。今日は図版から入って細部を観察できるよう、6枚のコンタクトシートと拡大ビューを作った。トップ・5つの作品詳細・2つの音アプリすべてからビューを開ける。1〜3倍を0.25倍刻みで調整し、拡大時はスクロールで細部を確認できる。図版を送ると倍率を1倍に戻す。作品紹介へ移ると対応する項目が開く。しおり・鑑賞順は従来の保存先を使う。

[W3C APG Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) を参照し、標準dialogと見出し、閉じるボタン、Esc、フォーカスの復帰を設計した。[USWDS Button group](https://designsystem.digital.gov/components/button-group/) を参考に、前後送りを一組とし、倍率と紹介への移動をその横に置いた。

## 採用したCodex指示

[DesignBookmark Motion](https://designbookmark.com/motion) で以下6作例のCodex用ボタンからコピー本文を取得した。各本文が指すHTML・個別のCSSとJS・共有ばね設定を読み、リンク先の動作例をChromiumで開いた。共通指示の要旨は「デモとそのソースを確認し、既存の技術・サイトの色・書体・文言に合わせ、ばねの挙動を生かして実装・検証する」。今回採用した部分と操作は次のとおり。

| 作例・動作例 | 反映した場所と操作 |
|---|---|
| [Expand card](https://designbookmark.com/motion-src/expand-card/index.html) | トップのサムネイルや詳細の「作品の図版を開く」を押すと、選んだ図版のビューが少し小さい状態から拡大して収まる。Shift＋Gでも開ける。 |
| [Word roll](https://designbookmark.com/motion-src/word-roll/index.html) | 図版を切り替えると作品名が文字ごとに時間差で下から起き上がる。読み上げ用の名前は作品名に固定。 |
| [Number stepper](https://designbookmark.com/motion-src/number-stepper/index.html) | 前後ボタン・左右キーの操作方向に応じて図版番号が上下から入る。 |
| [Range slider](https://designbookmark.com/motion-src/range-slider/index.html) | 倍率スライダーを動かすと図版の表示面が広がり、倍率表示が操作方向へ傾いて戻る。音アプリの値調整では既存の値表示の反応も維持。 |
| [Roll links](https://designbookmark.com/motion-src/roll-links/index.html) | トップ・詳細のナビにポインターやTabフォーカスを合わせると、文字が順番に回転する。 |
| [Copy button](https://designbookmark.com/motion-src/copy-button/index.html) | メールアドレスのコピーが成功すると、ボタンが傾いて縮み、元に戻る。成功状態を文字でも表示。 |

## 照合と検証

公開サイトの内部リンクを辿り、[8ページの内容一覧](inventory.json)を取得。旧テーマと日付の見出しを更新し、その他の掲載本文・全リンク先・全画像URLを新版と照合した。サイト内フラグメントの着地点も検査した。

Chromiumで1440×870と390×870の全8ページを表示。横はみ出し・未処理JS例外は全16表示で0件。各ページのビュー起動・送り・倍率変更・Escでの終了とフォーカス復帰、トップの6枚の画像表示、スマホ相当のタップ、PCのショートカット、紹介への移動、しおり・鑑賞順の復元、メールコピー、手動停止・OSの動き軽減を確認。庭のキャラクターの反応・リセットと、水音の庭・EVERFLOWの再生状態・値の調整・停止を検証した。

[PCトップ](desktop.webp)・[スマホ幅トップ](mobile.webp)・[PC拡大ビュー](viewer-desktop.webp)・[スマホ幅拡大ビュー](viewer-mobile.webp)

カウンターは @Enadorry と kasuterura-4、booru-jaypee、booru-touhoulat の3テーマを維持。検証時は全3テーマの画像要求がHTTP 403で、取得失敗時の代替表示を確認した。実画像表示と実数の増分は未確認。公開APIのnote・最近聴いた曲・SNS設定はHTTP 503のため最新データの表示を確認できなかった。実機とスピーカーでの実音は未検証。

## 公開直前の再確認

Chromeの1440×900と390×844（タッチエミュレーション）で、全8ページから拡大ビューを起動した。図版画像のデコード、3倍への拡大とスクロール領域の増加、次の図版へ送ると1倍へ戻る動作、Escで閉じた後に元のボタンへフォーカスが戻ることを確認した。トップの3枚目から作品紹介を開く動作も確認した。320・768・1024pxの8ページでも横あふれ・ID重複なし。

実カウンターは再検証時に両幅で各1要求、HTTP 200。PCはbooru-touhoulat、スマホ幅はkasuterura-4で全体を表示した。サービス内部の加算は未確認。3つの公開APIは503。検証データでは記事6→25→6件、記事を閉じた後のフォーカス、SNS切替、曲の代替データを確認。庭の25体・独立した一時停止、水音とEVERFLOWの操作も両幅で確認した。

上記6件のCodexコピーを再取得し、リンク先の個別JS・CSSと共有設定を照合。デモでカード展開、Enterによる語の変更、数値の増減、レンジ値の往復、Tabによるリンクの選択と解除、コピーボタン押下を操作した。
