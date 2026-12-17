# StarLog

> Explore the Night Sky
>
> 밤하늘을 탐색하고, 천체의 움직임을 이해하며, 나만의 관측 기록을 남겨보세요.

StarLog는 실제 천체 데이터를 활용한 WebGL 기반 천체 시뮬레이터와 개인 천체 관측 관리 서비스를 결합한 웹 애플리케이션입니다.

외부 3D 그래픽스 라이브러리 없이 WebGL과 GLSL을 사용하여 천체 렌더링 및 그래픽스 효과를 구현하였으며, Express와 SQLite를 기반으로 사용자 인증과 관측 데이터 관리 기능을 제공합니다.

## 1. 서비스 접속

- 배포 주소: http://s.jedutools.io:22068
- GitHub: https://github.com/lsanghyl/StarLog
- 배포 환경: JCloud / Ubuntu 24.04

천체 시뮬레이터는 로그인 없이 이용할 수 있으며, 관측 계획 및 기록 관리 기능은 회원가입 후 이용할 수 있습니다.

현재 배포 환경은 HTTP를 사용하므로 테스트 전용 계정 사용을 권장합니다.

## 2. 주요 화면

### Sky View

![Sky View](docs/screenshots/16_02_final_sky_view.png)

### Earth & Moon

![Earth and Moon](docs/screenshots/16_03_final_earth_moon.png)

### Solar Eclipse

![Solar Eclipse](docs/screenshots/16_04_final_solar_eclipse.png)

### Lunar Eclipse

![Lunar Eclipse](docs/screenshots/16_05_final_lunar_eclipse.png)

### My Observations

![My Observations](docs/screenshots/16_06_final_observation.png)

## 3. 주요 기능

### Sky View

- HYG Star Database 기반 8,920개 항성 렌더링
- 황도 12궁 및 141개 별자리 연결선 시각화
- 항성의 겉보기 등급과 색지수를 활용한 렌더링
- 다중 Glow 효과를 활용한 별의 밝기 표현
- 마우스 기반 카메라 회전 및 확대·축소
- 별자리 선택 및 부드러운 카메라 이동
- Screen-space Picking 기반 항성 선택
- 선택한 항성의 상세 정보 표시
- 관측자의 위도·경도·시간 기반 좌표계 변환
- 실시간 및 배속 시간 시뮬레이션
- 지면 및 지평선 렌더링
- 고도·방위각 격자 시각화

### Earth & Moon

- 구체 메시 기반 지구와 달 모델링
- 계층적 모델링을 활용한 자전 및 공전
- 지구 자전축 기울기 23.44° 반영
- 이미지 텍스처 매핑
- Phong 조명 모델
- TBN 기반 Normal Mapping
- Fresnel 기반 대기 효과
- Emissive Texture 기반 야간 도시 불빛
- 일식 및 월식 시뮬레이션
- 부드러운 그림자 경계 표현
- 공전 궤도, 자전축 및 태양광 방향 시각화
- 천체 정보 및 시뮬레이션 상태 표시

### My Observations

- 회원가입 및 로그인
- bcrypt 기반 비밀번호 해싱
- JWT 기반 사용자 인증
- 사용자별 관측 데이터 접근 제어
- 관리자 권한 검증
- 관측 계획 등록·조회·수정·삭제
- 관측 계획 상태별 필터링
- 관측 계획 취소 및 완료 처리
- 관측 기록 생성·조회·수정
- 입력값 검증 및 중복 등록 방지
- 트랜잭션 기반 데이터 일관성 유지
- 별자리 탐색과 관측 관리 기능의 양방향 연동

## 4. 기술 스택

| 영역 | 기술 |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Graphics | WebGL, GLSL |
| Backend | Node.js, Express |
| Database | SQLite (node:sqlite) |
| Authentication | JWT, bcryptjs |
| Testing | Node.js Test Runner, Supertest |
| Data Processing | Python |
| Infrastructure | JCloud, Ubuntu, Nginx, systemd |
| Version Control | Git, GitHub |

## 5. 시스템 아키텍처

```mermaid
flowchart TD
    U[Web Browser] --> N[Nginx Reverse Proxy]
    N --> E[Express Server]
    E --> F[Static Frontend]
    E --> A[REST API]
    F --> G[WebGL Renderer]
    G --> S[Star and Constellation Data]
    G --> T[Shaders and Textures]
    A --> M[JWT Authentication]
    M --> D[(SQLite Database)]
```

### 배포 구조

```text
External Browser
        |
        | HTTP :22068
        v
JCloud Instance
        |
        v
Nginx :80
        |
        v
Express :3000
        |
        v
SQLite Database
```

Express 서버는 내부 주소인 127.0.0.1에서 실행되며, Nginx를 통해 외부 요청을 전달받습니다.

systemd를 사용하여 애플리케이션 프로세스를 관리합니다.

## 6. 프로젝트 구조

```text
StarLog/
├── public/
│   ├── css/              # 사용자 인터페이스 스타일
│   ├── data/             # 항성 및 별자리 데이터
│   ├── js/               # 그래픽스 및 웹 서비스 모듈
│   ├── shaders/          # GLSL 셰이더
│   ├── textures/         # 천체 이미지 텍스처
│   ├── favicon.svg
│   └── index.html
├── server/
│   ├── middleware/       # 인증 및 권한 검증
│   ├── routes/           # REST API
│   ├── app.js
│   ├── config.js
│   ├── db.js
│   ├── schema.sql
│   ├── server.js
│   └── validation.js
├── scripts/              # 천체 데이터 전처리
├── tests/                # 자동화 테스트
├── data/                 # 로컬 데이터베이스
├── docs/
│   ├── screenshots/
│   ├── development_log.md
│   └── ai_usage.md
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 7. 설치 및 실행

### 요구 환경

- Node.js 24 이상
- npm
- WebGL을 지원하는 웹 브라우저
- Git

Python은 원본 천체 데이터 전처리를 다시 수행하는 경우에만 필요합니다.

### 프로젝트 다운로드

```bash
git clone https://github.com/lsanghyl/StarLog.git
cd StarLog
```

### 의존성 설치

```bash
npm ci
```

### 환경 변수 설정

```bash
cp .env.example .env
```

JWT 비밀키를 생성합니다.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

생성한 값을 `.env`의 JWT_SECRET에 설정합니다.

```env
PORT=3000
HOST=127.0.0.1
DB_PATH=data/starlog.db
JWT_SECRET=GENERATED_64_CHARACTER_HEX_SECRET
JWT_EXPIRES_IN=2h
```

JWT_SECRET에는 실제로 생성한 64자리 16진수 문자열을 입력해야 합니다.

환경 변수 파일과 SQLite 데이터베이스는 Git 저장소에 포함하지 않습니다.

### 개발 환경 실행

```bash
npm run dev
```

### 일반 실행

```bash
npm start
```

브라우저에서 다음 주소로 접속합니다.

```text
http://localhost:3000
```

최초 실행 시 데이터베이스 및 필요한 테이블이 자동으로 생성됩니다.

## 8. 사용자 조작 방법

### 공통 조작

| 조작 | 기능 |
|---|---|
| 마우스 드래그 | 카메라 회전 |
| 마우스 휠 | 확대 및 축소 |
| 1 | Sky View |
| 2 | Earth & Moon |
| MY OBSERVATIONS | 관측 관리 |
| ABOUT / HELP | 서비스 및 조작 안내 |

### Sky View

| 키 | 기능 |
|---|---|
| C | 별자리 연결선 ON/OFF |
| L | 별자리 이름 ON/OFF |
| G | 지면 ON/OFF |
| H | 지평선 ON/OFF |
| B | 고도·방위각 격자 ON/OFF |
| 별 클릭 | 항성 상세 정보 표시 |
| 별자리 선택 | 해당 별자리로 이동 |

Observer Settings에서 관측 위치, 날짜, 시간 및 시간 배속을 설정할 수 있습니다.

### Earth & Moon

| 키 | 기능 |
|---|---|
| Space | 시뮬레이션 일시정지 및 재개 |
| O | 공전 궤도 및 가이드 ON/OFF |
| N | Normal Mapping ON/OFF |
| A | 대기 효과 ON/OFF |
| E | 야간 도시 불빛 ON/OFF |
| X | 식 현상 그림자 ON/OFF |
| J | 일식 시뮬레이션 |
| K | 월식 시뮬레이션 |

CONTROLS 패널의 항목을 직접 클릭하여 동일한 기능을 실행할 수 있습니다.

## 9. REST API

### 시스템 및 인증

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /api/health | 서버 및 DB 상태 확인 |
| POST | /api/auth/register | 회원가입 |
| POST | /api/auth/login | 로그인 및 JWT 발급 |
| GET | /api/me | 현재 사용자 정보 |
| GET | /api/admin/check | 관리자 권한 검증 |

### 관측 계획

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /api/plans | 관측 계획 목록 조회 |
| POST | /api/plans | 관측 계획 등록 |
| GET | /api/plans/:id | 관측 계획 상세 조회 |
| PATCH | /api/plans/:id | 관측 계획 수정 |
| DELETE | /api/plans/:id | 관측 계획 삭제 |
| PATCH | /api/plans/:id/cancel | 관측 계획 취소 |
| POST | /api/plans/:id/complete | 관측 완료 및 기록 생성 |

### 관측 기록

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /api/records | 관측 기록 목록 조회 |
| GET | /api/records/:id | 관측 기록 상세 조회 |
| PATCH | /api/records/:id | 관측 기록 수정 |

인증이 필요한 API에는 JWT를 전달해야 합니다.

```http
Authorization: Bearer <access_token>
```

## 10. 데이터베이스 설계

### 주요 테이블

| 테이블 | 설명 |
|---|---|
| users | 사용자 계정 및 권한 |
| observation_plans | 사용자별 관측 계획 |
| observation_records | 완료된 관측 계획의 기록 |

```mermaid
erDiagram
    USERS ||--o{ OBSERVATION_PLANS : creates
    OBSERVATION_PLANS ||--o| OBSERVATION_RECORDS : produces
```

### 관측 상태 전이

```mermaid
stateDiagram-v2
    [*] --> PLANNED
    PLANNED --> COMPLETED : 관측 완료
    PLANNED --> CANCELLED : 관측 취소
```

관측 완료 시 계획 상태 변경과 관측 기록 생성을 하나의 트랜잭션으로 처리합니다.

처리 도중 오류가 발생하면 전체 작업을 롤백하여 데이터 불일치를 방지합니다.

관측 기록은 관측 계획과 연결되며, 계획 삭제 시 관련 기록도 함께 삭제됩니다.

## 11. 테스트

### 자동화 테스트 실행

```bash
npm test
```

### 최종 로컬 테스트 결과

| 항목 | 결과 |
|---|---|
| 전체 자동화 테스트 | 35 |
| 통과 | 35 |
| 실패 | 0 |
| 실행 시간 | 약 4.50초 |

주요 검증 대상은 다음과 같습니다.

- 회원가입 및 중복 가입 방지
- 비밀번호 해싱
- JWT 인증 및 변조된 토큰 거부
- 관리자 권한 검증
- 사용자별 데이터 접근 제어
- 관측 계획 CRUD
- 입력값 검증 및 중복 등록 방지
- 관측 상태 전이
- 관측 기록 관리
- 연관 데이터 삭제
- 트랜잭션 롤백 및 복구

트랜잭션 롤백 테스트에서는 의도적인 데이터베이스 오류가 출력될 수 있습니다.

### 수동 테스트

Sky View, Earth & Moon, 관측 관리, 기능 간 연동 및 사용자 인터페이스에 대해 총 73개 항목의 수동 테스트 체크리스트를 구성하였습니다.

주요 기능의 브라우저 동작 및 JCloud 외부 접속 환경을 점검하였습니다.

## 12. 데이터 출처 및 재사용

- HYG Star Database v4.1
- Stellarium 별자리 연결 데이터
- NASA Earth Observatory Black Marble 2016
- 컴퓨터그래픽스 수업 제공 행렬 연산 코드
- 컴퓨터그래픽스 과제에서 구현한 천체 렌더링 코드

세부 출처 및 라이선스는 다음 문서를 참고합니다.

[Data Attribution](public/data/ATTRIBUTION.md)

## 13. 한계 및 개선 방향

- 천체의 크기, 거리 및 운동 속도는 시각화를 위해 조정하였습니다.
- 일식과 월식은 단순화된 기하학적 모델을 사용하며 실제 식 현상의 발생 시점을 예측하지 않습니다.
- 대기 효과는 Fresnel 기반 근사 표현이며 물리적으로 정확한 대기 산란 모델은 아닙니다.
- 관측 좌표계 변환에서 세차, 장동 및 대기 굴절 등의 정밀 보정은 생략하였습니다.
- 높은 시간 배속에서는 카메라 이동 중 선택한 천체의 위치가 달라질 수 있습니다.
- 현재 배포 환경은 HTTP를 사용하며 HTTPS 적용이 필요합니다.
- 다양한 모바일 기기 및 브라우저에 대한 호환성 검증이 필요합니다.

## 14. 개발 문서

- [개발 과정 기록](docs/development_log.md)
- [AI 활용 기록](docs/ai_usage.md)
- [개발 및 테스트 스크린샷](docs/screenshots/)

## 15. 개발자

- 이상현
- 컴퓨터공학 전공
- 2026학년도 2학기 프로젝트

---

**StarLog — Explore the Night Sky**