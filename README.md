# ForVision

시각장애인이 음식을 먹기 전에 **무슨 음식인지, 상하지 않았는지**를 음성으로 알려주는 웹앱입니다.

학술동아리 yANUs · 4인 팀 프로젝트 (팀장) · 2024.07 ~ 2024.11

**수상**

- 제4회 스마트 AI·SW 경진대회 **최우수상** (2024.08)
- 한국정보기술학회 추계 종합학술대회 논문 **은상** · 식품 부패 탐지 시스템 (2024.11)
- 한국정보기술학회 추계 종합학술대회 논문 **동상** · 식품 정보 제공 서비스, 제1저자 안상우 (2024.11)

| 시작 화면 | 분석 결과 |
|:---:|:---:|
| <img src="docs/images/01-home.png" width="240" alt="화면을 터치하면 시작하는 첫 화면" /> | <img src="docs/images/02-result.png" width="240" alt="식빵으로 인식하고 영양 정보를 보여주는 결과 화면" /> |

## 사용 흐름

화면을 보지 않아도 쓸 수 있도록 모든 단계를 음성으로 안내합니다.

1. 화면 아무 곳이나 두 번 두드리면 카메라가 켜집니다.
2. 10초 뒤 자동으로 촬영합니다. 촬영 버튼을 찾지 않아도 됩니다.
3. 음식 이름, 부패 상태, 먹어도 되는지를 음성으로 읽어줍니다.
4. 화면에는 영양 정보와 상태를 나타내는 색(빨강·노랑·초록)을 함께 표시합니다.

## 구조

```mermaid
sequenceDiagram
    participant F as Frontend (React)
    participant B as Backend (Express)
    participant A as AI 서버 (FastAPI + YOLO)
    F->>B: 사진 업로드
    B->>A: 사진 전달
    A->>A: 음식 탐지 → 부패 탐지
    A->>B: 음식 이름, 부패 상태
    B->>B: 식품 데이터에서 영양 정보 검색
    A-->>B: 처리 완료
    B-->>F: 업로드 완료
    F->>B: 결과 요청
    B-->>F: 음식 이름, 부패 상태, 영양 정보
```

## 팀

| 이름 | 역할 |
|---|---|
| 안상우 | 팀장, 백엔드 |
| 강부진 | 프론트엔드 |
| 모아사랑 | 음식 탐지 AI |
| 황순규 | 부패 탐지 AI |

### 백엔드에서 한 일

- **AI 서버 연결**: 앱에서 받은 사진을 Python 서버로 전달하고, 분석 결과를 돌려받아 앱에 제공했습니다.
- **영양 정보**: 식품의약품안전처 식품 데이터 12,151건에서 음식 이름으로 열량, 단백질, 나트륨 등 6개 항목을 찾아 결과에 붙였습니다.
- **HTTPS 서버**: 브라우저는 HTTPS에서만 카메라를 허용합니다. 휴대폰에서 촬영할 수 있도록 인증서를 적용하고, React 화면과 API를 한 서버에서 제공했습니다.

## AI 모델

| | 음식 탐지 | 부패 탐지 |
|---|---|---|
| 방식 | YOLOv8 객체 탐지 | YOLO 인스턴스 분할 |
| 데이터 | 이미지 30,000장을 16,000장으로 정제 | 라벨링한 이미지 1,381장, 부패 유형 15개 |
| 성능 | 정밀도 0.95, 재현율 0.9 이상 | 정밀도 약 0.5 |

성능은 학술대회 논문에 실은 값입니다.

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 프론트엔드 | React, Web Speech API |
| 백엔드 | Node.js, Express, Multer, Sequelize, MySQL |
| AI | Python, FastAPI, YOLO, OpenCV |

## 실행 방법

학습된 모델 파일(`.pt`)은 용량 문제로 저장소에 없습니다. AI 서버를 실행하려면 `AI/Food_Detection_AI/FDAprotoType.pt`와 `AI/Spoilage_Detection_AI/best.pt`가 필요합니다. 모델 경로가 Windows 형식이라 다른 운영체제에서는 `app.py`의 경로도 바꿔야 합니다.

```bash
# 1. 화면 빌드
cd Frontend
npm install --legacy-peer-deps
npm run build

# 2. 백엔드
cd ../Backend
npm install
cp .env.example .env    # COOKIE_SECRET 입력
openssl req -x509 -newkey rsa:2048 -nodes -keyout private.key -out cert.crt -days 365 -subj "/CN=localhost"
npm start               # https://localhost:8080

# 3. AI 서버 (새 터미널)
cd AI
pip install fastapi uvicorn python-multipart opencv-python ultralytics requests
python app.py           # http://localhost:8082
```

## 한계

- 부패 탐지 정밀도가 낮아 결과를 그대로 믿기에는 부족합니다. 그래서 부패를 찾지 못했을 때도 "한 번 더 확인하세요"라고 안내합니다.
- 분석 결과를 서버 변수 하나에 담아 두기 때문에, 여러 명이 동시에 쓰면 결과가 섞일 수 있습니다.
- 사용자와 이미지 테이블은 만들었지만, 로그인과 기록 저장까지는 연결하지 못했습니다.
- 음식이 보이면 자동으로 촬영하는 기능을 시도했지만, 최종 버전에서는 시간 기준 촬영으로 바꿨습니다.
