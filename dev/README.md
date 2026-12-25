# 퐁당! 개발 폴더
- `src/` 원본 코드, `lib/` three.js r160 (MIT), Jua 글꼴 (SIL OFL)
- `python3 build.py` 를 실행하면 `dev/index.html` 이 만들어지고, 이 파일을 저장소 최상위로 복사하면 배포됨
- `node sim.js 200` 봇으로 스테이지별 클리어율 측정, `node suit.js` 수트별 상성 측정
- 난이도는 `src/data.js` 의 STAGES 표에서 조정
- 라빈 모습은 `src/body.js`(몸, 머리 형태와 비율)와 `src/rabin.js`(표정, 머리카락, 수트, 자세)에서 조정
- 터치 빠르기는 `src/main.js` 의 pointermove, 추종 속도는 `src/core.js` 의 move 에서 조정
- 그림은 `art/` 에서 만듦: `node art/make.js` 화면용 그림(`src/art.js`), `python3 art/logo.py` 로고, `node art/extra.js` 앱 아이콘 원본과 로딩, 공유 그림, `python3 art/icons.py ..` 크기별 아이콘
- 화면 디자인은 `src/style.css`(색은 맨 위 `:root`)와 `src/ui.html` 에서 조정
