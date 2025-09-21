# ARGO (Argue & Go) - 토스 스타일 의사결정 플랫폼

## 프로젝트 개요

ARGO는 Toss의 UI/UX 철학을 따르는 React Native (Expo) 모바일 애플리케이션으로, 결정장애를 겪는 사람들을 위한 실시간 유료 의사결정 플랫폼입니다.

## ARGO 앱 기획

### 컨셉

사람들은 "오늘 저녁 뭐 먹지?", "이 옷 살까, 말까?", "A와 B 중 어떤 것을 선택해야 할까?" 와 같은 사소하지만 귀찮은 결정의 순간에 놓입니다. ARGO는 이런 사람들의 고민을 '질문자'가 되고, 그 질문에 대해 명쾌한 선택을 내려주는 사람들을 '결정자'로 연결하여 그 사이에서 수익을 창출하는 서비스입니다.

### 작동 방식

#### 1. 질문자 (Requester)

- 결정이 필요한 순간, 앱을 켜고 질문을 올립니다
- 예: 사진 2장을 올리고 "소개팅에 어떤 옷을 입고 나갈까요?"
- 질문에 소액의 보상금(Bounty)을 겁니다 (예: 500원, 1,000원)
- 보상금이 높을수록 더 빠르고 많은 답변을 받을 수 있습니다
- 결정자들이 투표하고, 가장 많이 득표한 선택지가 질문자에게 제시됩니다

#### 2. 결정자 (Decider)

- 앱에 올라온 다른 사람들의 고민을 보고, 투표에 참여하여 선택을 내려줍니다
- 자신이 투표한 선택지가 최종적으로 가장 많은 표를 얻게 되면, 해당 질문에 걸린 보상금의 일부를 적립 받습니다
- 적립된 금액은 언제든지 현금으로 인출할 수 있습니다

### 수익 모델

- **중개 수수료**: 모든 보상금 거래에서 20~30%의 수수료를 ARGO가 가져갑니다
- 예시: 질문자가 1,000원의 보상금을 걸면, ARGO가 300원(30%)을 가져가고, 나머지 700원을 최종 선택에 기여한 결정자들이 나눠 갖습니다
- 거래가 발생할 때마다 즉시 수익이 생기는 구조로, 사용자가 단 1명이라도 질문을 올리고 답변하는 순간부터 바로 수익화가 시작됩니다

### 핵심 기능

1. **질문 생성**: 텍스트, 이미지와 함께 선택지를 제시
2. **실시간 투표**: 다른 사용자들의 질문에 투표 참여
3. **보상 시스템**: 정답 투표 시 보상금 지급
4. **지갑 기능**: 적립금 관리 및 인출
5. **질문 타이머**: 정해진 시간 내 투표 완료
6. **카테고리**: 패션, 음식, 생활, 진로 등 다양한 카테고리
7. **히스토리**: 내가 한 질문/투표 기록 관리

### 주요 화면 구성

1. **홈 화면**: 실시간 질문 목록 (QuestionCard 리스트)
2. **질문 상세**: 투표 참여 화면
3. **질문 생성**: 새 질문 작성 화면
4. **내 지갑**: 적립금 및 거래 내역
5. **프로필**: 사용자 정보 및 통계
6. **카테고리**: 관심 분야별 질문 분류

## Toss 디자인 철학

### 1. 핵심 원칙

- **단순함**: 불필요한 요소를 제거하고 핵심 기능에 집중
- **직관성**: 학습 없이도 사용할 수 있는 인터페이스
- **속도**: 빠른 로딩과 즉각적인 반응
- **일관성**: 앱 전체에 걸친 통일된 경험

### 2. 디자인 시스템

#### 색상 (Colors)

```javascript
const colors = {
  // Primary
  primary: "#3182F6", // Toss Blue
  primaryLight: "#4593FC",
  primaryDark: "#1B64DA",

  // Grayscale
  gray900: "#191F28", // 타이틀
  gray800: "#333D4B", // 본문
  gray700: "#4E5968",
  gray600: "#6B7684",
  gray500: "#8B95A1",
  gray400: "#B0B8C1",
  gray300: "#D1D6DB",
  gray200: "#E5E8EB",
  gray100: "#F2F4F6",
  gray50: "#F9FAFB",
  white: "#FFFFFF",

  // Semantic
  success: "#00C896",
  warning: "#FFB800",
  error: "#FF5847",
  info: "#3182F6",

  // Background
  background: "#FFFFFF",
  backgroundSecondary: "#F9FAFB",
};
```

#### 타이포그래피 (Typography)

```javascript
const typography = {
  // Heading
  h1: { fontSize: 28, lineHeight: 36, fontWeight: "700" },
  h2: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  h3: { fontSize: 20, lineHeight: 28, fontWeight: "600" },
  h4: { fontSize: 18, lineHeight: 26, fontWeight: "600" },

  // Body
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: "400" },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: "400" },

  // Caption
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  captionSmall: { fontSize: 12, lineHeight: 16, fontWeight: "400" },

  // Button
  button: { fontSize: 16, lineHeight: 24, fontWeight: "600" },
  buttonSmall: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
};
```

#### 간격 (Spacing)

```javascript
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};
```

#### 반경 (Border Radius)

```javascript
const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};
```

### 3. 컴포넌트 가이드라인

#### 버튼 (Button)

- Primary: 주요 액션용 파란색 버튼
- Secondary: 보조 액션용 회색 버튼
- Ghost: 배경이 없는 텍스트 버튼
- 모든 버튼은 터치 시 약간의 스케일 애니메이션 적용

#### 카드 (Card)

- 흰색 배경에 그림자 효과
- 12-16px의 border radius
- 내부 padding: 16-20px

#### 입력 필드 (Input)

- 최소 높이: 48px
- Border: 1px solid gray200
- Focus 시 primary 색상 border
- 플레이스홀더는 gray400 색상

#### 바텀시트 (Bottom Sheet)

- 상단 모서리만 둥글게 처리 (20px)
- 드래그 인디케이터 포함
- 부드러운 스프링 애니메이션

### 4. 애니메이션 원칙

- 스프링 애니메이션 선호 (자연스러운 움직임)
- Duration: 200-300ms (빠르고 반응적)
- Easing: ease-in-out 또는 spring
- 과도한 애니메이션 지양

### 5. 레이아웃 원칙

- 화면 좌우 여백: 20px
- 섹션 간 간격: 24-32px
- 리스트 아이템 간격: 8-12px
- 카드 간격: 12px

## 프로젝트 구조

```
/
├── __tests__/              # 통합 테스트 및 E2E 테스트
├── app/                    # Expo Router 라우팅
│   ├── (tabs)/            # 탭 네비게이션
│   ├── (auth)/            # 인증 관련 화면
│   └── _layout.tsx        # 루트 레이아웃
├── components/            # 재사용 가능한 컴포넌트
│   ├── common/           # 공통 컴포넌트 (각 컴포넌트별 .test.tsx 파일 포함)
│   ├── features/         # 기능별 컴포넌트 (각 컴포넌트별 .test.tsx 파일 포함)
│   └── layout/           # 레이아웃 컴포넌트 (각 컴포넌트별 .test.tsx 파일 포함)
├── constants/            # 상수 (colors, typography 등)
├── hooks/               # 커스텀 훅 (각 훅별 .test.ts 파일 포함)
├── utils/               # 유틸리티 함수 (각 유틸별 .test.ts 파일 포함)
├── services/            # API 및 외부 서비스 (각 서비스별 .test.ts 파일 포함)
├── assets/              # 이미지, 폰트 등
└── jest.config.js       # Jest 설정 파일
```

## 개발 가이드라인

### TDD (Test-Driven Development) 원칙

**모든 기능은 반드시 TDD 방식으로 구현해야 합니다.**

#### TDD 프로세스

1. **Red**: 실패하는 테스트 작성
2. **Green**: 테스트를 통과하는 최소한의 코드 작성
3. **Refactor**: 코드 개선 및 리팩토링

#### TDD 규칙

- 실패하는 테스트 없이 프로덕션 코드를 작성하지 않음
- 테스트가 실패하는 이유를 명확히 확인
- 한 번에 하나의 테스트만 작성
- 테스트 커버리지 최소 80% 유지

### 컴포넌트 작성 규칙

1. 함수형 컴포넌트와 TypeScript 사용
2. Props 인터페이스 명확히 정의
3. 스타일은 StyleSheet.create() 사용
4. 재사용 가능한 컴포넌트는 common 폴더에 배치
5. **컴포넌트 작성 전 테스트 파일(.test.tsx) 먼저 생성**

### 상태 관리

- 로컬 상태: React hooks (useState, useReducer)
- 글로벌 상태: Context API 또는 Zustand
- 서버 상태: React Query (TanStack Query)

### 성능 최적화

- React.memo()를 통한 불필요한 리렌더링 방지
- FlatList 사용 시 keyExtractor 및 getItemLayout 최적화
- 이미지 최적화 및 캐싱 활용

### 테스트 전략

#### 테스트 도구

- **단위 테스트**: Jest
- **컴포넌트 테스트**: React Native Testing Library
- **E2E 테스트**: Detox (선택사항)

#### 테스트 구조

```
components/
├── common/
│   ├── Button.tsx
│   ├── Button.test.tsx      # 테스트 파일은 항상 먼저 작성
│   └── Button.stories.tsx   # 스토리북 (선택사항)
```

#### 테스트 작성 예시

```typescript
// Button.test.tsx
describe("Button", () => {
  it("should render correctly", () => {
    // 테스트 코드
  });

  it("should handle press events", () => {
    // 테스트 코드
  });

  it("should be disabled when loading", () => {
    // 테스트 코드
  });
});
```

#### 테스트 커버리지 목표

- 컴포넌트: 90% 이상
- 유틸리티 함수: 100%
- 커스텀 훅: 85% 이상
- 서비스 레이어: 80% 이상

## 주요 명령어

```bash
# 개발 서버 시작
npm start

# iOS 시뮬레이터 실행
npm run ios

# Android 에뮬레이터 실행
npm run android

# 타입 체크
npm run typecheck

# 린트 실행
npm run lint

# 테스트 실행
npm test

# 빌드
eas build --platform ios
eas build --platform android
```

## 참고 사항

- 토스의 실제 디자인 시스템은 비공개이므로, 공개된 정보와 앱 분석을 바탕으로 재구성
- 지속적으로 토스 앱의 업데이트를 참고하여 디자인 개선
- 접근성(a11y)을 항상 고려하여 개발
- **모든 새로운 기능은 반드시 TDD 방식으로 개발**
- **테스트 없는 코드는 머지하지 않음**
