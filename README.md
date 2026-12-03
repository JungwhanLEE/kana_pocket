# kana_pocket

바쁜 현대인을 위한 히라가나·가타가나 무료 딸깍 공부

히라가나와 가타카나 기본 92자를 카드와 발음으로 익히는 모바일 웹사이트입니다. 각 행의 퀴즈에서 문자와 로마자를 번갈아 맞히고, 틀린 문자는 오답 복습에서 다시 연습합니다. 학습 기록은 사용 중인 브라우저에 저장됩니다.

## 개발과 배포

`JungwhanLEE/kana_pocket`이 가나 포켓의 개발 원본입니다. 앞으로 기능 수정과 배포는 이 저장소를 기준으로 진행합니다. HTML, CSS, JavaScript 파일을 직접 수정할 수 있습니다. 별도의 빌드 단계는 없습니다.

로컬에서는 저장소 루트에서 `python3 -m http.server 8000`을 실행하고 브라우저에서 `http://localhost:8000/`을 엽니다. GitHub Pages는 `main` 브랜치의 루트에서 배포합니다.

- `kana.js`에 문자, 로마자, 한글 근사음과 문제 생성 로직이 있습니다.
- `app.js`는 문자 카드, 음원 재생, 퀴즈 채점과 학습 기록을 관리합니다.
- `audio/`에는 두 문자 체계가 함께 사용하는 발음 파일 46개가 있습니다.

## 글꼴과 음성

Noto Sans KR과 Noto Sans JP의 서브셋을 사용합니다. 라이선스는 [한국어 글꼴](fonts/OFL-ko.txt)과 [일본어 글꼴](fonts/OFL-ja.txt) 파일에 있습니다.

발음은 Open JTalk와 HTS Voice “Mei”로 합성했습니다. 음성 모델의 저작자는 Nagoya Institute of Technology의 MMDAgent Project Team입니다. [음성 모델 라이선스](audio/LICENSE-Mei.txt)
