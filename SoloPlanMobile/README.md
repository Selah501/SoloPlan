# SoloPlan Mobile

React Native 기반의 1인 기업가를 위한 일정 관리 앱입니다.

## 기능

- 📅 월간 캘린더 뷰
- ➕ 일정 생성/수정/삭제
- 🎯 카테고리별 일정 분류 (미팅/작업/개인/기타)
- 🔔 알림 설정
- 🤖 Gemini AI 기반 일정 추천
- 💾 로컬 데이터 저장 (AsyncStorage)

## 시작하기

### 필수 요구사항

- Node.js (v16 이상)
- Expo CLI
- iOS 시뮬레이터 또는 Android 에뮬레이터 (또는 Expo Go 앱이 설치된 실제 기기)

### 설치

1. 의존성 패키지 설치:
```bash
npm install
```

2. 환경 변수 설정:
`.env.example` 파일을 복사하여 `.env` 파일을 생성하고, Gemini API 키를 설정하세요.
```bash
cp .env.example .env
```

`.env` 파일을 열어 API 키를 입력:
```
GEMINI_API_KEY=your_actual_api_key_here
```

### 실행

```bash
npm start
```

이후 나타나는 QR 코드를 Expo Go 앱에서 스캔하거나, 키보드에서:
- `i`를 눌러 iOS 시뮬레이터 실행
- `a`를 눌러 Android 에뮬레이터 실행

## 프로젝트 구조

```
SoloPlanMobile/
├── src/
│   ├── components/       # 재사용 가능한 컴포넌트
│   ├── constants/        # 앱 상수
│   ├── navigation/       # 네비게이션 설정
│   ├── screens/          # 화면 컴포넌트
│   ├── services/         # 데이터 서비스 (AsyncStorage)
│   ├── theme/           # 디자인 시스템 (색상, 간격 등)
│   └── types/           # TypeScript 타입 정의
├── App.tsx              # 앱 엔트리 포인트
└── package.json
```

## 주요 기술 스택

- React Native
- Expo
- TypeScript
- React Navigation
- AsyncStorage
- date-fns
- Gemini AI
- React Native Vector Icons

## 라이선스

MIT
