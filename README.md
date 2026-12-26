# 아주 ABC 팔레트 웹 체험판

index.html을 Chrome이나 Safari에서 열면 됩니다. 설치와 서버가 필요 없습니다. 브라우저 저장소는 파일 경로별로 달라질 수 있습니다.

- page.html, style.css, app.js가 화면과 동작을 담당합니다.
- data.js에 ABC와 교과목, 시간표 예시가 있습니다. news.json은 공식 공지 목록입니다.
- python3 build.py로 단일 HTML을 다시 만듭니다. 테스트는 playwright-core와 Chrome이 설치된 환경에서 node test.cjs로 실행합니다.
- 화면 전체를 이미지로 넣지 않았습니다. 공식 사이트의 장식용 아이콘과 로고만 assets에 있습니다.

## 참고 자료

[공식 사이트](https://abc.ajou.ac.kr/ajouabc/index.do)와 학생용 매뉴얼, [대학혁신팀 소개 영상](https://www.youtube.com/watch?v=V6swLIkTG20), [교육혁신팀 수상작](https://abc.ajou.ac.kr/ajouabc/abc/gallery-board.do?mode=view&articleNo=13), [모의시간표 안내](https://abc.ajou.ac.kr/ajouabc/abc/gallery-board.do?mode=view&articleNo=24)를 참고했습니다.

실제 인증·학사 정보 조회·수강신청을 지원하지 않습니다. 일부 교과목 연결과 학점, 학기, 프로필은 예시입니다. 데스크톱용이며 인터넷 연결은 외부 링크를 열 때 필요합니다.

## 공식 영상 대조판

[소개 영상](https://www.youtube.com/watch?v=V6swLIkTG20)의 구간별 화면을 확인했습니다. 아래 시각은 대조한 영상 재생 위치입니다.

- 00:54~01:43　ABC List → 첨단ICT융합대학 → 반도체회로설계 → 교과목 3개 Pick
- 01:58~03:09　전체 메뉴, 제1전공, 전공 과목과 교양필수 탭
- 03:20~04:30　교과목 색상, 수업과 History 탭
- 04:59~05:59　2학년 2학기 설정, 선택 목록, 로드맵 저장
- 06:09~07:09　모의시간표 설정과 보관함
- 07:30~07:40　홈 연결선과 아이콘 등장

[수업 탐색 시연](https://abc.ajou.ac.kr/ajouabc/abc/gallery-board.do?mode=view&articleNo=6)과 [시간표 시연](https://abc.ajou.ac.kr/ajouabc/abc/gallery-board.do?mode=view&articleNo=7)에서 읽은 12개 분반은 video-data.js에 있습니다. video-ui.js에서 필터, 수강번호, 시간 충돌, 학기 설정창을 수정합니다. node video-test.cjs로 검사합니다.

수업 전체 조회에서 EP.02 시연 수업 5개 보기를 누르고 모두 선택해 Pick한 뒤 모의시간표를 생성하면 공식 시연의 배치와 색상을 확인할 수 있습니다. 기존 수업과 겹치면 같은 시간의 다른 수업을 해제하세요. History는 이 브라우저에 저장한 시간표에서 생성합니다. 학기, 일부 필터 속성은 예시이며 미확인 정보는 —로 표시합니다.

## 영상과 웹 화면 대조 후 수정한 사항

- 01:03 첨단ICT융합대학의 첫 네 카드와 전공 검색을 반영했습니다. 카드만 나온 세 주제는 과목 구성을 비워 두었습니다.
- 01:23, 01:32 디지털집적회로의 과목 상세와 학기 이력을 구분했습니다. 이력은 영상의 교육과정 표로, 수강 신청 가능 여부를 의미하지 않습니다.
- 02:33~03:04 제1전공에서 첨단ICT융합대학을 고르고 검색하면 전자공학전공의 공개 예시 다섯 과목을 볼 수 있습니다. 나머지 학과, 분류 및 교양필수는 공개 범위를 넘어서는 예시입니다.
- 04:30 상단 메뉴, 05:30 학기별 선택 및 색상, 05:59 저장본 열람, 06:20 야간 교시, 07:20 공지 카드 반영. 공지 표지와 일부 연결은 체험판에 맞춰 재구성했습니다.
- fidelity.js에 추가 화면이 있습니다. node fidelity-test.cjs는 과목 상세, 학기 조회, 검색과 정렬, 저장본 미리보기, CSV와 PNG 내보내기를 점검합니다. node compare.cjs는 대조용 웹 화면을 임시 폴더에 생성합니다.
