# Guam Digital Twin

[**시뮬레이터 열기**](https://ksh900222.github.io/Guam-Digital-Twin/) · [항공뷰](https://ksh900222.github.io/Guam-Digital-Twin/?place=overlook&speed=0) · [수영장 산책](https://ksh900222.github.io/Guam-Digital-Twin/?place=pool-door&auto=1) · [자동 수영](https://ksh900222.github.io/Guam-Digital-Twin/?place=cove-tree&time=14:40&speed=0&auto=1) · [해 질 무렵](https://ksh900222.github.io/Guam-Digital-Twin/?place=bay&time=sunset&look=sun)

Explore Tumon Bay, Guam, on foot, in the water or from above. This unofficial WebGL 2 simulation runs in a browser. Terrain and architecture are approximations. The simulation does not provide live weather or tide data.

괌 투몬만의 두짓비치와 두짓타니, 하얏트 리젠시 괌을 걷고, 수영과 항공뷰로 둘러보는 3D 시뮬레이터입니다. 브라우저에서 WebGL 2와 하드웨어 가속이 필요합니다. 첫 실행 시 지형과 재질, 조명 데이터를 내려받습니다.

스마트폰에서는 처음부터 작은 텍스처와 그림자 지도를 사용하는 경량 모드가 열리고 수중 광선추적은 기본으로 꺼집니다. iPad와 PC에서는 원래 화질을 유지합니다. 화면을 회전하거나 분할해도 바뀌지 않습니다. 기기와 관계없이 [경량 모드](https://ksh900222.github.io/Guam-Digital-Twin/?lite=1)와 [기존 모드](https://ksh900222.github.io/Guam-Digital-Twin/?lite=0)를 직접 선택할 수도 있습니다.

스마트폰에서는 처음에 필요한 파일을 미리 요청하고 정원 조명과 해안 데이터를 무손실 압축으로 받습니다. 압축 해제를 지원하지 않거나 복원에 실패하면 원본을 읽습니다.

이동 방향과 거리에 맞춰 안내판과 장식, 원형 광장과 보도 무늬의 원본 해상도를 복원합니다. 위치를 옮긴 직후에는 작은 글씨와 바닥 무늬가 잠시 흐릴 수 있습니다. 실내 가구 등은 배치 정보를 유지하고 시야와 이동 경로에 맞춰 렌더링용 배열을 생성합니다. 멀리 떠나면 상세 텍스처와 실내 배열을 순차적으로 해제합니다. 시야각과 가시거리, 보행·충돌 경로는 유지됩니다.

## 투몬 14번 도로

[메스클라 도스](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-dos&time=13:00&speed=0) · [JP 슈퍼스토어](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-jp&time=13:00&speed=0) · [하얏트 진입로](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-hyatt&time=13:00&speed=0) · [파크 아케이드](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-park&time=13:00&speed=0)

**위치 이동**을 열면 추천 장소 12곳이 먼저 나옵니다. 지역과 세부 구역을 선택하거나 검색창에 장소 이름을 입력하세요. **14번 도로**에서 산책 출발점 아홉 곳과 기존 교차로, 상가 앞길, 두짓타니 진입로를 찾을 수 있습니다.

큰길을 향한 외관과 보행 구간을 [JP 슈퍼스토어](https://www.visitguam.com/listing/jp-superstore/889/), [메스클라 도스](https://www.iguam.jp/jp/restaurant/MESKLA_DOS_TUMON), [파크 아케이드](https://www.guam.co.kr/en/restaurant/ONIGIRI_SEVEN_JAPANESE_FOOD_STAND?p=japanese) 사진에 맞춰 구성했습니다. 도로 높이와 건물 치수, 점포의 진열과 야간 조명은 추정했습니다. 리프에서 하얏트까지 네 차로를 따라 차량 28대가 이동합니다. 차선 변경과 교차로 회전은 구현하지 않았습니다. 속도와 신호 주기는 추정값입니다. 괌 시각을 고정해도 신호와 차량은 함께 움직입니다.

**위치 이동 → 14번 도로 → 길가 매장과 실내**에서 진입 경로와 실내 시점 16개를 선택할 수 있습니다. [리틀피카스 홀을 지나 테라스까지 걷기](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-shop-pika&time=13:00&speed=0&auto=1) · [JP 호놀룰루 커피](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-shop-coffee-inside&time=13:00&speed=0) · [파크 아케이드 타이누들](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-shop-thai&time=13:00&speed=0&auto=1)

점포 20곳의 실내와 보행 판정은 같은 평면을 사용합니다. 7곳은 [JP 매장 안내도](https://guamplazaresort.com/jpsuperstore/), [커피점 사진](https://islandtime-guam.com/ja/news/food/post-14197/), [리틀피카스 영상](https://www.youtube.com/watch?v=-ufokQbfauE&t=93s) 등으로 확인한 출입구와 집기를 기준으로 구성했습니다. 오니기리 세븐은 주문 창구까지 접근할 수 있고, 아케이드 뒤편 바는 과거 사진을 참고했습니다. 중간 상가 13칸은 건물 폭과 업종을 바탕으로 추정했습니다. 점포 깊이와 좌석 수, 가구 간격은 실측값이 아닙니다.

로컬 서버 실행 후 `node tools/check-route14.js`와 `WK=1 node tools/check-route14.js`로 추천 목록, 검색과 필터, 보도 연결, 차량 이동, 항공뷰와 주요 산책 경로의 왕복을 검사합니다. `node tools/check-shops.js`와 `WK=1 node tools/check-shops.js`는 점포별 경로의 바닥과 장애물, 자동 산책의 양방향 도착을 검사합니다.

[리프에서 하얏트 로비와 해변까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-resort&auto=1&time=13:00&speed=0) · [하얏트 정문에서 출발](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-hyatt&auto=1&time=13:00&speed=0)

[더 플라자 남관](https://www.youtube.com/watch?v=n2EjWs5Fxbo&t=1042s), [14번 도로에서 본 정문](https://www.youtube.com/watch?v=AeFIPKulqjk&t=186s), [차량 승하차장](https://www.youtube.com/watch?v=sElcFOyUqQ0&t=50s), [수영장 아치와 폭포](https://www.youtube.com/watch?v=1fd2MkDkezM&t=392s)를 참고했습니다. 영상에 안 보이는 진입로의 곡률과 경사, 상가의 내부와 업종 표기, 수목 위치와 수로 치수는 추정했습니다. 수영을 허용한 뒤 물에서 아치로 접근하면 다리 아래를 통과할 수 있습니다.

[해변 쪽 보도 종주](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-coast&auto=1&time=13:00&speed=0) · [맞은편 상가 쪽 북행](https://ksh900222.github.io/Guam-Digital-Twin/?place=r14-shops&auto=1&time=13:00&speed=0) · [이전 버전 770322e](https://ksh900222.github.io/Guam-Digital-Twin/classic/?place=r14-jp&time=13:00&speed=0)

### 거리의 상세 표현과 측정

두 보도는 모형 기준 약 651m와 622m입니다. 도로 중심선과 양쪽 단면을 지형, 보행, 도로 표시에 같이 사용합니다. [투몬 위성 영상](https://earth.google.com/web/@13.51367,144.80663,0a,1420d,35y,0h,0t,0r)과 [JP 교차로](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=13.51525,144.80708&heading=25), [도스버거 테라스](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=13.51676,144.80792&heading=220)를 참고했습니다. 서로 다른 연도의 사진이라 입점 상태와 배치는 방문 당시와 다를 수 있습니다.

데스크톱은 큰길을 40m 격자로 나눠 이동 경로 앞의 진열대와 보행자를 먼저 요청합니다. 멀리서는 같은 진열대의 정면 렌더를 구역별로 합쳐 그리고, 가까이에서는 조명을 구운 메시로 전환합니다. 가방, 의류, 카페, 주얼리, 편의점의 첫 진열 공간을 모델링했습니다. 보행 시점에서는 단단한 외벽에 완전히 가려지는 묶음을 제외하고 먼 해안은 같은 정점에서 더 성긴 삼각형을 선택합니다. 기본 지형, 건물 외피, 보행면과 충돌 정보는 계속 유지합니다. 휴대폰과 iPad는 이 추가 파일을 받지 않습니다.

- Blender 5.2에서 `blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/bake-boulevard.py`를 실행해 Cycles 조명과 거리 모델을 다시 만듭니다. 광고판 이미지는 같은 명령에서 마지막 파일을 `tools/shop-prints.py`로 바꿔 생성합니다. 정원 조명과 모바일 데이터는 `npm run bake`로 갱신합니다.
- `node tools/check-traffic.js`는 180초 동안 네 차로의 신호, 차간 거리와 굽이의 연속성을 검증하고 횡단 중 감속과 재출발을 검사합니다.
- `node tools/check-district.js`는 고해상도 모델 전송을 보류한 채 실제 산책을 시작하고 해변을 왕복하며 자원 해제와 재사용을 검사합니다.
- Mac에서 `node tools/bench-boulevard.js`를 실행하면 Chrome에서 1920×1080으로 여섯 구간을 순서대로 측정합니다. `SIMULATOR_URL`로 이전 버전의 루트 주소를 지정할 수 있습니다. 구간마다 진입 60프레임과 보행 200프레임을 구분합니다. 하위 1% FPS는 가장 느린 1%의 평균 프레임 시간으로 계산합니다. RSS는 렌더러와 GPU 프로세스의 상주 메모리를 합산한 값으로 공유 메모리가 중복될 수 있습니다.

## 하얏트 리젠시 괌

[정문에서 해변까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-arrival&time=13:00&auto=1&speed=0) · [로비](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-lobby&time=13:00&speed=0) · [분수에서 본 객실동](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-fountain&time=13:00&speed=0) · [두짓타니 해변에서 걸어가기](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-coast&time=13:00&auto=1&speed=0)

위치 이동에서 **하얏트**를 선택하면 23개 시점으로 갈 수 있다. 정문과 로비, 라운지, 단차가 있는 정원, 분수 옆 보도, 리버풀 다리, 해변 계단이 이어진다. [물놀이 풀](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-slide&time=13:00&speed=0)에선 [영상 속 낮은 슬라이드](https://www.youtube.com/watch?v=1fd2MkDkezM&t=371s)와 돌 화단을 볼 수 있다. 작은 풀과 슬라이드의 정확한 위치는 추정했으며 탑승 기능은 없다. 델리와 연회장 앞 회랑은 로비 양쪽으로 나뉜다. 실내 탐색 범위는 로비가 있는 진입층의 공용부이며 카페 키친과 연회장까지 갈 수 있다. 상층 객실은 포함하지 않는다.

[로비에서 메인 풀까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-pool-walk&time=13:00&speed=0&auto=1) · [왼쪽 수건 카운터](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-towels&time=13:00&speed=0&auto=1) · [작은 풀](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-quiet&time=13:00&speed=0&auto=1) · [풀에서 로비로](https://ksh900222.github.io/Guam-Digital-Twin/?place=hyatt-return&time=13:00&speed=0&auto=1)

[라운지 앞 수조](https://youtu.be/1fd2MkDkezM?t=637)를 기준으로 [정원 계단과 분수 옆 보도](https://youtu.be/1fd2MkDkezM?t=166), [풀에서 돌아본 계단과 옆문](https://youtu.be/sElcFOyUqQ0?t=710)을 연결했다. 좌우 계단과 분수 광장, 풀 데크 사이의 높이 차와 수건 카운터 위치는 영상과 숙박 사진으로 추정했다.

[현장 영상의 로비와 상점가](https://www.youtube.com/watch?v=sElcFOyUqQ0&t=115s), [수영장과 정원](https://www.youtube.com/watch?v=sElcFOyUqQ0&t=535s), [호텔 연회장 도면](https://www.hyatt.com/content/dam/hotel/propertysites/assets/regency/guamh/documents/en_us/home/GUAMHFloorPlan.pdf), [시설 소개](https://www.hyatt.com/content/dam/hotel/propertysites/assets/regency/guamh/documents/en_us/archive/HyattRegencyGuamFactSheetEN05152018.pdf), [Esri 위성영상](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)을 대조했다. 연회장 도면은 건물 전체 평면을 보여 주지 않는다. 영상의 컷 사이 거리와 연결 방향, 외벽 길이, 계단 수, 수면 경계와 조명은 추정했다. 기존 두짓타니와 예배당 공간을 보존하려고 인접 객실동과 수로의 북쪽 끝을 조정했다.

로컬 서버에서 `node tools/check-hyatt.js`와 `WK=1 node tools/check-hyatt.js`로 Chrome과 WebKit의 출발 위치, 자동 산책 도착점, 수영장 진입 판정과 항공뷰를 검사한다.

## 호텔 실내 산책

위치 이동 메뉴에서 **호텔 실내**를 누르면 두 호텔의 실내 시점으로 바로 이동한다.

- [수영장 유리문에서 로비까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=spa-walk&auto=1&speed=0)는 연못과 스파, 두짓 고메 카페를 지나 에스컬레이터를 따라 로비층으로 올라간다. [로비 라운지](https://ksh900222.github.io/Guam-Digital-Twin/?place=lobby&speed=0)는 프런트를 바라볼 때 오른쪽에 있다. 입구에서 테라스까지 걸어갈 수 있다.
- [금빛 장식 계단](https://ksh900222.github.io/Guam-Digital-Twin/?place=gold-stairs&auto=1&speed=0)을 따라 올라가면 [아쿠아](https://www.dusit.com/dusitthani-guamresort/dining/aqua/)와 알프레도스 입구로 이어진다.
- [2층 연결로](https://ksh900222.github.io/Guam-Digital-Twin/?place=link&auto=1&speed=0)에서는 승하차장을 내려다볼 수 있다. [두짓비치 쪽 아케이드](https://ksh900222.github.io/Guam-Digital-Twin/?place=arcade&auto=1&speed=0)에서 로비와 테라스까지 걸을 수 있다.

[두 호텔을 둘러보는 영상](https://www.youtube.com/watch?v=JfYkAyXpAIc&t=354s)의 5분 54초부터 11분 50초까지를 중심으로, 연결 통로와 두짓비치 구간은 11분대와 14~17분대 장면도 참고했다. 층고, 이동 거리, 영상 사이에 가려진 통로와 상업 공간은 추정했다. 실제 길 찾기용 도면으로 사용할 수 없다. 에스컬레이터는 보행하는 경사 계단으로 구현했고 엘리베이터와 차량은 장식 모형이다.

[두짓타니 현관 영상 2분 12초~2분 22초](https://youtu.be/7BPgmxhkBU4?t=132)를 바탕으로 만든 [정문](http://localhost:5000/?place=arrival&time=13:00&speed=0)에서 자동 산책을 시작하면 로비층 프런트까지 이동한다. [에스컬레이터 하행](http://localhost:5000/?place=arrival-hall&time=13:00&speed=0)은 현관을 내려다보는 구도다. [프런트](http://localhost:5000/?place=reception&time=13:00&speed=0)에서는 원형 안내대와 뒤쪽 카운터를 함께 볼 수 있다. 영상의 컷 사이 거리와 층고, 동선은 추정치다.

[영상 10분 45초~52초](https://www.youtube.com/watch?v=JfYkAyXpAIc&t=645s)의 [라운지와 승강기 입구 비교](http://localhost:5000/pool-track/#aisleInset)에서 일곱 구도의 낮과 밤을 확인한다. [러그에서 출발](http://localhost:5000/?place=lounge-rug&time=13:00&speed=0&auto=1&fov=70)하면 기둥 옆 진열장과 두 화분 사이의 벤치를 지나 오른쪽 승강기 홀에 들어선다. [입구에서 돌아보기](http://localhost:5000/?place=lounge-back&time=13:00&speed=0&auto=1&fov=70)와 [L층 지도](http://localhost:5000/atlas/#L-L25)도 볼 수 있다. 눈높이 1.64m와 세로 화각 70°는 화면을 맞추기 위한 추정값이다. [기존 57° 구도](http://localhost:5000/?place=lounge-648&time=13:00&speed=0&fov=57)도 유지했다.

## 괌 밤하늘

[해변에서 시리우스 보기](https://ksh900222.github.io/Guam-Digital-Twin/?place=beach&time=03:40&look=stars&speed=0&fov=75)에서 괌 시각을 열고 시간 배속을 선택하면 별이 하늘을 가로지른다. 밤에는 **밝은 별 보기**로 고도와 달의 방향을 고려해 밝은 별 쪽으로 한 번 시선을 돌릴 수 있다. 건물이나 수목은 별을 가릴 수 있다.

[예일 밝은별 목록 제5판의 NASA HEASARC 자료](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html)에서 겉보기 V등급이 2.0 이하인 49개 항목의 적경, 적위, 밝기와 색지수를 사용했다. [북쪽왕관자리 T](https://heasarc.gsfc.nasa.gov/docs/tess/tess-special-bulletin-may-15th.html)의 폭발 시 등급은 제외했다. 가까운 쌍성은 한 점처럼 겹쳐 보일 수 있다. J2000 좌표에 세차를 적용하고 [지방항성시](https://aa.usno.navy.mil/faq/GAST)와 [지평좌표](https://aa.usno.navy.mil/faq/alt_az)를 이용해 태양과 같은 기준으로 모델의 방위에 맞췄다. 대기 굴절, 별의 고유운동과 변광은 생략했다.

## 조작법

- 하단 **속도** 또는 R 키로 1배 → 2배 → 4배 → 8배를 순환한다. 걷기, 수영, 자유 이동과 자동 산책에 적용하며 괌 시계는 따로 설정한다. Home 키로 시작 해변에 돌아간다.
- WASD로 이동하고 Shift를 누르는 동안 선택 속도의 3배로 가속한다(최대 8배). 방향키 또는 드래그로 시선을 돌리고 스크롤로 시야각을 조절한다. 터치 화면에서는 이동 패드와 드래그를 쓴다.
- 자동 산책 중 방향키로 주변을 볼 수 있다. 이동키나 Esc로 멈춘다. 해변에서는 바라보는 방향을 기준으로 해안선을 따라 걷는다.
- H는 화면 안내를 켜고 끈다.
- 오른쪽 위 항공뷰 버튼을 누르면 현재 해안 위치 주변을 내려다볼 수 있다. 돌아가기 또는 Esc로 원래 시선과 시야각을 복원한다. 이동하면 지상 산책으로 전환한다.
- **F** 또는 환경 설정의 **자유 이동**으로 난간, 가구, 단차를 넘어간다. 걸음이 막혔을 때 나타나는 버튼도 같은 기능이다. 다시 끄면 마지막으로 지나온 보행 또는 물속 이동 가능 지점에 선다. Home 키로 처음 위치로 돌아가면 일반 보행으로 바뀐다. 자유 이동 중에도 자동 산책에는 기존 경로 제한이 적용된다.
- 설정에서 수중 광선추적, 화질, 시야각과 걸음 흔들림을 조정한다. 파도 소리는 Web Audio 합성이며 기본값은 꺼짐이다.

## 내 컴퓨터에서 실행

Node.js 20 이상을 사용합니다.

```sh
git clone https://github.com/ksh900222/Guam-Digital-Twin.git
cd Guam-Digital-Twin
npm ci
npm start
```

[localhost:5000](http://localhost:5000/)을 엽니다. 개발용 서버는 로컬 네트워크의 5000번과 8080번 포트에서 public 폴더를 제공합니다. GitHub Pages는 main 브랜치의 public 폴더만 배포합니다.

별도 터미널에서 설치된 Google Chrome으로 `npm test`와 `npm run test:route`를 실행할 수 있습니다. WebKit은 `npx playwright-core install webkit` 후 `WK=1 npm run test:route`로 검사합니다. `node tools/check-cove.js`는 미끄럼틀 지지대와 수로 사이 간격을 검사합니다.

### 구역별 상세도

바닥, 난간, 벽, 이동 판정과 저해상도 식생은 처음부터 준비한다. 정원에 가까워지면 이동 방향과 산책의 다음 모퉁이를 참고해 식물 세 종류와 포장·벽 재질 세 종류를 순차적으로 불러온다. 받은 자산은 탭 안에서 재사용한다. 항공뷰에서는 낮은 상세도를 우선 사용한다. 많은 구역을 한 번씩 방문하면 초기 실행 때보다 메모리 사용량이 증가할 수 있다.

큰 인스턴스 묶음은 작은 구역별로 경계를 저장한다. 화면과 수면·실내 바닥 반사는 각 카메라에 보이는 구역만 원래 순서대로 그린다. 그림자 갱신과 조명 베이크에는 전체 목록을 유지한다. 시야 거리와 해상도는 기기의 기존 설정을 따른다. 해변은 카메라별로 보이는 모래 지형의 범위를 골라 하나의 메시로 그린다.

- `node tools/check-visibility.js`는 시점을 바꾸거나 식생 밀도가 변할 때 인스턴스 순서와 색상, 반사와 본 화면의 독립성, 원본 목록 복구를 검사한다.
- 식생 원본을 바꿨다면 저장소 루트에서 `npm run lod`로 `*-lod.bin` 파일을 생성한 뒤 `npm run bake`로 조명을 갱신한다.
- 기본 재질 이미지를 바꾸면 `node tools/mobile-textures.js`로 경량 버전을 다시 생성한다. `node tools/check-lite.js`는 Chrome과 WebKit에서 두 모드의 재질 요청과 경량 모드의 터치 산책, 방향 전환, 항공뷰, 위치 이동을 확인한다.
- `npm run pack:mobile`은 해안·정원 데이터 압축본과 모바일 선로딩 목록을 갱신한다. 정적 모듈 의존성이나 모바일 이미지 목록을 변경하면 다시 실행한다. `npm run bake` 후에는 자동으로 실행된다.
- `npm run test:stream`은 압축본의 원본 일치, 손상 시 복구, 실내 가구와 광장 포장의 복원 및 해제를 검증한다. 이어서 고해상도 파일의 응답을 잠시 보류한 채 출입구 통과, 위치 이동, 바닥 높이와 재방문 시 중복 요청을 확인한다.

## 투몬만 모델

현재 수면 구도는 [야자수와 미끄럼틀](https://ksh900222.github.io/Guam-Digital-Twin/?place=cove-palms&time=14:40&speed=0&fov=64)과 [카바나와 폭포](https://ksh900222.github.io/Guam-Digital-Twin/?place=cove-tree&time=14:40&speed=0&fov=64)에서 볼 수 있다. 사진에 가려진 뒤쪽은 계단에서 출구로 내려오는 수로가 야자수 주변을 한 번 도는 형태로 추정했다. 섬 가장자리에서 굴절된 광선은 얕은 단과 수중 경사면을 따라 바닥에 닿는다.

북쪽 곶과 건물 배치는 [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 해안선과 건물 윤곽, 해변·고층 전망·야간 사진을 대조했다. 닛코의 계단식 외벽, 채플, 츠바키 타워의 창 배열, 절벽과 먼바다 흰 파도를 장면에 맞게 모델링했다. 야간 창문 조명은 실제 투숙 상황과 무관하다.

## 구현 범위

해안선을 따라 약 347m를 걸을 수 있다. 두짓타니 수영장 출입구와 두짓비치 테라스에서 각각 실내로 들어갈 수 있다. [테라스에서 수영장으로](https://ksh900222.github.io/Guam-Digital-Twin/?place=beach-door&speed=0&auto=1)는 파란 안내판을 지나 폭포 쪽으로 간다. [수영장 앞길 영상](https://www.youtube.com/watch?v=6l19nRVtj78&t=175s)의 안내판과 굽은 포장길을 참고했다. 가려진 테라스 계단의 위치와 단수, 연결부는 보행을 위해 추정했다.

`public/layout.js`는 두짓비치 공식 항공 사진(1250×833 기준)과 두짓타니 야간 조감 사진(1920×2560 기준)에서 수영장 가장자리와 섬, 계단, 다리의 위치를 읽어 해안 장면에 맞춘다. 한 단위가 약 1m인 가상 공간이다. 원근 보정에 따른 오차가 있어 실측 치수나 정확한 고도는 제공하지 않는다. 수심과 파도, 식물과 가구의 개수, 조명 세기는 시각적 근사치다. 실시간 조석이나 날씨를 반영하지 않는다.

Three.js로 지형과 호텔을 그린다. GLSL에서 수면 법선을 따라 스넬의 법칙으로 굴절 광선을 생성하고 해저 높이장과의 교점을 반복 계산한다. 반사 광선은 바다에서 본 리조트의 직교 깊이 지도를 따라 추적한다. 지도에 없는 부분은 하늘로 처리하며 가려진 표면과 원거리 반사는 오차가 있다. 광선추적은 수면과 젖은 모래 중심이다. 수영장에서는 수면을 기준으로 장면을 반사해 물결에 맞게 변형한다. 수중에 모이는 빛, 젖은 돌 바닥과 난간의 반사, 야간 조명도 별도로 계산한다. 그림자 지도, 화면 공간 주변광 차폐, 수심별 흡수 및 표면 반짝임을 함께 사용한다. 장면 전체 경로 추적은 사용하지 않는다.

### 수영장 조명과 재질

- 고정 구조물과 식물은 25cm 격자로 변환한다. 격자 안에 50cm 간격으로 배치한 지점마다 48방향의 광선을 추적해 하늘 노출도, 한 번 반사된 간접광, 수영장 물빛, 야간 조명 기여도를 저장한다. 283개 조명 샘플에는 다리 아래의 연속 조명을 나눈 점도 포함된다. 개별 전구 개수나 현장 측정치는 아니다.
- 화면에 보이는 표면까지 시선 방향으로 10회 샘플링해 공기 중 산란을 근사한다. 태양과 달의 방향은 시간에 따라 바뀐다. 미리 저장한 간접광은 하늘 밝기와 시간대에 맞게 섞는다. 움직이는 식물이 반사하는 빛과 시간별 간접광을 매 프레임 다시 추적하지 않는다.
- WebGL 2에서 RGBA16F 색상 버퍼 렌더링을 지원하면 주 화면과 수면, 난간 반사에 선형 HDR 버퍼를 쓴다. 밝은 부분을 두 범위로 흐리게 합성하고 하이라이트를 압축해 일반 화면에 출력한다. 지원하지 않는 환경은 8비트 sRGB로 전환한다. 개발자 도구에서 캔버스의 `data-hdr`와 `data-samples`로 확인할 수 있다. 색상 및 깊이 버퍼가 공통으로 지원하는 최대 4배까지 적용하며, 0은 단일 샘플이다.
- 반사는 테라스, 수영장, 그릴, 출입구에서 얻은 고정 큐브맵을 유리와 금속 표면의 위치에 따라 혼합한다. 한 프레임에 한 면씩 계산하며 여섯 면을 다 채우고 나서 교체한다. 출입구는 천장과 벽까지의 거리를 고려해 방향을 보정한다. 창 너머의 실내는 근사했다.
- 물이 튀는 곳과 수영장 가장자리, 배수구 근처에서 낮은 포장의 색과 거칠기, 반사율이 변한다. 평면 반사는 수영장 수면과 공유하므로 높이 차가 큰 부분에서 감쇠시킨다. 해변의 모래와 물은 동일한 방향광 그림자 지도를 참조한다.
- 돌과 콘크리트에는 2K 색상과 노멀 맵을 쓴다. 목재, 야자수 줄기, 타일과 포장면에는 거칠기 맵을 적용한다. 식물을 위치별로 묶어 화면에 없는 구역을 건너뛰고, 멀리 있는 작은 잎은 개수를 줄인다. 천천히 걸을 때 수면 반사는 직전 카메라의 투영 행렬과 렌더링 결과를 짧게 재사용한다.
- `public/assets/garden-gi.bin`은 실행에 필요한 사전 계산 파일이다. 구조물이나 조명을 편집했다면 의존성 설치 후 서버가 5000번 포트에서 실행 중일 때 `npm run bake`로 다시 만든다. Google Chrome과 C++17 컴파일러가 필요하다. 보통 실행할 때는 이 작업이 필요 없다.

## 데이터 및 출처

- [NOAA NGS Guam Topobathy 2020, InPort 64812](https://www.fisheries.noaa.gov/inport/item/64812) 표고 자료를 가공해 지형과 수심을 표현합니다. 암초 분포와 파도가 부서지는 경계는 높이와 기복에서 추정했습니다. `tools/terrain.py`에 전처리 과정이 있습니다.
- [SunCalc 1.9.0](https://github.com/mourner/suncalc)으로 투몬만 인근 북위 13.515°, 동경 144.805°를 기준으로 천체 위치와 달의 밝은 면을 계산한다. 로컬 모듈은 내보내기 방식을 ES 모듈로 바꾸었다. [라이선스](public/suncalc.LICENSE.txt)를 포함한다. 해안 모델의 방위와 천체의 겉보기 크기, 빛의 세기는 시각적 근삿값이다. [NASA CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/)의 LROC 달 표면 색상 지도와 태양 방향으로 달을 그린다. 달 지도 제공 기관은 NASA/GSFC/Arizona State University입니다. 날짜와 시각은 실제 기상 자료와 연동하지 않는다.

## 사용 자산

차량은 Mint의 CC0 [세단](https://mint.gg/free-3d-models/realistic-modern-car), [SUV](https://mint.gg/free-3d-models/silver-luxury-suv), [미니밴](https://mint.gg/free-3d-models/blue-minivan) 모델을 단순화해 사용합니다. macOS에서 페이지 주소의 마지막 이름에 `.glb`를 붙여 각 원본을 저장하고 `node tools/pack-cars.js <원본 폴더>`를 실행하면 공용 메시와 기기별 도색 이미지를 다시 만들 수 있습니다.

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) 모듈과 examples/textures/waternormals.jpg. 라이선스는 public/three.LICENSE.txt에 수록했다.
- `public/details.js`에서 사진의 다리 매트, 미끄럼 주의 표지와 잎맥이 있는 입체 잎을 만들었다. 고정쇠, 모서리와 바구니는 `public/gardens.js`에서 형상으로 표현한다. 돌, 나무, 콘크리트, 테라코타와 야자수 줄기에 아래 재질과 짝을 이루는 OpenGL 노멀 맵을 사용한다.
- [Poly Haven](https://polyhaven.com/license) CC0 재질과 모델. 하늘은 현장 촬영본이 아닌 조명용 파노라마다. 칼라테아는 색상, 노멀, 거칠기와 알파 맵을 사용한다.
  - [Kloofendal](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), [Qwantani](https://polyhaven.com/a/qwantani_sunset_puresky)
  - [Coast Sand](https://polyhaven.com/a/coast_sand_01), [Damp Beach Sand](https://polyhaven.com/a/damp_beach_sand), [Palm Tree Bark](https://polyhaven.com/a/palm_tree_bark)
  - [Brown Planks](https://polyhaven.com/a/brown_planks_04), [Coral Stone Wall](https://polyhaven.com/a/coral_stone_wall), [Gravel Concrete](https://polyhaven.com/a/gravel_concrete_02), [Stone Pathway](https://polyhaven.com/a/stone_pathway_02), [Terracotta Floor Tiles](https://polyhaven.com/a/terracotta_floor_tiles), [Thatch Roof](https://polyhaven.com/a/thatch_roof_angled), [Wood Table](https://polyhaven.com/a/wood_table)
  - [Fern](https://polyhaven.com/a/fern_02), [Shrub](https://polyhaven.com/a/shrub_04), [Calathea orbifolia](https://polyhaven.com/a/calathea_orbifolia_01)

## 로비 에스컬레이터 위치 검토

[상행 자동 산책](http://localhost:5000/?place=escalator&time=13:00&speed=0&auto=1)과 [창가에서 내려다보기](http://localhost:5000/?place=bench-down&time=13:00&speed=0)로 확인할 수 있다. [G층 G7](http://localhost:5000/atlas/#G-G7)과 [로비 L9](http://localhost:5000/atlas/#L-L9)는 같은 에스컬레이터 양 끝이다. 두 도면은 같은 투영으로 그린다. 현장 영상 [06:51](https://youtu.be/JfYkAyXpAIc?t=411)과 [10:38](https://youtu.be/JfYkAyXpAIc?t=638)에서 벤치 난간과 소파를, [02:16](https://youtu.be/7BPgmxhkBU4?t=136)에서 현관 쪽 시야를 참조했다. [호텔 안내](https://www.dusit.com/dusitthani-guamresort/specialoffers/yoga/)의 G층과 로비층을 [상가 층별도](https://www.dusitplace.com/floor-map)의 1F와 2F 표기와 구분한다. 호텔 에스컬레이터의 위치와 치수는 영상 기반 추정이다.

[창가 사진 구도](http://localhost:5000/?place=lobby-corner&time=13:00&speed=0)와 [하차점 정면](http://localhost:5000/?place=escalator-top&time=13:00&speed=0)을 [로컬 비교 페이지](http://localhost:5000/lobby-corner/)에서 대조할 수 있다. 모델에서 바다 쪽 창과 에스컬레이터 중심선의 간격은 약 10.7m로 추정했다. [지도 L11](http://localhost:5000/atlas/#L-L11)에서 유리 난간이 벤치 끝에서 꺾여 녹색 소파 뒤로 이어진다. 상행 방향 정면은 긴 프런트, 오른쪽은 원형 안내대다. `npm run test:route`는 양방향 층 전환과 함께 계단 위의 실제 메시 가림과 하차점에서 프런트까지의 시야를 검사한다.

## 호텔 전경

위치 이동 메뉴에서 두짓비치 전경과 두짓타니 전경을 선택할 수 있다. [두짓비치 외관 사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-exterior-wide-1.jpg)의 바다 쪽 모서리, 비스듬한 창, 최상층 라운지와 [두짓타니 측면](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-experience-beach-water-coast-building-scaled.jpg)의 발코니와 벽면 줄눈을 별도 형상으로 구현했다. public/architecture.js가 두 리조트를, public/resorts.js가 주변 건물과 해변 시설을 생성한다. 창의 실내는 시선에 따라 유리 뒤쪽의 가상 공간을 계산해 표현한다. 실제 객실 배치, 가구, 조명은 추정이다.

### 로비 프런트와 창가

[현장 영상 10분 30초](https://youtu.be/JfYkAyXpAIc?t=630)에서 수하물 카트 옆 벽 끝과 계단참 너머의 창을 기준으로 프런트 위치와 대기 줄을 잡았다. [계단에서 내려다본 모습](http://localhost:5000/pool-track/#frontStep)과 [장식 벽 정면](http://localhost:5000/pool-track/#frontWall)에서 낮과 밤의 전후 화면을 비교할 수 있다. 벽 장식은 세 무리로 나눴고 응대대의 곡률과 뒤쪽 수납 깊이, 창가 좌석 간격은 영상에서 추정했다.

[로비 지도](http://localhost:5000/atlas/#L-L19)에서 L19는 필기대 앞, L20은 카운터 끝, L21은 창가 통로다. [창가로 걷기](http://localhost:5000/?place=checkin-lobby&auto=1&time=13:00&speed=0)는 응대대와 안내 화면 사이에서 출발한다.

[계단참 L22](http://localhost:5000/pool-track/#frontAxis)에서 [창 쪽으로 돌면](http://localhost:5000/pool-track/#frontTurn) 두 줄막이 봉이 거의 포개져 보인다. 영상 10분 32~34초와 7분 38초의 반대쪽 시야를 비교해 창 끝 벽을 프런트 장식 벽까지 물렸다. [끝 좌석 L23](http://localhost:5000/pool-track/#frontNook)에서는 문 옆 소파와 그림을 볼 수 있다. [창가 끝으로 걷기](http://localhost:5000/?place=lobby-nook&time=13:00&speed=0&auto=1)는 새로 열린 구간을 지난다. 창 끝까지의 깊이와 기둥 간격은 추정값이며 문 뒤는 구현하지 않았다.

### 두짓비치 뱀부 바

[창가에서 본 라운지](https://ksh900222.github.io/Guam-Digital-Twin/?place=fan-doorway&time=13:00&speed=0)와 [카운터 정면](https://ksh900222.github.io/Guam-Digital-Twin/?place=fan-bar&time=13:00&speed=0)을 [B4a 지도](https://ksh900222.github.io/Guam-Digital-Twin/atlas/#B-B4a)에서 찾을 수 있다. [테라스에서 홀을 본 영상](https://youtu.be/JfYkAyXpAIc?t=887)과 [호텔 사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-dining-bambu-bar-scaled.jpg), [창가를 향한 사진](https://karinnorin.jp/kaigai/guam/dusit-beach-resort/room/)을 참고했다. 카운터와 무대 사이의 좌석은 같은 높이에 있고 두 단을 오르면 범선이 있는 원목 바닥이 나온다. 가구 간격과 카운터 길이는 추정했다.

[범선 앞을 지나는 길](https://ksh900222.github.io/Guam-Digital-Twin/?place=fan-boat&time=13:00&speed=0&auto=1)과 [범선 뒤로 돌아 테라스로 가는 길](https://ksh900222.github.io/Guam-Digital-Twin/?place=fan-profile&time=13:00&speed=0&auto=1)을 걸을 수 있다. [13분 24초](https://youtu.be/JfYkAyXpAIc?t=804)에 보이는 돛 너머 창과 [14분 48초](https://youtu.be/JfYkAyXpAIc?t=888)의 두 단 끝에 놓인 단말기를 기준으로 받침 방향을 맞췄다. 받침 크기와 뒤쪽 통로 폭은 영상과 사용자 설명에 맞춘 추정치다.

### 두짓타니 프런트 오른편의 로비라운지

[입구에서 걷기](https://ksh900222.github.io/Guam-Digital-Twin/?place=lobby-lounge&auto=1&time=13:00&speed=0) · [입구 전후 비교](http://localhost:5000/aqua-entry/#fit-approach-turn)

[영상 40초](https://youtu.be/5jEfop3gKG4?t=40)의 목재 테두리와 [방문 사진](https://enterthegrammy.blog.fc2.com/blog-entry-1554.html)의 화분과 메뉴판을 반원 소파 옆에 배치했다. 창가 안내대를 지나면 통로가 잠깐 좁아지고 첫 파란 좌석 옆에서 다시 열린다. 유리의 끝 위치와 양쪽 화분 간격은 추정했다.

[현장 영상 2분 24~27초](https://youtu.be/7BPgmxhkBU4?t=144)에서는 중앙 러그 앞이 비어 있다. [공식 사진](https://www.dusit.com/dusitthani-guamresort/gallery/)에는 같은 자리에 흰 의자가 놓여 있다. 검은 상판과 낮은 연주석 옆에 짙은 의자와 둥근 협탁을 두고, [러그 앞에서 바까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=ocean-table&time=13:00&speed=0) 걸을 수 있게 했다. 연주 장비와 곡면 뒤 좌석, 입구 쪽 소파 구성은 영상에 보이는 부분과 [다른 각도의 사진](https://ameblo.jp/bambinos/entry-12425037930.html)을 바탕으로 추정했다.

[두짓타니 라운지 바](https://ksh900222.github.io/Guam-Digital-Twin/?place=ocean-bar&time=13:00&speed=0)는 테라스 쪽 통로와 원형 러그를 기준으로 배치했다. 목재 수납장과 카운터 사이에 직원 공간이 있고 로비 쪽으로 낮은 테이블이 이어진다. 벽의 꺾이는 위치와 통로 폭은 사진에 맞춘 추정치다.

[에스컬레이터에서 내린 자리](http://localhost:5000/?place=lobby-right&auto=1&time=13:00&speed=0)에서 프런트를 향하다 오른쪽으로 돌면 [L30 입구](http://localhost:5000/atlas/#L-L30)가 나온다. [호텔 사진](https://www.dusit.com/dusitthani-guamresort/dining/lobby-lounge/)과 [방문 사진](https://love-super-travel.net/guam-etc/guam/40674/)을 참고해 바다를 보는 방향의 왼쪽에 긴 바를 두고 오른편에 파란 좌석을 두었다. [밤의 중앙 테이블](http://localhost:5000/?place=ocean-table&time=20:00&speed=0)과 [테라스에서 돌아오는 길](http://localhost:5000/?place=ocean-terrace&auto=1&time=13:00&speed=0)에서도 확인할 수 있다.

[안내대에서 옆창까지](http://localhost:5000/?place=lounge-host&auto=1&time=13:00&speed=0)와 [창가에서 돌아오기](http://localhost:5000/?place=lounge-return&auto=1&time=13:00&speed=0)는 같은 길을 반대 방향으로 걷는다. [안내대와 기둥이 함께 나오는 장면](https://youtu.be/5jEfop3gKG4?t=157)을 [바다 정면](https://youtu.be/7BPgmxhkBU4?t=145)과 대조했다. 기둥에서 꺾이는 옆창은 수영장 수목과 호텔 방향을 향한다. 모서리에서 물러난 깊이와 창 칸 수는 위층 아쿠아 바닥선을 기준으로 추정했다.

[파란 좌석에서 테라스 보기](http://localhost:5000/?place=lounge-window&time=13:00&speed=0)는 [영상 2분 24~27초](https://youtu.be/7BPgmxhkBU4?t=144)의 양개문과 양옆 유리 조형물을 기준으로 잡았다. 16대 9 화면에서 눈높이 1.49m와 세로 화각 34.4°를 가정했다. 창가의 긴 러그에 네 자리 테이블 두 개가 이어진다. 문이 열리는 모습은 확인되지 않아 [산책](http://localhost:5000/?place=lounge-window&auto=1&time=13:00&speed=0)에서는 가까이 가면 열린다. [창가 전후 비교](http://localhost:5000/aqua-entry/#fit-sea-center)에서 그 자리의 좌우 구도와 [프런트에서 바라본 모습](http://localhost:5000/aqua-entry/#fit-sea-desk)을 함께 볼 수 있다.

[로비와 식당층 평면 비교](http://localhost:5000/aqua-entry/#fit-plans)에는 두 층을 같은 축척으로 표시했다. 아쿠아는 여섯 모서리의 ㄴ자 구조다. 바다 쪽으로 식사 공간을 연장한 모델의 바닥 면적은 약 522.5㎡다. 계단과 안내대, 입구 앞 외창은 유지했다. 라운지 출입구 위치와 두 홀의 크기는 스케치와 사진을 해석한 추정치다. [낮과 밤 비교](http://localhost:5000/aqua-entry/#fit-guide)와 [산책 영상](http://localhost:5000/aqua-entry/#fit-film)은 로컬 검토용이다.

### 로비 계단에서 아쿠아까지

[로비 왼쪽 계단](http://localhost:5000/pool-track/#goldFoot)은 [08:18 상행](https://youtu.be/JfYkAyXpAIc?t=498)과 [10:26 하행](https://youtu.be/JfYkAyXpAIc?t=626)을 맞춰 배치했다. [L18](http://localhost:5000/atlas/#L-L18)에서 금속 장식 옆을 보고 [D6](http://localhost:5000/atlas/#D-D6)에서 로비로 내려온다. 첫 단 깊이와 단수, 계단참 높이는 영상에서 추정했다.

[로비에서 출발](http://localhost:5000/?place=gold-stairs&time=13:00&speed=0&auto=1)하면 계단참을 돌아 식당층에 도착한다. 계단 끝에서 왼쪽으로 꺾으면 [아쿠아 입구](http://localhost:5000/?place=aqua&time=13:00&speed=0)다. [중앙 바](http://localhost:5000/?place=aqua-buffet&time=13:00&speed=0&auto=1)에서 출발하면 맞은편 통로를 걷는다. [창가에서 돌아오는 길](http://localhost:5000/?place=aqua-sea&time=13:00&speed=0&auto=1)은 로비까지 이어진다.

[식당층 평면도](http://localhost:5000/atlas/#D-D2)는 아래층과 방향과 계단 위치를 공유한다. 바다로 나온 식사 홀까지 보이도록 3층의 표시 범위를 넓혔다. 계단과 입구는 현장 사진을, 배식대와 바는 [아쿠아 공식 사진](https://www.dusit.com/dusitthani-guamresort/dining/aqua/)과 [조식 방문 사진](https://enterthegrammy.blog.fc2.com/blog-entry-1988.html)을 참고했다. 좌석 수, 두 식당의 경계, 창 구획과 복도 길이는 추정이다. [비교 화면과 보행 영상](http://localhost:5000/lobby-stairs/)은 로컬 검토 자료가 있는 환경에서 제공한다.

[계단 끝에서 본 아쿠아](http://localhost:5000/?place=aqua-hall&time=13:00&speed=0)와 [입구 평면 비교](http://localhost:5000/aqua-entry/#plans)는 [현장 영상 8분 32초](https://youtu.be/JfYkAyXpAIc?t=512)의 세로창 두 개, 유리 난간 끝과 메뉴판 위치를 기준으로 맞췄다. [창가 홀 산책](http://localhost:5000/?place=aqua-wing&auto=1&time=13:00&speed=0)은 오른쪽 아래 문에서 들어와 왼쪽으로 돌고 긴 홀을 따라 창가로 향한다. 사용자가 그린 ㄴ자 도면을 계단과 외창 사이에 맞췄다. 안내대와 창가 좌석 사이는 열려 있고 창은 외벽 한 줄에만 있다. 좌석 배치와 돌출부 길이는 추정이다. `public/hotel-route.js`의 `diningPlan`이 출입구와 직각 벽, 식당 지도와 보행 판정의 공통 기준이다. `test:route`는 양방향 보행과 실제 문설주, 칸막이 및 통로의 메시를 검사한다.

[두짓 플레이스 층별도](https://www.dusitplace.com/floor-map)는 상가와 호텔의 관계를 확인하는 자료다. 아쿠아 내부 평면은 확인되지 않는다. [8분 45초](https://youtu.be/JfYkAyXpAIc?t=525) 문턱에서 보이는 왼쪽 바, 진열장, 세 스툴과 안내대, [9분 35초](https://youtu.be/JfYkAyXpAIc?t=575)의 두 입구를 기준으로 삼았다. [세 면이 유리인 홀의 방문 사진](https://now-guam.com/blog/dusit-thani-guam-resort-aqua-2/)과 항공사진의 돌출부를 연결한 것은 재구성 가설이다. 식사 홀 깊이와 테이블 간격은 실측하지 않았다.

[수정 전후](http://localhost:5000/pool-track/#host)와 [안내대 정면](http://localhost:5000/?place=aqua-host&time=13:00&speed=0&fov=33)에서 외창 한 줄을 확인할 수 있다. [창가로 걷기](http://localhost:5000/?place=aqua-host&time=13:00&speed=0&auto=1)와 [식당층 D10](http://localhost:5000/atlas/#D-D10)은 같은 통로를 사용한다.

### 연결로에서 남관 아쿠아리움까지

[영상 11분 1초~12초](https://youtu.be/JfYkAyXpAIc?t=661)에는 실내 매트에서 오른쪽 유리문을 밀고 나간 뒤 왼쪽 난간 너머의 차로를 내려다보는 장면이 나온다. [유리문 전후 비교](http://localhost:5000/pool-track/#bridgeMat)에서 ‘유리문과 차로 확대 평면도’를 열면 문이 열리는 쪽과 아래층 차량 위치를 확인할 수 있다. [차로 쪽 시선](http://localhost:5000/pool-track/#bridgeVan)에서 다시 오른쪽으로 돌면 두 화분 사이로 통로가 좁아진다. [C1과 C2](http://localhost:5000/atlas/#C-C1)는 이 구간의 정지 시점이다. [창살 통로로 걷기](http://localhost:5000/?place=cross-approach&auto=1&time=13:00&speed=0&fov=76)와 [호텔로 돌아오기](http://localhost:5000/?place=cross-return&auto=1&time=13:00&speed=0&fov=76)에서 통과 폭을 확인할 수 있다. 승강기 홀에서 문까지의 길이와 차로의 깊이는 영상만으로 확인하기 어려워 추정했다.

[영상 11분 13초~27초](https://youtu.be/JfYkAyXpAIc?t=673)에는 창살 사이로 보이는 차도와 나무, 통로 끝의 노란 표지가 나온다. [차도를 내려다보는 구도](http://localhost:5000/pool-track/#slatDrive)와 [모퉁이 뒤 정원](http://localhost:5000/pool-track/#slatTrees)에서 낮과 밤의 수정 전후를 비교할 수 있다. 확대 평면도의 C3·[C3a](http://localhost:5000/atlas/#C-C3a)·C3b를 누르면 전체 연결로에서의 위치를 보여 준다. [표지까지 걷기](http://localhost:5000/?place=slats-sill&auto=1&time=13:00&speed=0&fov=74)와 [호텔 쪽으로 복귀](http://localhost:5000/?place=slats-reverse&auto=1&time=13:00&speed=0&fov=74)는 같은 통로를 반대 방향으로 지난다. 11분 22초와 28초에 화면이 바뀌어 모퉁이 각도와 다음 계단까지의 거리는 추정했다.

[영상 11분 28초~36초](https://youtu.be/JfYkAyXpAIc?t=688)에서 촬영자는 [유리 난간](http://localhost:5000/pool-track/#wellGlass)을 왼쪽에 두고 오른쪽 통로로 걷는다. [사선 벽](http://localhost:5000/pool-track/#wellAngle)의 두 시계 액자를 지나 왼쪽으로 돌아간다. [평면도 C4a](http://localhost:5000/atlas/#C-C4a)에서 갈림을 확인하고 [통로 걷기](http://localhost:5000/?place=well-mat&auto=1&time=13:00&speed=0&fov=74)와 [계단 왕복](http://localhost:5000/?place=link-stairs&auto=1&time=13:00&speed=0&fov=68)을 따로 실행할 수 있다. 벽의 각도와 매트까지의 거리는 추정했다. 영상에 나오지 않는 하층은 계단참까지만 걸을 수 있다.

[11분 37초~50초](https://youtu.be/JfYkAyXpAIc?t=697)에는 [액자와 화분](http://localhost:5000/pool-track/#bayPalms)을 오른쪽에 두고 걷다가 창살 끝에서 [남관 유리문](http://localhost:5000/pool-track/#bayPush)으로 돌아선다. 문을 지나면 오른쪽 벽에 [두짓타니 동판](http://localhost:5000/pool-track/#bayPlaque)이 있고, 천장 표지 아래에서 홀이 넓어진다. [지도 C5a](http://localhost:5000/atlas/#C-C5a)와 [남관으로 걷기](http://localhost:5000/?place=bay-turn&auto=1&time=13:00&speed=0&fov=74), [호텔 쪽으로 복귀](http://localhost:5000/?place=bay-back&auto=1&time=13:00&speed=0&fov=74)에서 확인할 수 있다. 영상이 전환되는 구간의 길이, 문짝 개폐 방식과 창살 밖 옥상 정원은 추정했다.

[11분 49.7초~12분 00.8초](https://youtu.be/JfYkAyXpAIc?t=709)에는 남관 전실에서 [왼쪽 창가 좌석](http://localhost:5000/pool-track/#hallSeats)을 지나 [흰 기둥 옆 갈림길](http://localhost:5000/pool-track/#hallSplit)에서 오른쪽으로 돈다. ATM과 가로살 창, 층별 안내판을 지나 [상가 문턱](http://localhost:5000/pool-track/#hallThreshold)에서 바닥이 갈색으로 바뀐다. [지도 C6a](http://localhost:5000/atlas/#C-C6a)에서 [상가로 걷기](http://localhost:5000/?place=hall-low&auto=1&time=13:00&speed=0&fov=74)와 [전실로 돌아오기](http://localhost:5000/?place=hall-back&auto=1&time=13:00&speed=0&fov=74)를 대조할 수 있다. 11분 52초대에 화면이 전환돼 두 지점 사이 거리와 안쪽 통로 깊이는 추정했다.

[12분 00.8초~12분 19.5초](https://youtu.be/JfYkAyXpAIc?t=720) 구간에서는 [곡면 유리](http://localhost:5000/pool-track/#reefGlass) 뒤의 검은 안내판과 산호를 따라가면 파란 원기둥 옆으로 [열린 매장](http://localhost:5000/pool-track/#reefEntry)이 보인다. [창가 계단](http://localhost:5000/pool-track/#reefArch) 쪽으로 돌면 청록색 띠 아래의 둥근 세 단과 [범고래 아래 물결 난간](http://localhost:5000/pool-track/#reefOrca)이 이어진다. [지도 C7](http://localhost:5000/atlas/#C-C7)과 [범고래까지 걷기](http://localhost:5000/?place=reef-approach&auto=1&time=13:00&speed=0&fov=74), [전실로 복귀](http://localhost:5000/?place=reef-return&auto=1&time=13:00&speed=0&fov=74)에서 양쪽을 대조할 수 있다. 유리 반경과 계단 상단 방향은 추정했다. 이 계단과 난간 안쪽 아래 통로의 목적지는 확인되지 않아 층간 경로로 연결하지 않았다.

[영상 12분 20초~12분 44초](https://youtu.be/JfYkAyXpAIc?t=740)의 남관 아트리움은 [안내소 입구](http://localhost:5000/pool-track/#voidAgency)에서 [G층 안내대](http://localhost:5000/pool-track/#voidDesk)를 내려다보는 [2층 산책](http://localhost:5000/?place=void-turn&auto=1&time=13:00&speed=0&fov=74)으로 확인한다. [확대 평면도](http://localhost:5000/atlas/#C-C8c)에서 두 에스컬레이터의 엇갈린 승강구를 찾을 수 있다. 영상에서 촬영자는 2층에 머문다. [G층 경유 왕복](http://localhost:5000/?place=south-esc&auto=1&time=13:00&speed=0)은 공식 아래층 안내도의 계단 기호와 영상의 돌출 바닥을 토대로 구성했다. 가려진 경사와 아래층 동선은 추정이다.

[영상 13분 02초~13분 21초](https://youtu.be/JfYkAyXpAIc?t=782)의 [두짓비치 진입부](http://localhost:5000/atlas/#M-M5)는 [벤치 옆 창](http://localhost:5000/pool-track/#courtWindow)부터 [카페 원기둥](http://localhost:5000/pool-track/#courtPillar)까지 15개 구도의 낮과 밤을 비교할 수 있다. [창가에서 홀로](http://localhost:5000/?place=court-window&auto=1&time=13:00&speed=0) 갈 때는 통로 쪽 냉장 진열장이 먼저 보이고, [홀에서 돌아올 때](http://localhost:5000/?place=court-pillar&auto=1&time=13:00&speed=0)는 기둥 오른쪽에 빵 진열장이 보인다. 창 너머의 깊이와 진열장 치수는 추정했다.

[영상 12분 46초~12분 58초](https://youtu.be/JfYkAyXpAIc?t=766)에서 촬영자는 개구부를 바라본 채 범고래 쪽으로 물러난다. [남관 C8e·C8f](http://localhost:5000/atlas/#C-C8e)에서 [복귀 구도 9개](http://localhost:5000/pool-track/#trenchScreen)를 비교할 수 있다. [난간에서 범고래로](http://localhost:5000/?place=trench-rail&auto=1&time=13:00&speed=0) 걸으면 독립 기둥 뒤로 전시 화면, 벤치와 벽화, 비상문, 매장 진열장이 차례로 보인다. [돌아오는 길](http://localhost:5000/?place=trench-orca&auto=1&time=13:00&speed=0)도 같은 층이다. 짧은 계단 아래의 목적지는 확인되지 않아 진입을 막아 두었다. 영상이 전환되는 12분 59초 이후 도로와의 거리는 추정하지 않았다.

[영상 11분 46초~13분 1초](https://youtu.be/JfYkAyXpAIc?t=706)와 [두짓 플레이스 층별 안내도](https://www.dusitplace.com/kr/floor-map)를 바탕으로 [남관 진입 홀](http://localhost:5000/?place=place-entry&time=13:00&speed=0)과 [아쿠아리움 개구부](http://localhost:5000/?place=aquarium&time=13:00&speed=0)를 재구성했다. [지도 C6~C8](http://localhost:5000/atlas/#C-C6)에서 오른쪽 갈래가 아쿠아리움이다. [아래층 안내대를 지나 돌아오는 산책](http://localhost:5000/?place=south-pier&time=13:00&speed=0&auto=1)과 [두짓비치로 돌아가는 산책](http://localhost:5000/?place=aquarium-desk&time=13:00&speed=0&auto=1)을 구분했다. 영상에서는 위층에서 안내대를 내려다본다. 아래층 보행선, 두 화면 전환 사이의 거리와 호텔로 향하는 갈림길의 각도는 추정했다. `public/south.js`에서 두 층을 만들고 `public/hotel-route.js`의 `mall`이 개구부와 에스컬레이터 좌표를 관리한다.

### 두짓타니 수영장과 로비

[두 다리에서 프런트까지](http://localhost:5000/?place=pool-lobby&auto=1&time=13:00&speed=0)와 [프런트에서 수영장으로](http://localhost:5000/?place=lobby-pool&auto=1&time=13:00&speed=0)는 섬을 지나 정원길과 연못, 스파 앞, 두짓 고메 옆을 잇는다. 왕복은 각각 다른 에스컬레이터를 이용한다. [수련 연못](http://localhost:5000/?place=pond-court&time=13:00&speed=0), [부티크 옆문](http://localhost:5000/?place=spa-side&time=13:00&speed=0)과 [아쿠아 안내대에서 창가까지](http://localhost:5000/?place=aqua-host&auto=1&time=13:00&speed=0)에서도 출발할 수 있다.

[현장 영상](https://youtu.be/JfYkAyXpAIc?t=295)의 04:55~05:20과 07:48에서 같은 화단과 두 다리를 찾고, 05:57~06:40에서 연못과 유리문, 독서실과 스파, 부티크 옆문을 확인했다. 06:41에 화면이 위층으로 바뀐다. 부티크에서 고메까지는 상부 난간에서 내려다본 승차장과 [현관 쪽 역방향 영상](https://youtu.be/7BPgmxhkBU4?t=132)에 맞춘 추정 구간이다. [G층 지도](http://localhost:5000/atlas/#G-G4)에서 점선으로 표시했다. [식당층 지도](http://localhost:5000/atlas/#D-D10)의 창가 구역은 사용자 확인에 맞춰 내부 유리와 가상의 벽을 제거했다.

[동선과 전후 화면](http://localhost:5000/pool-track/)은 지역 네트워크의 검토용 서버에서 제공한다. 참고 자료와 생성 스크립트는 서버에 노출하지 않는다.

#### 스파 부티크 구역

[08:05 라운지에서 계단으로](http://localhost:5000/pool-track/#goldHall)는 [현장 영상](https://youtu.be/JfYkAyXpAIc?t=485)의 두 벽등과 둥근 벤치를 따라간다. [08:07 벤치 방향](http://localhost:5000/?place=rail-bench&auto=1&time=13:00&speed=0&fov=80)과 [10:40 역방향](http://localhost:5000/?place=rail-apron&auto=1&time=13:00&speed=0&fov=76)은 [평면도 L15~L17](http://localhost:5000/atlas/#L-L15)에서 같은 기둥을 양쪽에서 확인하는 경로다. 통로 폭과 카메라 위치는 추정했다.

[영상 구역 224곳](http://localhost:5000/pool-track/#chapters)에서 재생 시각과 평면도 지점을 선택한다. [06:39 진열벽](http://localhost:5000/pool-track/#shelf)과 [06:40 간판 방향](http://localhost:5000/pool-track/#sign)은 부티크 초기 비교다. 현재 진열 구조는 아래 부티크 지도를 참고한다. 진열벽을 비스듬히 배치한 각도와 소파 뒤 격자를 실내 유리로 처리한 것은 가설이다. 76번과 129번에서 자동 산책을 선택하면 매장에서 나와 로비 창가까지 이동한다.

#### 로비 유리 난간과 맞은편 좌석

[영상 06:51](https://youtu.be/JfYkAyXpAIc?t=411)과 [07:36](https://youtu.be/JfYkAyXpAIc?t=456)의 공통 기준은 고메의 원형등과 위층 난간이다. [창가 산책](http://localhost:5000/?place=rail-rise&time=13:00&speed=0&auto=1&fov=66)으로 긴 벤치와 난간의 모서리를 지나간다. [난간 건너편에서 본 소파](http://localhost:5000/pool-track/#railRise)와 [승강기 쪽에서 본 소파](http://localhost:5000/pool-track/#railArt)는 같은 두 좌석 묶음이다.

[08:01~04](https://youtu.be/JfYkAyXpAIc?t=481)에서 보이는 분홍빛 장식 벽과 높은 살대 의자를 [10:54](https://youtu.be/JfYkAyXpAIc?t=654)와 [11:00](https://youtu.be/JfYkAyXpAIc?t=660)에서도 볼 수 있다. 이 관계를 기준으로 갈색 소파는 난간을 등지고, 두 쌍의 곡면 의자는 소파 쪽을 향한다. [러그 끝 L13](http://localhost:5000/atlas/#L-L13)과 [소파 정면 L14](http://localhost:5000/atlas/#L-L14)를 대조할 수 있다. [승강기로 돌아가는 길](http://localhost:5000/?place=rail-along&time=13:00&speed=0&auto=1&fov=71)의 길이와 좌석 간격은 추정치다.

[10:52~11:00](https://youtu.be/JfYkAyXpAIc?t=652)에는 낮은 입구를 지나 [조각과 탁상등](http://localhost:5000/pool-track/#recessFolds), [승강기 두 문과 왼쪽 대기석](http://localhost:5000/pool-track/#recessBank), [옆 복도](http://localhost:5000/pool-track/#recessWing)가 차례로 보인다. 비교 화면의 ‘라운지와 승강기 확대 평면도’에서 구도를 선택하면 시야와 두 산책 경로가 표시된다. [L28](http://localhost:5000/atlas/#L-L28)에서 전체 층과의 관계를, [의자 옆에서 출발하는 자동 산책](http://localhost:5000/?place=lift-chair&auto=1&time=13:00&speed=0&fov=80)에서 기둥과 모니터 벽 사이의 폭을 확인할 수 있다. 벽의 깊이와 문 간격은 영상에 맞춘 추정치다. 11:00 무렵 화면이 전환되어 다음 출입구까지의 이동 거리는 확인되지 않는다.


### 중앙관 앞 광장과 상층 보도

[원형 현관 앞에서 ABC 옆 큰 계단 오르기](http://localhost:5000/?place=blvd-plaza&time=13:00&speed=0&auto=1&fov=77)와 [도로 옆 빨간 계단 내려가기](http://localhost:5000/?place=blvd-curb&time=13:00&speed=0&auto=1&fov=76)는 같은 벽돌 보도에서 만난다. [지도 N7c](http://localhost:5000/atlas/#N-N7c)와 [19개 전후 구도](http://localhost:5000/pool-track/#avenueArc)에서 위치를 확인할 수 있다.

[영상 20분 52초 이후](https://youtu.be/JfYkAyXpAIc?t=1252)의 편집 순서와 [공식 층별도](https://www.dusitplace.com/floor-map)를 대조해 상층과 하층을 구분했다. [21분 53초](https://youtu.be/JfYkAyXpAIc?t=1313)에서 하드록 아래 보이는 ABC는 중앙관 1층에 있다. 두 계단의 단수와 경사, 매장 깊이는 추정했다. 북관 보도까지의 연결은 아직 모델에 포함하지 않았다.

### 수족관에서 남관 테라스까지

[21분 54초](https://youtu.be/JfYkAyXpAIc?t=1314)에 장면이 바뀐다. 외벽의 세로 간판은 [공식 지도](https://www.dusitplace.com/floor-map)의 남관 2층 California Pizza Kitchen과 대응한다. 작업차를 기준으로 [21분 19초](https://youtu.be/JfYkAyXpAIc?t=1279)의 모서리와 연결했다. 작업차는 촬영 당시의 임시 시설이며, 모서리의 곡률과 상가 깊이는 추정값이다.

[남관 지도](http://localhost:5000/atlas/#S-S5)와 [전후 비교 17곳](http://localhost:5000/pool-track/#verandaBlue)에서 시선과 진행 방향을 확인할 수 있다. [수족관에서 나가기](http://localhost:5000/?place=sw-door&time=13:00&speed=0&auto=1&fov=78)와 [붉은 차양에서 돌아오기](http://localhost:5000/?place=sw-red&time=13:00&speed=0&auto=1&fov=79)는 같은 보도를 왕복한다.

### 두짓비치 해변 계단과 첫 수영장

[영상 01:59~02:14](https://youtu.be/JfYkAyXpAIc?t=119)와 [호텔 항공사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-pool-scaled.jpg)을 대조했다. 모래사장에서 올라와 해변과 평행한 길을 건너면 수평 손잡이가 있는 중간참과 위쪽 세 단이 이어진다. 화단 사이 길 끝에서 왼쪽으로 꺾어 내려가면 오른편에 첫 폭포, 물 건너에 팔각 바가 보인다. 편집으로 빠진 해변 쪽 단수와 위쪽 경사는 기존 지면 높이에 맞춰 추정했다.

[상세 지도 P](http://localhost:5000/atlas/#P-P2)에서 [갈림길](http://localhost:5000/pool-track/#tideFork), [중간참](http://localhost:5000/pool-track/#tideRest), [수영장 쪽 계단](http://localhost:5000/pool-track/#tideTurn)의 위치를 확인할 수 있다. [해변에서 출발](http://localhost:5000/?place=gate-sand&time=13:00&speed=0&auto=1&fov=78)하면 첫 풀 끝까지 걷는다. [해변으로 돌아가기](http://localhost:5000/?place=gate-back&time=13:00&speed=0&auto=1&fov=77)는 그늘막을 볼 수 있는 풀 옆길에서 출발한다. public/beach-gate.js의 계단 단면과 경사 변화 지점을 형상과 보행에 함께 사용한다.

### 두짓비치 폭포 사이 돌마당

[02:15부터](https://youtu.be/JfYkAyXpAIc?t=135) 카메라가 돌면서 굽은 물길을 향한 손잡이와 [붉은 게임판 옆 물가](http://localhost:5000/pool-track/#isletRail)가 차례로 보인다. [호텔 항공사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-pool-scaled.jpg)의 두 수로 사이에 [낙수 너머 팔각 바](http://localhost:5000/pool-track/#isletFall)가 보이는 마당을 배치했다. 두 손잡이 옆으로 물에 들어갈 수 있다. 수관 밑의 연결부는 영상이 끊기고 위에서도 가려져 짧은 보행로로 추정했다.

[상세 지도 Q](http://localhost:5000/atlas/#Q-Q4)에서 양쪽 물가와 좌석의 관계를 볼 수 있다. [입구에서 물가로](http://localhost:5000/?place=islet-cross&time=13:00&speed=0&auto=1&fov=76)와 [반대편에서 입구로](http://localhost:5000/?place=islet-reverse&time=13:00&speed=0&auto=1&fov=80)는 같은 길을 왕복한다. public/pool-court-plan.js에 손잡이, 침상, 게임판, 낙수와 보행선을 함께 정의한다.

### 해변길 북쪽 어린이 놀이풀

[안내판](https://youtu.be/JfYkAyXpAIc?t=155)에서 타부는 왼쪽이고 식당과 놀이풀은 오른쪽이다. [담장 앞 장면](https://youtu.be/JfYkAyXpAIc?t=161)과 [호텔 놀이풀 사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-pool-splash-pad-scaled.jpg)의 벤치와 두 미끄럼틀을 기준으로 식당 쪽 통로와 타일 벽을 배치했다. 편집으로 끊긴 안내판 위치와 연결 거리는 추정이다.

[지도 R](http://localhost:5000/atlas/#R-R3)과 [담장 앞 전후 비교](http://localhost:5000/pool-track/#splashWall)에서 구조를 확인할 수 있다. [해변길에서 출발](http://localhost:5000/?place=splash-turn&time=13:00&auto=1&speed=0&fov=74)해 담장 끝까지 가거나 [벤치를 따라 복귀](http://localhost:5000/?place=splash-back&time=13:00&auto=1&speed=0&fov=75)할 수 있다. 물에 들어가려면 입수를 허용하고 [벤치 옆](http://localhost:5000/?place=splash-slide&time=13:00&speed=0)에서 물가로 걸어간다. 놀이대와 미끄럼틀은 관람용이다. public/splash-plan.js에서 수면 경계와 담장 곡선, 보행선과 카메라를 정의한다.

### 비치 하우스 그릴과 해변길

[02:45 대여소](https://youtu.be/JfYkAyXpAIc?t=165)에서 바다를 왼쪽에 두고 두 카트를 지나면 [02:59 파란 안내판](http://localhost:5000/pool-track/#houseFork) 앞이다. 바다 쪽 손잡이 사이로 내려가면 모래사장, 반대쪽 화단을 돌아가면 어린이 놀이풀이다. 정면에는 대여 보트와 식당 격자 사이의 보도가 이어진다. [03:18 굽은 길](http://localhost:5000/pool-track/#houseBend)에서 낮은 처마와 화분을 따라가면 그릴 입구에 닿는다. [호텔 사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/cache/2020/05/Beach-House-Grill-Featured-Image-800x600px-/3620627931.jpg)을 참고해 철판 테이블과 천장 보, 팬을 구성했다. 식당의 깊이와 좌석 수, 경사와 거리, 안내판 세부 문구는 재구성했다. 03:36부터 나오는 다른 장소까지의 거리는 확인되지 않았다.

[지도 H](http://localhost:5000/atlas/#H-H3) · [대여소에서 그릴까지](http://localhost:5000/?place=house-rental&time=13:00&speed=0&auto=1&fov=77) · [놀이풀로 들어가기](http://localhost:5000/?place=house-fork&time=13:00&speed=0&auto=1&fov=63) · [식당에서 해변길로](http://localhost:5000/?place=house-return&time=13:00&speed=0&auto=1&fov=82)

### 두짓비치 풀 북쪽의 주황 계단

[영상 03:36~03:44](https://youtu.be/JfYkAyXpAIc?t=216)과 [호텔 항공사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-pool-scaled.jpg)의 팔각 지붕과 미끄럼틀을 기준으로 배치했다. 해변을 등지고 유리벽을 왼쪽에 두고 걷는다. 안내소를 지나면 왼쪽 정원길과 낮은 통로, 정면 주황 계단이 나뉜다. 오른쪽의 목재 계단은 미끄럼틀 쪽이다. 장면 전환 때문에 영상에서 보이지 않는 계단 상부와 유리홀 사이는 기존 바닥 높이와 실제로 보이는 모서리를 기준으로 추정했다. 모형은 8단과 7단, 중간 참으로 높이차 2.58m를 잇는다. 낮은 통로 안쪽에는 별도 실내를 덧붙이지 않았다.

[지도 J](http://localhost:5000/atlas/#J-J4) · [수정 전후](http://localhost:5000/pool-track/#ochreTurn) · [풀에서 유리홀까지](http://localhost:5000/?place=ochre-approach&time=13:00&speed=0&auto=1) · [홀에서 풀로](http://localhost:5000/?place=ochre-back&time=13:00&speed=0&auto=1) · [정원길](http://localhost:5000/?place=ochre-garden&time=13:00&speed=0&auto=1) · [야간 계단](http://localhost:5000/?place=ochre-turn&time=20:00&speed=0)

### 두 호텔 사이의 바다 데크

[영상 03:45~04:14](https://youtu.be/JfYkAyXpAIc?t=225)에서 줄무늬 차양과 정원, 모래사장 역방향, TABU 표지가 보이는 데크를 따로 판독했다. 기존 항공사진의 사다리꼴 외곽과 체스판 쪽 출입구는 그대로 뒀다. 바다를 보고 들어서면 왼쪽 네 자리와 오른쪽 두 자리의 둥근 의자 앞에 긴 의자들이 놓여 있다. 모래사장에서 올려다보면 파란 파라솔 너머로 아래층 차양이 보인다. 영상이 전환돼 두 높이 사이의 직통 계단은 확인되지 않는다. 가구 간격과 차양의 높이는 추정했다.

[지도 T](http://localhost:5000/atlas/#T-T5) · [수정 전후](http://localhost:5000/pool-track/#sunEntry) · [차양에서 데크로](http://localhost:5000/?place=sun-awning&time=13:00&speed=0&auto=1) · [데크에서 정원으로](http://localhost:5000/?place=sun-back&time=13:00&speed=0&auto=1) · [모래사장](http://localhost:5000/?place=sun-shore&time=13:00&speed=0)

### 두 수영장 사이의 정원문과 녹화벽

[04:15 정원문](https://youtu.be/JfYkAyXpAIc?t=255) 너머로 잔디와 도로, 붉은 연석, 건물 앞을 가로지르는 세로살이 차례로 보인다. 문은 닫혀 있다. 정원 안쪽으로 돌아 [04:45 녹화벽](https://youtu.be/JfYkAyXpAIc?t=285)을 왼쪽에 두고 돌길을 따라가면 오른쪽에 석재 문간이 있고, 벽이 끝나면 둥근 화단 왼쪽으로 두짓타니 수로가 보인다. 문에서 녹화벽으로 넘어가는 장면이 편집되어 모퉁이의 거리와 방향은 추정했다. 수로를 가로지르는 포장 아래는 보이지 않아 기존 물길 위로 낮은 경사를 두었다.

[지도 U](http://localhost:5000/atlas/#U-U4) · [녹화벽 전후](http://localhost:5000/pool-track/#laneWall) · [정원문에서 수로까지](http://localhost:5000/?place=lane-gate&time=13:00&speed=0&auto=1) · [수로에서 정원으로](http://localhost:5000/?place=lane-back&time=13:00&speed=0&auto=1)

### 두짓타니 수로에서 로비 다리까지

[04:55 돌벽](https://youtu.be/JfYkAyXpAIc?t=295)을 따라 네 줄기의 낙수가 보인다. 화장실 표지와 입수 손잡이 옆을 지나면 둥근 화단, 파라솔, 라탄 좌석 순으로 이어진다. [05:04 위층 구도](https://youtu.be/JfYkAyXpAIc?t=304)와 [07:48 창가 구도](https://youtu.be/JfYkAyXpAIc?t=468)에서 긴 화단과 다리 위치를 대조했다. 영상이 전환되는 구간은 돌길의 폭과 굽이를 추정해 지도에 점선으로 표시했다.

[지도 V](http://localhost:5000/atlas/#V-V2) · [수로 전후 8개 시점](http://localhost:5000/pool-track/#canalWall) · [화단에서 프런트까지](http://localhost:5000/?place=canal-tree&time=13:00&speed=0&auto=1) · [프런트에서 화단까지](http://localhost:5000/?place=canal-lobby&time=13:00&speed=0&auto=1)

### 두짓타니 해변 계단과 대여소

[00:33 그릴 쪽](https://youtu.be/JfYkAyXpAIc?t=33)과 [00:40 대여소 쪽](https://youtu.be/JfYkAyXpAIc?t=40)을 같은 계단에서 반대 방향으로 본 뒤, [00:46 모래 쪽](https://youtu.be/JfYkAyXpAIc?t=46)과 [01:17 파라솔 끝](https://youtu.be/JfYkAyXpAIc?t=77)에서 순서를 대조했다. 계단 옆벽을 단 높이에 맞췄다. 차양과 물가 사이에 카약 두 척과 세 바퀴 수상 자전거가 있고, 감시 의자 쪽으로 선베드 두 줄이 이어진다. 이동식 장비의 수량과 간격, 벽 높이, 편집으로 끊긴 이동 구간은 추정했다.

[지도 W](http://localhost:5000/atlas/#W-W8) · [전후 10개 시점](http://localhost:5000/pool-track/#strandAwning) · [감시 의자에서 계단으로](http://localhost:5000/?place=strand-watch&time=13:00&speed=0&auto=1) · [계단에서 물가로](http://localhost:5000/?place=strand-return&time=13:00&speed=0&auto=1)

### 두짓타니 섬의 두 다리

[05:06 갈림길](https://youtu.be/JfYkAyXpAIc?t=306)에서 호텔을 보면 긴 다리가 왼쪽, 해변 쪽 짧은 다리가 오른쪽이다. [05:16 해변 쪽 끝](https://youtu.be/JfYkAyXpAIc?t=316)에서는 매트가 끝나고 꽃나무 옆에 돌포장이 드러난다. [05:22 수로](https://youtu.be/JfYkAyXpAIc?t=322)에서 긴 다리 옆에 라탄 좌석이 보인다. 05:20 전환 이후 촬영 위치와 소품 간격은 추정했다. X1과 X10은 양방향 산책의 출발점이다. 위치 메뉴에서 이 구역을 고르면 항공뷰가 두 다리와 계단을 함께 보여 준다.

[지도 X](http://localhost:5000/atlas/#X-X2) · [구도별 전후 비교](http://localhost:5000/pool-track/#twinPair) · [호텔 쪽 다리에서 계단까지](http://localhost:5000/?place=span-approach&time=13:00&speed=0&auto=1) · [계단에서 호텔 쪽 다리까지](http://localhost:5000/?place=span-return&time=13:00&speed=0&auto=1)

### 두짓타니 타씨그릴과 정자 사이

[지도 Y](http://localhost:5000/atlas/#Y-Y3) · [식당 입구 비교](http://localhost:5000/pool-track/#porchGate) · [물가 입수부 비교](http://localhost:5000/pool-track/#porchSteps) · [식당에서 물가로](http://localhost:5000/?place=porch-aisle&time=13:00&speed=0&auto=1) · [물가에서 식당으로](http://localhost:5000/?place=porch-return&time=13:00&speed=0&auto=1)

[05:26부터 05:44까지](https://youtu.be/JfYkAyXpAIc?t=326) 계단참에서 식당을 바라본 뒤 반대편 정자를 지나 수영장으로 이어지는 구간이다. 438~447번 시점에서 항공뷰로 계단과 식당, 다리, 횡단 턱의 관계를 확인할 수 있다. 05:31에 영상이 전환되어 그 사이의 경로는 추정했다. 자동 산책은 손잡이 왼쪽의 마른 턱을 걷는다. ‘수영장 물속 이동’을 켜면 오른쪽에서 수중 단을 따라 내려갈 수 있다. 단수와 깊이는 모델에서 추정한 값이다.

### 긴 다리에서 호텔 방향으로 꺾이는 곳

[지도 Z](http://localhost:5000/atlas/#Z-Z2) · [다리 끝 비교](http://localhost:5000/pool-track/#palmsGate) · [방향 표지 비교](http://localhost:5000/pool-track/#palmsSign) · [호텔 쪽 산책](http://localhost:5000/?place=palms-approach&time=13:00&speed=0&auto=1) · [식당 쪽 산책](http://localhost:5000/?place=palms-right&time=13:00&speed=0&auto=1)

[05:45의 정면](https://youtu.be/JfYkAyXpAIc?t=345)과 [05:53의 반대 방향](https://youtu.be/JfYkAyXpAIc?t=353)을 대조했다. 섬에서 긴 다리를 건너면 정면에 야자 화단이 있고, 왼쪽으로 돌면 연못과 호텔 출입문, 오른쪽으로 돌면 타씨그릴 방향이다. 448~457번은 이 갈림길을 살피는 짧은 산책이다. 05:49~52의 실내 컷은 동선에서 제외했다. 화단 폭, 유리동 돌출 깊이, 표지의 작은 글씨와 카메라 위치는 추정이다. 항공뷰는 상부 지붕에 길이 가리지 않게 다리 쪽에서 비스듬히 내려다본다.

### 수련 연못에서 두짓타니 지상층으로

[연못 평면도 K](http://localhost:5000/atlas/#K-K3) · [출입문 비교](http://localhost:5000/pool-track/#lotusDoors) · [연못 끝 비교](http://localhost:5000/pool-track/#lotusPier) · [실내로 걷기](http://localhost:5000/?place=lotus-approach&time=13:00&speed=0&auto=1) · [수영장 방향으로 돌아가기](http://localhost:5000/?place=lotus-return&time=13:00&speed=0&auto=1)

[05:58](https://youtu.be/JfYkAyXpAIc?t=358)에 보이는 연못은 세로 돌턱을 사이에 두고 돌벽 쪽 물길과 창가 수련으로 나뉜다. [06:06](https://youtu.be/JfYkAyXpAIc?t=366)에 보이는 기둥은 턱 끝의 넓은 석판 위에 있다. 산책은 화분 받침 앞을 지나 두 매트와 유리문을 따라간다. [06:11의 실내 구도](https://youtu.be/JfYkAyXpAIc?t=371)에서는 왼편에 우산꽂이, 오른편에 화분과 낮은 등이 보인다. 458~467번은 이 구간을 양쪽에서 보는 시점이다. 기둥과 화분의 간격은 영상 비례로 추정했다. 실제로는 손으로 여는 문을 모델에서는 접근하면 열리도록 했다.

### 연못창 옆 독서실과 스파 앞

[독서실 평면도 F](http://localhost:5000/atlas/#F-F4) · [복도에서 본 전후 비교](http://localhost:5000/pool-track/#studySofa) · [좌석으로 들어가기](http://localhost:5000/?place=reading-turn&time=13:00&speed=0&auto=1&fov=81) · [스파 앞으로 나가기](http://localhost:5000/?place=reading-back&time=13:00&speed=0&auto=1&fov=78)

[06:13~06:18](https://youtu.be/JfYkAyXpAIc?t=373)에는 왼쪽 목재문과 손잡이, 오른쪽 열린 입구, 선반과 평행한 긴 소파가 차례로 보인다. 복도를 따라가면 짧은 벽 옆으로 대기 의자와 접수대가 드러난다. 468~473번은 이 여섯 구도이고 474~477번은 모델 안쪽을 확인하는 시점이다. 독서실은 가구를 보고 붙인 이름이다. 가구 간격과 끝창 너머 카페의 위치는 추정했으며 끝창은 고정창으로 처리했다.

### 데바라나 스파의 두 안내대

[스파 평면도 A](http://localhost:5000/atlas/#A-A3) · [문 정면 비교](http://localhost:5000/pool-track/#retreatAxis) · [복도에서 안쪽 접수대까지](http://localhost:5000/?place=devarana-welcome&time=13:00&speed=0&auto=1&fov=71) · [부티크 방향으로 나가기](http://localhost:5000/?place=devarana-out&time=13:00&speed=0&auto=1&fov=79)

[06:19~06:31](https://youtu.be/JfYkAyXpAIc?t=379)에서 복도의 안내대와 스파 문 안의 작은 접수대가 따로 보인다. [정면 사진](https://dynl.mktgcdn.com/p/X8qXP6ZOXRDyjdyGXJ2aLKNQJtIG8_qQiHFBBjAdXnE/1920x1440.jpg)을 참고해 열린 문 뒤의 평평한 바닥에서 직선 목재 계단으로 올라가 중앙 석재 양쪽으로 걸을 수 있도록 했다. 계단은 세 단으로 추정했고, 석재 안쪽은 재료를 판별하기 어려워 반사면으로만 표현했다. 478~487번은 복도에서 안쪽 접수대까지 확인하는 시점이다. 접수대 너머 비공개 공간은 포함하지 않았다.

### 스파 복도의 그림과 부티크

[부티크 평면도 I](http://localhost:5000/atlas/#I-I3) · [그림과 나무 무늬 등 비교](http://localhost:5000/pool-track/#displayLamp) · [진열함과 받침 비교](http://localhost:5000/pool-track/#displayPair) · [간판 옆으로 들어가기](http://localhost:5000/?place=boutique-pool&time=13:00&speed=0&auto=1&fov=85) · [휴게석에서 그림 앞으로](http://localhost:5000/?place=boutique-back&time=13:00&speed=0&auto=1&fov=74)

[06:30~06:35](https://youtu.be/JfYkAyXpAIc?t=390)의 조명 기둥 모서리를 기준으로 뒤로 들어간 그림 벽에 콘솔과 두 화분을 배치했다. [06:36~06:40](https://youtu.be/JfYkAyXpAIc?t=396)에는 간판 옆으로 같은 조명이 보인다. 복도와 매장을 연결하는 문은 간판 양쪽에 있고, 진열벽 옆 문은 휴게석으로 열린다. 488~496번은 촬영 순서에 맞춘 구도이고 497번은 휴게석에서 돌아 나오는 검토용 시점이다. 그림 옆 개구부의 깊이와 진열벽의 각도는 추정이다. 영상이 바뀌는 06:41 이후의 이동 거리는 이 구간에서 확인할 수 없다.
