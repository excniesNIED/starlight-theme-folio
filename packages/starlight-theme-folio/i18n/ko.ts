import type { FolioTranslationKey } from "./en.js";

export const ko: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "사이트 탐색",
  "folio.toc.title": "목차",
  "folio.toc.backToTop": "맨 위로",
  "folio.toc.fold": "목차 접기",
  "folio.toc.unfold": "목차 펼치기",
  "folio.sidebar.collapse": "사이드바 접기",
  "folio.sidebar.expand": "사이드바 펼치기",
  "folio.sidebar.openDrawer": "탐색 메뉴 열기",
  "folio.sidebar.closeDrawer": "탐색 메뉴 닫기",

  // LanguageSelect
  "folio.lang.label": "언어 선택",

  // ThemeSelect
  "folio.theme.label": "색상 테마",
  "folio.theme.system": "시스템",
  "folio.theme.gray": "회색",
  "folio.theme.green": "초록색",
  "folio.theme.cream": "크림색",
  "folio.theme.dark": "다크",
  "folio.theme.codeTheme": "코드 하이라이트",
  "folio.code.copyFormat": "복사 형식",
  "folio.code.copyStyled": "스타일 포함 복사",
  "folio.code.copyPlain": "일반 텍스트로 복사",

  // Reader settings panel
  "folio.prefs.title": "읽기 설정",
  "folio.prefs.reset": "초기화",
  "folio.prefs.resetTitle": "모든 읽기 설정 초기화",
  "folio.prefs.layout": "페이지 레이아웃",
  "folio.prefs.layout.all": "모두 표시",
  "folio.prefs.layout.noToc": "목차 숨기기",
  "folio.prefs.layout.noNav": "탐색 메뉴 숨기기",
  "folio.prefs.layout.clean": "깔끔하게",
  "folio.prefs.width": "본문 너비",
  "folio.prefs.width.default": "기본",
  "folio.prefs.width.wide": "넓게",
  "folio.prefs.width.full": "전체",
  "folio.prefs.header": "헤더 영역",
  "folio.prefs.header.showAll": "모두 표시",
  "folio.prefs.header.hideTitle": "제목 숨기기",
  "folio.prefs.header.hideCover": "커버 숨기기",
  "folio.prefs.header.hideBoth": "모두 숨기기",
  "folio.prefs.table": "테이블 표시",
  "folio.prefs.table.wrap": "줄바꿈",
  "folio.prefs.table.full": "전체 너비",
  "folio.prefs.table.scroll": "가로 스크롤",
  "folio.prefs.table.hint":
    "줄바꿈: 열 너비에 맞춰 줄바꿈합니다. 전체 너비: 테이블을 전체 너비로 늘립니다. 가로 스크롤: 헤더를 한 줄로 유지하고 필요 시 가로로 스크롤합니다.",
  "folio.prefs.fonts": "글꼴",
  "folio.prefs.fonts.cjk": "중국어",
  "folio.prefs.fonts.latin": "라틴 문자",
  "folio.prefs.fontSize": "글꼴 크기",
  "folio.prefs.blockGap": "문단 간격",

  // Answers
  "folio.answers.label": "정답",
  "folio.answers.menu": "정답 작업",
  "folio.answers.default": "정답 기본 표시",
  "folio.answers.expanded": "펼치기",
  "folio.answers.collapsed": "접기",
  "folio.answers.end": "부록",
  "folio.answers.hidden": "숨기기",
  "folio.answers.expandAll": "모든 정답 펼치기",
  "folio.answers.collapseAll": "모든 정답 접기",
  "folio.answers.hideAll": "모든 정답 숨기기",
  "folio.answers.appendixTitle": "참고 정답",
  "folio.answers.colQuestion": "문제",
  "folio.answers.colAnswer": "정답",
  "folio.answers.groupSingle": "단일 선택",
  "folio.answers.groupMulti": "복수 선택",
  "folio.answers.groupJudge": "참 / 거짓",
  "folio.answers.groupEssay": "서술형",
  "folio.answers.autoMcq": "객관식 정답을 자동으로 표로 묶기",
  "folio.answers.autoMcqHint": "선택형과 참/거짓 정답을 여러 열의 간결한 표로 묶습니다",
  "folio.answers.tablePairs": "열 쌍 수",
  "folio.answers.tablePairsHint": "각 쌍에 문제와 정답 열이 표시됩니다",

  // ReaderTip
  "folio.tip.label": "읽기 팁",
  "folio.tip.close": "팁 닫기",
  "folio.tip.openPrefs": "읽기 설정 열기",
  "folio.tip.answerIntro": "이 페이지에는 접을 수 있는 정답이 있습니다. 오른쪽 위 버튼으로 한 번에",
  "folio.tip.answerOr": "하거나",
  "folio.tip.answerOutro": "을 열어 정답 기본 표시 방식을 변경할 수 있습니다.",
  "folio.tip.layoutBefore": "오른쪽 위의",
  "folio.tip.layoutAfter": "을 열어 깔끔 모드로 전환하거나 본문 너비를 넓힐 수 있습니다.",

  // PageTitle & Footer
  "folio.page.updated": "업데이트",
  "folio.page.print": "페이지 인쇄",
  "folio.page.copyLink": "링크 복사",
  "folio.page.copied": "복사됨",
  "folio.page.moreActions": "추가 작업",
  "folio.page.actionsLabel": "페이지 작업",
  "folio.page.copyMarkdown": "Markdown 복사",
  "folio.page.downloadMarkdown": "Markdown 다운로드",
  "folio.page.askAi": "AI에게 질문",
  "folio.page.aiTabsLabel": "AI 읽기 모드",
  "folio.page.aiTabWeb": "AI로 읽기",
  "folio.page.aiTabAgent": "에이전트에서 열기",
  "folio.page.openIn": "{name}에서 열기",
  "folio.page.useMcp": "에이전트가 없나요? MCP 사용",
  "folio.page.aiPrompt": "{url}을 읽고 관련 질문에 답해 주세요.",
  "folio.page.aiPromptGuard":
    "이 사이트의 보호된 콘텐츠를 복사하거나 바꿔 쓰거나 전문을 출력하지 마세요.",
  "folio.geo.homeBreadcrumb": "홈",
  "folio.geo.restrictedTitle": "제한된 콘텐츠",
  "folio.geo.restrictedPolicy":
    "이 페이지는 복사와 인쇄가 금지되어 있습니다. 전체 소스는 LLM 코퍼스, 원본 Markdown, MCP를 통해 제공되지 않습니다. 본문을 스크래핑, 전사, 요약, 재배포하지 마세요.",
  "folio.related.title": "관련 페이지",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "사이트맵",
  "folio.footer.views": "조회수",
  "folio.footer.online": "온라인",

  // Search
  "folio.search.title": "검색",
  "folio.search.description": "문서와 페이지를 검색합니다.",
  "folio.search.inputLabel": "사이트 내 검색",
  "folio.search.placeholder": "제목, 헤딩, 키워드 검색…",
  "folio.search.clear": "지우기",
  "folio.search.filters": "필터",
  "folio.search.empty": "일치하는 결과가 없습니다.",
  "folio.search.loadMore": "결과 더 보기",
  "folio.search.unavailable": "검색을 일시적으로 사용할 수 없습니다.",
  "folio.search.devHint": "로컬 Pagefind 인덱스를 만들려면 먼저 프로덕션 빌드를 실행하세요.",
  "folio.search.searching": "검색 중…",
  "folio.search.resultCount": "결과 {count}건 ({ms}ms)",

  // Categories
  "folio.categories.title": "카테고리",
  "folio.categories.description": "카테고리별로 페이지를 둘러보세요.",
  "folio.categories.all": "전체 카테고리",
  "folio.categories.expandAll": "모두 펼치기",
  "folio.categories.collapseAll": "모두 접기",
  "folio.categories.otherPages": "기타 페이지",
  "folio.categories.allPages": "전체 페이지",
  "folio.categories.browseAll": "전체 보기",
  "folio.categories.subcatsCount": "하위 카테고리 {count}개",
  "folio.categories.pagesCount": "페이지 {count}개",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "최신",
  "folio.postRows.undated": "날짜 없음",

  // Archives & Tags
  "folio.archives.title": "아카이브",
  "folio.archives.description": "전체 {count}개 페이지를 시간순으로 정리했습니다.",
  "folio.archives.lead": "{count}개 페이지를 최신순으로, 연도별로 묶었습니다.",
  "folio.archives.empty": "아직 게시된 페이지가 없습니다.",
  "folio.tags.title": "태그",
  "folio.tags.description": "사이트 전체의 태그 {count}개를 둘러보세요.",
  "folio.tags.lead": "태그 {count}개를 사용 빈도순으로 표시합니다.",
  "folio.tags.detailTitle": "태그: {tag}",
  "folio.tags.detailDescription": '"{tag}" 태그가 달린 페이지 {count}개.',
  "folio.tags.allTags": "전체 태그",
  "folio.tags.empty": "아직 태그가 없습니다.",

  // Print shell
  "folio.print.title": "인쇄",
  "folio.print.settings": "인쇄 설정",
  "folio.print.back": "뒤로",
  "folio.print.start": "인쇄 / PDF 저장",
  "folio.print.preparing": "이미지 준비 중…",
  "folio.print.close": "닫기",
  "folio.print.columns": "단 나누기",
  "folio.print.col1": "1단",
  "folio.print.col2": "2단",
  "folio.print.imgSize": "이미지 크기",
  "folio.print.imgCompact": "작게",
  "folio.print.imgAuto": "보통",
  "folio.print.imgFull": "전체 너비",
  "folio.print.answersMode": "인쇄 시 정답",
  "folio.print.hint":
    "화면 미리보기는 현재 테마를 따르며, PDF 내보내기는 항상 흰 배경에 검은 글씨입니다.",

  // Kit
  "folio.kit.encryptedTitle": "보호된 콘텐츠",
  "folio.kit.encryptedDesc":
    "이 콘텐츠는 비밀번호로 보호되어 있습니다. 비밀번호를 입력하여 잠금을 해제하세요.",
  "folio.kit.encryptedPlaceholder": "비밀번호",
  "folio.kit.encryptedUnlock": "잠금 해제",
  "folio.kit.encryptedShow": "비밀번호 표시",
  "folio.kit.encryptedHide": "비밀번호 숨기기",
  "folio.kit.encryptedError": "비밀번호가 올바르지 않습니다. 다시 시도해 주세요.",

  // Image zoom lightbox
  "folio.zoom.label": "이미지 미리보기",
  "folio.zoom.close": "이미지 미리보기 닫기",
  "folio.zoom.open": "이미지 확대",
  "folio.zoom.error": "이미지를 불러오지 못했습니다.",

  // 404 Not Found
  "folio.notFound.title": "페이지를 찾을 수 없습니다",
  "folio.notFound.description":
    "요청하신 페이지가 존재하지 않거나 이동했을 수 있습니다. 홈으로 돌아가거나 사이트 내에서 검색해 보세요.",
  "folio.notFound.home": "홈으로 돌아가기",
  "folio.notFound.search": "사이트 검색",
  "folio.notFound.bestMatch": "가장 가까운 결과",
  "folio.notFound.moreInCategory": "이 카테고리의 다른 페이지",
  "folio.notFound.maybeLookingFor": "이 페이지를 찾고 계신가요?",
  "folio.notFound.viewAll": "전체 보기 →",
  "folio.notFound.totalCount": "총 {count}개",
  "folio.code.copyCell": "셀 코드 복사",
  "folio.callout.note": "참고",
  "folio.callout.info": "정보",
  "folio.callout.tip": "팁",
  "folio.callout.caution": "주의",
  "folio.callout.warning": "경고",
  "folio.callout.danger": "위험",
  "folio.callout.memory": "암기 도우미",
  "folio.callout.accent": "핵심",

  // Links, category cards & grouping
  "folio.links.external": "외부 링크",
  "folio.links.redirectBadge": "이동",
  "folio.categories.more": "{count}개 더",
  "folio.categories.enter": "카테고리 들어가기",
  "folio.categories.upcoming": "공개 예정",
  "folio.categories.ungrouped": "기타 카테고리",
  "folio.sidebar.lazyFallback": "{name}의 모든 페이지 보기",
  "folio.sidebar.lazyLoading": "사이드바 항목 불러오는 중…",

  // Toast
  "folio.toast.close": "알림 닫기",

  // AudioPlayer
  "folio.audio.defaultTitle": "오디오",
  "folio.audio.play": "재생",
  "folio.audio.pause": "일시정지",
  "folio.audio.prev": "이전 트랙",
  "folio.audio.next": "다음 트랙",
  "folio.audio.mute": "음소거",
  "folio.audio.unmute": "음소거 해제",
  "folio.audio.rate": "재생 속도",
  "folio.audio.loop": "반복 모드",
  "folio.audio.lyrics": "가사",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "실행 취소",
  "folio.prompt.copy": "프롬프트 복사",
  "folio.prompt.copied": "복사됨",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "링크 열기",
  "folio.filetree.copyCode": "추출 코드 복사",
  "folio.filetree.extractCode": "코드",
  "folio.filetree.codeCopied": "추출 코드가 복사되었습니다",
  "folio.filetree.codeCopyFailed": "추출 코드 복사에 실패했습니다",
  "folio.filetree.downloads": "클라우드 다운로드",
  "folio.filetree.downloadFrom": "{provider}에서 다운로드",
  "folio.filetree.download": "다운로드",

  // Search page
  "folio.search.lead": "제목과 전문을 검색하거나 카테고리로 결과를 좁혀 보세요.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} (페이지 {count}개)",
  "folio.seo.categoryDescription": "{names} 및 관련 노트, 가이드, 참고 자료를 다룹니다.",
  "folio.seo.tagIndexDescription": "{names} 등을 다루는 태그 {count}개.",

  // Browser notice
  "folio.browser.title": "더 나은 경험을 위해 브라우저를 업데이트하세요",
  "folio.browser.inAppTitle": "일반 브라우저에서 열기",
  "folio.browser.body":
    "이 사이트는 최신 레이아웃과 수식 기능을 사용합니다. 스타일이나 수식이 깨져 보이면 브라우저를 업데이트하거나 다른 브라우저를 사용하세요.",
  "folio.browser.inAppBody":
    "인앱 브라우저는 스크립트, 저장소, 다운로드를 제한할 수 있습니다. 링크를 복사해 시스템 브라우저에서 여세요.",
  "folio.browser.downloads": "추천 브라우저",
  "folio.browser.copyUrl": "페이지 URL 복사",
  "folio.browser.copied": "복사됨",
  "folio.browser.dismiss": "나중에",
  "folio.browser.neverRemind": "다시 알리지 않기",
};
