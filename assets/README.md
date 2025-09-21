# Assets

이 폴더에는 다음과 같은 이미지 파일들이 필요합니다:

## 필수 파일
- `icon.png` - 1024x1024 앱 아이콘
- `splash.png` - 1284x2778 스플래시 스크린
- `adaptive-icon.png` - 1024x1024 안드로이드 adaptive icon
- `favicon.png` - 48x48 웹 favicon

## 권장 사양
- 모든 이미지는 PNG 포맷
- 배경은 투명하거나 흰색
- 토스 블루(#3182F6) 색상을 주요 색상으로 사용

## 임시 생성
개발 중에는 Expo의 기본 아이콘을 사용하거나, 다음 명령어로 생성할 수 있습니다:
```bash
npx create-expo-app --template blank-typescript temp-app
```
그 다음 temp-app/assets 폴더의 이미지들을 복사해서 사용하세요.