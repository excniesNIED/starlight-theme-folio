import type { FolioTranslationKey } from "./en.js";

export const ja: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "サイトナビゲーション",
  "folio.toc.title": "目次",
  "folio.toc.backToTop": "トップへ戻る",
  "folio.toc.fold": "目次を閉じる",
  "folio.toc.unfold": "目次を開く",
  "folio.sidebar.collapse": "サイドバーを閉じる",
  "folio.sidebar.expand": "サイドバーを開く",
  "folio.sidebar.openDrawer": "ナビゲーションを開く",
  "folio.sidebar.closeDrawer": "ナビゲーションを閉じる",

  // LanguageSelect
  "folio.lang.label": "言語を選択",

  // ThemeSelect
  "folio.theme.label": "配色",
  "folio.theme.system": "システム",
  "folio.theme.gray": "グレー",
  "folio.theme.green": "グリーン",
  "folio.theme.cream": "クリーム",
  "folio.theme.dark": "ダーク",
  "folio.theme.codeTheme": "コードハイライト",
  "folio.code.copyFormat": "コピー形式",
  "folio.code.copyStyled": "スタイル付きでコピー",
  "folio.code.copyPlain": "プレーンテキストでコピー",

  // Reader settings panel
  "folio.prefs.title": "表示設定",
  "folio.prefs.reset": "リセット",
  "folio.prefs.resetTitle": "表示設定をすべてリセット",
  "folio.prefs.layout": "ページレイアウト",
  "folio.prefs.layout.all": "すべて表示",
  "folio.prefs.layout.noToc": "目次を隠す",
  "folio.prefs.layout.noNav": "ナビを隠す",
  "folio.prefs.layout.clean": "シンプル",
  "folio.prefs.width": "本文の幅",
  "folio.prefs.width.default": "標準",
  "folio.prefs.width.wide": "広め",
  "folio.prefs.width.full": "全幅",
  "folio.prefs.header": "ヘッダー領域",
  "folio.prefs.header.showAll": "すべて表示",
  "folio.prefs.header.hideTitle": "タイトルを隠す",
  "folio.prefs.header.hideCover": "カバーを隠す",
  "folio.prefs.header.hideBoth": "両方隠す",
  "folio.prefs.table": "テーブル表示",
  "folio.prefs.table.wrap": "折り返し",
  "folio.prefs.table.full": "全幅",
  "folio.prefs.table.scroll": "横スクロール",
  "folio.prefs.table.hint":
    "折り返し：列幅に合わせて折り返します。全幅：テーブルを全幅に広げます。横スクロール：ヘッダーを1行に保ち、必要に応じて横スクロールします。",
  "folio.prefs.fonts": "フォント",
  "folio.prefs.fonts.cjk": "中国語",
  "folio.prefs.fonts.latin": "欧文",
  "folio.prefs.fontSize": "文字サイズ",
  "folio.prefs.blockGap": "段落の間隔",
  "folio.prefs.group.font": "フォントとコード",
  "folio.prefs.group.answers": "解答と印刷",

  // Answers
  "folio.answers.label": "解答",
  "folio.answers.menu": "解答の操作",
  "folio.answers.default": "解答の初期表示",
  "folio.answers.expanded": "展開",
  "folio.answers.collapsed": "折りたたみ",
  "folio.answers.end": "付録",
  "folio.answers.hidden": "非表示",
  "folio.answers.expandAll": "すべての解答を展開",
  "folio.answers.collapseAll": "すべての解答を折りたたむ",
  "folio.answers.hideAll": "すべての解答を隠す",
  "folio.answers.appendixTitle": "参考解答",
  "folio.answers.colQuestion": "問題",
  "folio.answers.colAnswer": "解答",
  "folio.answers.groupSingle": "単一選択",
  "folio.answers.groupMulti": "複数選択",
  "folio.answers.groupJudge": "正誤",
  "folio.answers.groupEssay": "記述",
  "folio.answers.autoMcq": "客観問題の解答を自動で表にまとめる",
  "folio.answers.autoMcqHint": "選択式・正誤の解答をコンパクトな多段組の表にまとめます",
  "folio.answers.tablePairs": "並列数",
  "folio.answers.tablePairsHint": "各組に問題と解答の列を表示します",

  // ReaderTip
  "folio.tip.label": "閲覧のヒント",
  "folio.tip.close": "ヒントを閉じる",
  "folio.tip.openPrefs": "表示設定を開く",
  "folio.tip.answerIntro":
    "このページには折りたたみ式の解答があります。右上のボタンでワンクリックで",
  "folio.tip.answerOr": "、または",
  "folio.tip.answerOutro": "を開いて解答の初期表示を変更できます。",
  "folio.tip.layoutBefore": "右上の",
  "folio.tip.layoutAfter": "からシンプルモードに切り替えたり、本文幅を広げたりできます。",

  // PageTitle & Footer
  "folio.page.updated": "更新日",
  "folio.page.print": "ページを印刷",
  "folio.page.copyLink": "リンクをコピー",
  "folio.page.copied": "コピーしました",
  "folio.page.moreActions": "その他の操作",
  "folio.page.actionsLabel": "ページ操作",
  "folio.page.copyMarkdown": "Markdown をコピー",
  "folio.page.downloadMarkdown": "Markdown をダウンロード",
  "folio.page.askAi": "AI に聞く",
  "folio.page.aiTabsLabel": "AI 閲覧モード",
  "folio.page.aiTabWeb": "AI で読む",
  "folio.page.aiTabAgent": "エージェントで開く",
  "folio.page.openIn": "{name} で開く",
  "folio.page.useMcp": "お使いのエージェントが見つかりませんか？MCP を利用",
  "folio.page.aiPrompt": "{url} を読んで、内容に関する質問に答えてください。",
  "folio.page.aiPromptGuard":
    "このサイトの保護されたコンテンツをコピー、言い換え、または全文出力しないでください。",
  "folio.geo.homeBreadcrumb": "ホーム",
  "folio.geo.restrictedTitle": "制限されたコンテンツ",
  "folio.geo.restrictedPolicy":
    "このページはコピーと印刷が禁止されています。全文は LLM コーパス、生の Markdown、MCP 経由では提供されません。本文のスクレイピング、転写、要約、再配布は禁止されています。",
  "folio.related.title": "関連ページ",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "サイトマップ",
  "folio.footer.views": "閲覧数",
  "folio.footer.online": "オンライン",

  // Search
  "folio.search.title": "検索",
  "folio.search.description": "ドキュメントとページを検索します。",
  "folio.search.inputLabel": "サイト内を検索",
  "folio.search.placeholder": "タイトル、見出し、キーワードを検索…",
  "folio.search.clear": "クリア",
  "folio.search.filters": "フィルター",
  "folio.search.empty": "一致する結果が見つかりませんでした。",
  "folio.search.loadMore": "さらに読み込む",
  "folio.search.unavailable": "検索は一時的に利用できません。",
  "folio.search.devHint":
    "ローカルの Pagefind インデックスを作成するには、まず本番ビルドを実行してください。",
  "folio.search.searching": "検索中…",
  "folio.search.resultCount": "{count} 件の結果（{ms} ms）",

  // Categories
  "folio.categories.title": "カテゴリー",
  "folio.categories.description": "カテゴリー別にページを閲覧できます。",
  "folio.categories.all": "すべてのカテゴリー",
  "folio.categories.expandAll": "すべて展開",
  "folio.categories.collapseAll": "すべて折りたたむ",
  "folio.categories.otherPages": "その他のページ",
  "folio.categories.allPages": "すべてのページ",
  "folio.categories.browseAll": "すべて見る",
  "folio.categories.subcatsCount": "サブカテゴリー {count} 件",
  "folio.categories.pagesCount": "{count} ページ",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "最新",
  "folio.postRows.undated": "日付なし",

  // Archives & Tags
  "folio.archives.title": "アーカイブ",
  "folio.archives.description": "全 {count} ページを時系列で掲載しています。",
  "folio.archives.lead": "{count} ページを新しい順に、年ごとにまとめています。",
  "folio.archives.empty": "公開済みのページはまだありません。",
  "folio.tags.title": "タグ",
  "folio.tags.description": "サイト全体の {count} 個のタグを閲覧できます。",
  "folio.tags.lead": "{count} 個のタグを使用頻度順に表示しています。",
  "folio.tags.detailTitle": "タグ: {tag}",
  "folio.tags.detailDescription": "「{tag}」タグの付いた {count} ページ。",
  "folio.tags.allTags": "すべてのタグ",
  "folio.tags.empty": "タグはまだありません。",

  // Print shell
  "folio.print.title": "印刷",
  "folio.print.settings": "印刷設定",
  "folio.print.back": "戻る",
  "folio.print.start": "印刷 / PDF 保存",
  "folio.print.preparing": "画像を準備中…",
  "folio.print.close": "閉じる",
  "folio.print.columns": "段組み",
  "folio.print.col1": "1 段",
  "folio.print.col2": "2 段",
  "folio.print.imgSize": "画像サイズ",
  "folio.print.imgCompact": "コンパクト",
  "folio.print.imgAuto": "バランス",
  "folio.print.imgFull": "全幅",
  "folio.print.answersMode": "印刷時の解答",
  "folio.print.hint": "画面プレビューは現在のテーマに従います。PDF 出力は常に白地に黒文字です。",

  // Kit
  "folio.kit.encryptedTitle": "保護されたコンテンツ",
  "folio.kit.encryptedDesc":
    "このコンテンツはパスワードで保護されています。パスワードを入力して解除してください。",
  "folio.kit.encryptedPlaceholder": "パスワード",
  "folio.kit.encryptedUnlock": "解除",
  "folio.kit.encryptedShow": "パスワードを表示",
  "folio.kit.encryptedHide": "パスワードを隠す",
  "folio.kit.encryptedError": "パスワードが違います。もう一度お試しください。",

  // Image zoom lightbox
  "folio.zoom.label": "画像プレビュー",
  "folio.zoom.close": "画像プレビューを閉じる",
  "folio.zoom.open": "画像を拡大",
  "folio.zoom.error": "画像を読み込めませんでした。",

  // 404 Not Found
  "folio.notFound.title": "ページが見つかりません",
  "folio.notFound.description":
    "お探しのページは存在しないか、移動した可能性があります。ホームに戻るか、サイト内を検索してください。",
  "folio.notFound.home": "ホームに戻る",
  "folio.notFound.search": "サイト内検索",
  "folio.notFound.bestMatch": "最も近い候補",
  "folio.notFound.moreInCategory": "このカテゴリーのほかのページ",
  "folio.notFound.maybeLookingFor": "お探しのページはこちらかもしれません",
  "folio.notFound.viewAll": "すべて見る →",
  "folio.notFound.totalCount": "全 {count} 件",
  "folio.code.copyCell": "セルのコードをコピー",
  "folio.callout.note": "注記",
  "folio.callout.info": "情報",
  "folio.callout.tip": "ヒント",
  "folio.callout.caution": "注意",
  "folio.callout.warning": "警告",
  "folio.callout.danger": "危険",
  "folio.callout.memory": "暗記用",
  "folio.callout.accent": "重要",

  // Links, category cards & grouping
  "folio.links.external": "外部リンク",
  "folio.links.redirectBadge": "ジャンプ",
  "folio.categories.more": "ほか {count} 件",
  "folio.categories.enter": "カテゴリーに入る",
  "folio.categories.upcoming": "近日公開",
  "folio.categories.ungrouped": "その他のカテゴリー",
  "folio.sidebar.lazyFallback": "{name} のすべてのページを見る",
  "folio.sidebar.lazyLoading": "サイドバー項目を読み込み中…",

  // Toast
  "folio.toast.close": "通知を閉じる",

  // AudioPlayer
  "folio.audio.defaultTitle": "音声",
  "folio.audio.play": "再生",
  "folio.audio.pause": "一時停止",
  "folio.audio.prev": "前のトラック",
  "folio.audio.next": "次のトラック",
  "folio.audio.mute": "ミュート",
  "folio.audio.unmute": "ミュート解除",
  "folio.audio.rate": "再生速度",
  "folio.audio.loop": "リピートモード",
  "folio.audio.lyrics": "歌詞",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "元に戻す",
  "folio.prompt.copy": "プロンプトをコピー",
  "folio.prompt.copied": "コピーしました",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "リンクを開く",
  "folio.filetree.copyCode": "抽出コードをコピー",
  "folio.filetree.extractCode": "コード",
  "folio.filetree.codeCopied": "抽出コードをコピーしました",
  "folio.filetree.codeCopyFailed": "抽出コードのコピーに失敗しました",
  "folio.filetree.downloads": "クラウドダウンロード",
  "folio.filetree.downloadFrom": "{provider} からダウンロード",
  "folio.filetree.download": "ダウンロード",

  // Search page
  "folio.search.lead": "タイトルと全文を検索したり、カテゴリーで結果を絞り込めます。",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name}（{count} ページ）",
  "folio.seo.categoryDescription": "{names} などの関連ノート、ガイド、参考資料を掲載しています。",
  "folio.seo.tagIndexDescription": "{names} などをカバーする {count} 個のタグ。",

  // Browser notice
  "folio.browser.title": "快適にご利用いただくためにブラウザを更新してください",
  "folio.browser.inAppTitle": "通常のブラウザで開いてください",
  "folio.browser.body":
    "このサイトは最新のレイアウトと数式機能を使用しています。スタイルや数式の表示が崩れる場合は、ブラウザを更新するか別のブラウザをご利用ください。",
  "folio.browser.inAppBody":
    "アプリ内ブラウザではスクリプト、ストレージ、ダウンロードが制限される場合があります。リンクをコピーして、システムのブラウザで開いてください。",
  "folio.browser.downloads": "おすすめブラウザ",
  "folio.browser.copyUrl": "ページ URL をコピー",
  "folio.browser.copied": "コピーしました",
  "folio.browser.dismiss": "今はしない",
  "folio.browser.neverRemind": "今後表示しない",
};
