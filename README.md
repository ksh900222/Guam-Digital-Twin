# Guam Digital Twin

[**시뮬레이터 열기**](https://ksh900222.github.io/Guam-Digital-Twin/) · [항공뷰](https://ksh900222.github.io/Guam-Digital-Twin/?place=overlook&speed=0) · [수영장 산책](https://ksh900222.github.io/Guam-Digital-Twin/?place=pool-door&auto=1) · [자동 수영](https://ksh900222.github.io/Guam-Digital-Twin/?place=cove-tree&time=14:40&speed=0&auto=1) · [해 질 무렵](https://ksh900222.github.io/Guam-Digital-Twin/?place=bay&time=sunset&look=sun)

Explore Tumon Bay, Guam, on foot, in the water or from above. This unofficial WebGL 2 simulation runs in a browser. Terrain and architecture are approximations. The simulation does not provide live weather or tide data.

괌 투몬만의 두짓비치와 두짓타니 사이를 걷고, 수영과 항공뷰로 둘러보는 3D 시뮬레이터입니다. 브라우저에서 WebGL 2와 하드웨어 가속이 필요합니다. 첫 실행 시 지형과 재질, 조명 데이터를 내려받습니다.

## 호텔 실내 산책

위치 이동 메뉴에서 **호텔 실내와 연결로**를 누르면 두 호텔의 실내 시점으로 바로 이동한다.

- [수영장 유리문에서 로비까지](https://ksh900222.github.io/Guam-Digital-Twin/?place=spa-walk&auto=1&speed=0)는 연못과 스파, 두짓 고메 카페를 지나 에스컬레이터를 따라 2층으로 올라간다. [로비 라운지](https://ksh900222.github.io/Guam-Digital-Twin/?place=lobby&speed=0)에서는 유리 난간 너머로 카페와 해변 쪽 정원을 볼 수 있다.
- [금빛 장식 계단](https://ksh900222.github.io/Guam-Digital-Twin/?place=gold-stairs&auto=1&speed=0)을 따라 올라가면 [아쿠아](https://www.dusit.com/dusitthani-guamresort/dining/aqua/)와 알프레도스 입구로 이어진다.
- [2층 연결로](https://ksh900222.github.io/Guam-Digital-Twin/?place=link&auto=1&speed=0)에서는 승하차장을 내려다볼 수 있다. [두짓비치 쪽 아케이드](https://ksh900222.github.io/Guam-Digital-Twin/?place=arcade&auto=1&speed=0)에서 로비와 테라스까지 걸을 수 있다.

[두 호텔을 둘러보는 영상](https://www.youtube.com/watch?v=JfYkAyXpAIc&t=354s)의 5분 54초부터 11분 13초까지를 중심으로, 연결 통로와 두짓비치 구간은 11분대와 14~17분대 장면도 참고했다. 층고, 이동 거리, 영상 사이에 가려진 통로와 상업 공간은 추정했다. 실제 길 찾기용 도면으로 사용할 수 없다. 에스컬레이터는 보행하는 경사 계단으로 구현했고 엘리베이터와 차량은 장식 모형이다.

## 조작법

- WASD로 이동하고 Shift를 함께 누르면 빨리 걷는다. 방향키 또는 드래그로 시선을 돌리고 스크롤로 시야각을 조절한다. 터치 화면에서는 이동 패드와 드래그를 쓴다.
- 자동 산책 중 방향키로 주변을 볼 수 있다. 이동키나 Esc로 멈춘다. 해변에서는 바라보는 방향을 기준으로 해안선을 따라 걷는다.
- R은 처음 위치로 돌아가고 H는 화면 안내를 켜고 끈다. 위치 메뉴에서 95개 시점을 선택할 수 있다.
- 오른쪽 위 항공뷰 버튼을 누르면 현재 해안 위치 주변을 내려다볼 수 있다. 돌아가기 또는 Esc로 원래 시선과 시야각을 복원한다. 이동하면 지상 산책으로 전환한다.
- **F** 또는 환경 설정의 **자유 이동**으로 난간, 가구, 단차를 넘어간다. 걸음이 막혔을 때 나타나는 버튼도 같은 기능이다. 다시 끄면 마지막으로 지나온 보행 또는 물속 이동 가능 지점에 선다. R로 처음 위치로 돌아가면 일반 보행으로 바뀐다. 자유 이동 중에도 자동 산책에는 기존 경로 제한이 적용된다.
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

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) 모듈과 examples/textures/waternormals.jpg. 라이선스는 public/three.LICENSE.txt에 수록했다.
- `public/details.js`에서 사진의 다리 매트, 미끄럼 주의 표지와 잎맥이 있는 입체 잎을 만들었다. 고정쇠, 모서리와 바구니는 `public/gardens.js`에서 형상으로 표현한다. 돌, 나무, 콘크리트, 테라코타와 야자수 줄기에 아래 재질과 짝을 이루는 OpenGL 노멀 맵을 사용한다.
- [Poly Haven](https://polyhaven.com/license) CC0 재질과 모델. 하늘은 현장 촬영본이 아닌 조명용 파노라마다. 칼라테아는 색상, 노멀, 거칠기와 알파 맵을 사용한다.
  - [Kloofendal](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), [Qwantani](https://polyhaven.com/a/qwantani_sunset_puresky)
  - [Coast Sand](https://polyhaven.com/a/coast_sand_01), [Damp Beach Sand](https://polyhaven.com/a/damp_beach_sand), [Palm Tree Bark](https://polyhaven.com/a/palm_tree_bark)
  - [Brown Planks](https://polyhaven.com/a/brown_planks_04), [Coral Stone Wall](https://polyhaven.com/a/coral_stone_wall), [Gravel Concrete](https://polyhaven.com/a/gravel_concrete_02), [Stone Pathway](https://polyhaven.com/a/stone_pathway_02), [Terracotta Floor Tiles](https://polyhaven.com/a/terracotta_floor_tiles), [Thatch Roof](https://polyhaven.com/a/thatch_roof_angled), [Wood Table](https://polyhaven.com/a/wood_table)
  - [Fern](https://polyhaven.com/a/fern_02), [Shrub](https://polyhaven.com/a/shrub_04), [Calathea orbifolia](https://polyhaven.com/a/calathea_orbifolia_01)

## 호텔 전경

위치 이동 메뉴에서 두짓비치 전경과 두짓타니 전경을 선택할 수 있다. [두짓비치 외관 사진](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-exterior-wide-1.jpg)의 바다 쪽 모서리, 비스듬한 창, 최상층 라운지와 [두짓타니 측면](https://www.dusit.com/dusitbeach-resortguam/wp-content/uploads/sites/48/2023/09/dusit-beach-resort-guam-experience-beach-water-coast-building-scaled.jpg)의 발코니와 벽면 줄눈을 별도 형상으로 구현했다. public/architecture.js가 두 리조트를, public/resorts.js가 주변 건물과 해변 시설을 생성한다. 창의 실내는 시선에 따라 유리 뒤쪽의 가상 공간을 계산해 표현한다. 실제 객실 배치, 가구, 조명은 추정이다.
