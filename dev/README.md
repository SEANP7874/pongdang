# 퐁당! 개발 폴더
- `src/` 원본 코드, `lib/` three.js r160 (MIT)
- `python3 build.py` 를 실행하면 `dev/index.html` 이 만들어지고, 이 파일을 저장소 최상위로 복사하면 배포됨
- `node sim.js 200` 봇으로 스테이지별 클리어율 측정, `node sim_height.js 60` 높이(맨 위, 맨 아래 등)별 난이도 측정, `node suit.js` 수트별 상성 측정
- 난이도는 `src/data.js` 의 STAGES 표에서 조정

## 조작
- 손가락 이동 배율은 `src/main.js` 의 GAIN, 따라오는 속도는 `src/core.js` 의 move 에서 조정
- 위아래로 움직일 수 있는 폭은 `src/core.js` 맨 위의 UP, DOWN, DOWN_BOSS. 높이에 따른 속도 변화는 step 의 `G.oy>0?...` 부분

## 튕기기 힘
- 몬스터를 피하면 힘이 모이고(아슬아슬하면 2배), 가득 차면 3번 쓸 수 있고, 다 쓰면 꺼짐
- 켜지는 데 필요한 피하기 횟수는 `src/data.js` STAGES 의 pn, 무한 모드는 `src/core.js` 의 needOf, 쓸 수 있는 횟수는 PMAX

## 배포 전 점검
- `node check_all.js` (playwright 필요) 게임의 모든 사건과 창을 4개 언어로 강제로 띄워 오류가 없는지 확인. 저장소 최상위 index.html 을 검사함

## 언어
- 번역은 `src/i18n.js` 한 곳에 모여 있음. 한국어 문장이 열쇠이고 값은 [영어, 일본어, 중국어] 순서. 문구를 고치면 글꼴도 새로 추려야 함
- 주소 끝에 `?lang=en`, `?lang=ja`, `?lang=zh`, `?lang=ko` 를 붙이면 그 언어로 열림

## 글꼴 (모두 SIL OFL)
- 제목 Bagel Fat One, 본문 나눔스퀘어라운드(한국어) / Fredoka(영어) / Mochiy Pop One, M PLUS Rounded 1c(일본어) / ZCOOL KuaiLe, Noto Sans SC(중국어)
- 화면에 나오는 글자만 추려 저장소 최상위 `fonts/` 에 둠. 새 글자를 쓰면 `npm i @fontsource/bagel-fat-one @fontsource/fredoka @fontsource/mochiy-pop-one @fontsource/m-plus-rounded-1c @fontsource/zcool-kuaile @fontsource/noto-sans-sc @kfonts/nanum-square-round` 후 `FONT_SRC=node_modules FONT_OUT=../fonts python3 build.py`

## 모습
- 라빈은 `src/body.js`(몸, 머리 형태와 비율)와 `src/rabin.js`(표정, 머리카락, 수트, 자세)에서 조정
- 화면 디자인은 `src/style.css`(색은 맨 위 `:root`)와 `src/ui.html` 에서 조정
- 그림은 `art/` 에서 만듦: `node art/make.js` 화면용 그림(`src/art.js`), `python3 art/logo.py` 언어별 로고, `node art/extra.js` 앱 아이콘 원본과 로딩, 공유 그림, `python3 art/icons.py ..` 크기별 아이콘
