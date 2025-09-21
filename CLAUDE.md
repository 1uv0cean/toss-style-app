# Toss Style Mobile App

## 프로젝트 개요
이 프로젝트는 Toss의 UI/UX 철학을 따르는 React Native (Expo) 모바일 애플리케이션입니다.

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
  primary: '#3182F6',      // Toss Blue
  primaryLight: '#4593FC',
  primaryDark: '#1B64DA',

  // Grayscale
  gray900: '#191F28',      // 타이틀
  gray800: '#333D4B',      // 본문
  gray700: '#4E5968',
  gray600: '#6B7684',
  gray500: '#8B95A1',
  gray400: '#B0B8C1',
  gray300: '#D1D6DB',
  gray200: '#E5E8EB',
  gray100: '#F2F4F6',
  gray50: '#F9FAFB',
  white: '#FFFFFF',

  // Semantic
  success: '#00C896',
  warning: '#FFB800',
  error: '#FF5847',
  info: '#3182F6',

  // Background
  background: '#FFFFFF',
  backgroundSecondary: '#F9FAFB',
};
```

#### 타이포그래피 (Typography)
```javascript
const typography = {
  // Heading
  h1: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
  h2: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  h3: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  h4: { fontSize: 18, lineHeight: 26, fontWeight: '600' },

  // Body
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' },

  // Caption
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  captionSmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' },

  // Button
  button: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  buttonSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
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
describe('Button', () => {
  it('should render correctly', () => {
    // 테스트 코드
  });

  it('should handle press events', () => {
    // 테스트 코드
  });

  it('should be disabled when loading', () => {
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