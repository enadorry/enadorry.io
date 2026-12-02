# 12月2日　制作索引

「Unity」「水中」「音」など、興味のある言葉で6件を絞り込める作品索引。昨日の鑑賞順リストは保存した順番を含めて利用可能。各作品の情報を展開し、詳細ページ・音アプリへ進める。本文と機能から見出し・ナビ・検索面・詳細の骨格を組み直した。

[USWDS Search](https://designsystem.digital.gov/components/search/) の明示的な検索ラベルと [GOV.UK Accordion](https://design-system.service.gov.uk/components/accordion/) の段階的な情報開示を参考にした。作品名と分野は常時表示し、説明と関連リンクを展開する。

## 採用したCodexプロンプト

[DesignBookmark Motion](https://designbookmark.com/motion) の下記6件のCodexコピー操作で本文を取得し、それぞれが指すHTML、個別CSS・JS、共通ばね設定を確認した。共通指示の要旨は「各デモとばね設定を読み、サイトの既存技術・色・文字に合わせて再構成し、実際に動かして確認する」。各行はその指示を今回の操作に合わせたもの。

|プロンプトの対象と動作例|今回の実装|
|---|---|
|[Springy input](https://designbookmark.com/motion-src/springy-input/index.html)|文字入力で結果を絞り込み、件数を下から弾ませる。日本語IMEに対応する標準検索欄を使う。|
|[Expand card](https://designbookmark.com/motion-src/expand-card/index.html)|作品の「紹介とリンク」をタップまたはEnterで開くと、画像と解説が少し拡大しながら現れる。|
|[Roll links](https://designbookmark.com/motion-src/roll-links/index.html)|ナビにポインターやキーボードフォーカスが来ると、文字が時間差で手前に回る。|
|[Weight wave](https://designbookmark.com/motion-src/weight-wave/index.html)|トップの名前に触れると、触れた位置付近の文字が太くなり、縦に弾む。|
|[Jelly slider](https://designbookmark.com/motion-src/jelly-slider/index.html)|音量やテンポの変更方向にスライダーがしなり、ばねで戻る。矢印キーでも反応する。|
|[Copy button](https://designbookmark.com/motion-src/copy-button/index.html)|連絡先のコピー成功時、ボタンが縮んで戻り、コピー結果を文字で伝える。|

## 照合と操作検証

公開8ページの[内容一覧](inventory.json)を取得した。本文を照合し、日付入り旧見出しと旧導入ボタンを更新。全リンク先・全画像URLが新版に含まれる。動的データは取得可否と画面構造を別に確認した。

Chromiumの1440×870、390×870で8ページずつ表示し、横はみ出しと未処理のJS例外はいずれも0件。全角英字による絞り込み、0件表示・解除、Spaceキーとタップによる鑑賞順への追加、リロード後の復元、紹介展開、注目作品の切替、キャラクターの応答、手動停止とOSの動き軽減、水音の庭とEVERFLOWの再生状態を確認。既存の識別子 @Enadorry と3テーマ（kasuterura-4／booru-jaypee／booru-touhoulat）を維持し、設置ページでは選ばれたURLの実SVGを取得して表示を確認した。

実機のタッチ、スピーカー出力、カウンターのサーバー側増分は未確認。note、最近聴いた曲、SNS設定の公開APIは12月2日の検証時にHTTP 503。最新データの正常時表示は今回未確認。
