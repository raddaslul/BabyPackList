# BabyPackList 프로젝트 구조 가이드

**feature + shared** 구조, **Zustand** 상태 관리, **로컬 저장소** (AsyncStorage + SQLite)를 데이터 소스로 하는 BabyPackList 전용 가이드입니다.  
> React Native에서 **SharedPreferences** → **AsyncStorage**, **Room** → **SQLite** 라이브러리 사용.

---

## 0. BabyPackList 현재 상태 및 적용 순서

### 현재 상태 (2025.02 기준)

- React Native 0.83.1 기본 템플릿
- `src/` 폴더 없음, `App.tsx`가 루트에 직접 있음
- Zustand, React Navigation, AsyncStorage, SQLite 미설치
- **API 미사용** → 로컬 저장소(AsyncStorage + SQLite)만 사용

### 적용 체크리스트

- [ ] **1단계**: 패키지 설치
  ```bash
  npm install zustand @react-navigation/native @react-navigation/native-stack react-native-screens @react-native-async-storage/async-storage @op-engineering/op-sqlite
  ```
  - `@react-native-async-storage/async-storage`: SharedPreferences 대체 (키-값 저장)
  - `@op-engineering/op-sqlite`: Room 대체 (로컬 DB)
- [ ] **2단계**: Path Alias 설정 (아래 9.1절 참고)
- [ ] **3단계**: `src/` 폴더 및 하위 구조 생성
- [ ] **4단계**: `App.tsx`에서 RootNavigator 연결

---

## 1. 전체 폴더 구조

```
BabyPackList/
├── src/
│   ├── features/              # 기능 단위
│   │   ├── pack-list/         # 짐 목록 관리 (핵심)
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── screens/
│   │   │   ├── services/      # SQLite + AsyncStorage (Room/SharedPref 대체)
│   │   │   ├── stores/        # (선택) pack-list 전용 스토어
│   │   │   └── types.ts
│   │   ├── trip/              # (선택) 여행/외출 정보
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── screens/
│   │   │   ├── services/
│   │   │   └── types.ts
│   │   └── settings/          # (선택) 설정 화면
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── screens/
│   │       └── types.ts
│   │
│   ├── shared/                # 여러 feature에서 공통 사용
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── stores/
│   │   ├── services/          # dbClient, storageService (SQLite/AsyncStorage)
│   │   ├── utils/
│   │   ├── constants/
│   │   └── types/
│   │
│   ├── navigation/            # 라우팅
│   │   ├── RootNavigator.tsx
│   │   ├── MainNavigator.tsx  # Tab 또는 Stack (홈, 설정 등)
│   │   └── types.ts
│   │
│   └── assets/                # (선택) src 안에 둘 경우
│       ├── images/
│       └── fonts/
│
├── assets/                    # 또는 루트에 유지
│   └── images/
├── App.tsx
├── index.js
└── package.json
```

---

## 1.1 진입점: index.js (루트)

**역할**: React Native 앱의 **최초 진입점(entry point)**. 앱이 실행될 때 가장 먼저 로드되는 파일이다.

- **AppRegistry.registerComponent**: 네이티브(iOS/Android)에 "이 앱의 루트 컴포넌트는 App이다"라고 등록한다.
- **app.json의 name**: 등록할 컴포넌트 이름으로 사용하며, 네이티브 코드에서 이 이름으로 앱을 부른다.
- **흐름**: `index.js` 로드 → `App.tsx`를 루트로 등록 → 네이티브가 `App`을 마운트 → 이후 화면은 `App` 안에서 라우팅·렌더링.

**수정할 일**: 보통 건드리지 않는다. 루트 컴포넌트를 바꾸고 싶을 때만 `App` 대신 다른 컴포넌트를 등록하면 된다.

---

## 1.2 index.ts (폴더별)

**역할**: 각 폴더의 **진입점 + re-export**. 해당 폴더를 import할 때 `폴더명`만 쓰면 `폴더명/index.ts`가 로드된다.

- **Barrel 파일**: 폴더 안 여러 파일을 한 곳에서 모아서 export → `import { Button, Card } from '@/shared/components'` 처럼 짧게 import 가능.
- **위치**: `shared/components/index.ts`, `shared/hooks/index.ts` 등.
- **index.js와의 차이**: 루트 `index.js`는 **앱 전체**의 진입점, 폴더 안 `index.ts`는 **그 폴더**의 public API 역할만 한다.

---

## 1.3 폴더명·파일명 규칙

### 폴더명

| 위치 | 규칙 | 예시 |
|------|------|------|
| **features/** | 소문자, 단어는 붙이거나 kebab-case | `pack-list`, `trip`, `settings` |
| **features/{feature}/** 하위 | 소문자 | `components`, `hooks`, `screens`, `services`, `stores`, `types` |
| **shared/** 하위 고정 폴더 | 소문자 | `components`, `hooks`, `stores`, `services`, `utils`, `constants`, `types` |
| **components/** 안 (컴포넌트 폴더) | **PascalCase**, 컴포넌트 이름과 동일 | `Button`, `Card`, `MyText` |
| **screens/** | 파일로만 둘 경우 폴더 없이 `HomeScreen.tsx` 등 | — |
| **navigation/** | 소문자 | `navigation` |

- feature 이름은 **소문자**로 통일. 두 단어 이상이면 `user-profile` 처럼 **kebab-case** 권장.
- 컴포넌트 하나당 하나의 폴더를 쓰는 경우, 그 폴더명은 **PascalCase**로 컴포넌트명과 맞춘다.

### 파일명

| 종류 | 규칙 | 예시 |
|------|------|------|
| **React 컴포넌트** | **PascalCase** + `.tsx` | `Button.tsx`, `LoginScreen.tsx`, `HomeHeader.tsx` |
| **훅** | **camelCase**, `use` 접두사 + `.ts` | `useCounter.ts`, `useAuth.ts`, `useThemeStore.ts` |
| **스토어 (Zustand)** | **camelCase**, `use` + `Store` + `.ts` | `useThemeStore.ts`, `useAuthStore.ts` |
| **데이터 서비스** | **camelCase** + `Service` + `.ts` | `packListService.ts`, `storageService.ts` |
| **유틸·상수** | **camelCase** + `.ts` | `formatDate.ts`, `theme.ts`, `api.ts` |
| **타입 정의** | **camelCase** 또는 **PascalCase** + `.ts` | `types.ts`, `common.ts`, `User.ts` |
| **스타일** | 소문자 + `.ts` / `.tsx` | `style.ts`, `styles.ts` |
| **Barrel** | `index.ts` 또는 `index.tsx` | `index.ts` |
| **테스트** | 대상 파일명 + `.test.ts` / `.spec.ts` | `Button.test.tsx`, `useCounter.spec.ts` |

### 공통 원칙

- **한 파일에는 하나의 컴포넌트** (또는 한 가지 역할만). 같은 폴더에 스타일·타입은 별도 파일로 둬도 됨.
- **파일명 = 내보내는 대상 이름**에 맞추기: `Button.tsx` → `export default Button` 또는 `export { Button }`.
- **훅/스토어**는 항상 `use`로 시작 (React 훅 규칙 + 찾기 쉬움).
- **스크린**은 파일명에 `Screen` 접미사: `HomeScreen.tsx`, `LoginScreen.tsx`.
- **Navigator**는 파일명에 `Navigator` 접미사: `RootNavigator.tsx`, `AuthNavigator.tsx`.

### 피하기

- 폴더/파일명에 **공백, 특수문자** 사용 금지.
- 컴포넌트 파일을 **camelCase**로 두지 않기 (예: `button.tsx` 대신 `Button.tsx`).

---

## 2. shared 상세

```
shared/
├── components/
│   ├── Button/
│   │   ├── Button.tsx
│   │   └── style.ts
│   ├── Card/
│   │   └── Card.tsx
│   └── index.ts
│
├── hooks/
│   ├── useCounter.ts
│   └── index.ts
│
├── stores/
│   ├── useThemeStore.ts
│   └── index.ts
│
├── services/                  # 로컬 저장소 공통 레이어 (API 미사용)
│   ├── dbClient.ts            # SQLite 연결 (Room 대체)
│   ├── storageService.ts      # AsyncStorage 래퍼 (SharedPreferences 대체)
│   └── index.ts
│
├── utils/
│   ├── format.ts
│   └── index.ts
│
├── constants/
│   ├── theme.ts
│   ├── storage.ts             # AsyncStorage 키 상수
│   └── index.ts
│
└── types/
    ├── common.ts
    └── index.ts
```

---

## 3. feature 예시 (pack-list) - BabyPackList 핵심

```
features/pack-list/
├── components/
│   ├── PackItem.tsx           # 짐 항목 한 줄
│   └── PackCategoryList.tsx   # 카테고리별 목록
├── hooks/
│   └── usePackList.ts         # 목록 로드/저장, 체크 토글
├── screens/
│   ├── PackListScreen.tsx     # 메인 짐 목록 화면
│   └── AddItemScreen.tsx      # (선택) 항목 추가 화면
├── services/
│   └── packListService.ts     # SQLite + AsyncStorage (Room/SharedPref)
└── types.ts
```

---

## 4. feature 예시 (trip) - BabyPackList 선택

```
features/trip/
├── components/
│   └── TripCard.tsx
├── hooks/
│   └── useTripList.ts
├── screens/
│   └── TripListScreen.tsx
├── services/
│   └── tripService.ts         # SQLite + AsyncStorage
└── types.ts
```

---

## 5. navigation (BabyPackList)

```
navigation/
├── RootNavigator.tsx    # 전체 네비게이션 루트
├── MainNavigator.tsx    # Tab: 짐 목록, 여행, 설정 등
└── types.ts             # React Navigation 타입
```

---

## 6. Zustand 스토어 위치

**`stores/` 폴더는 Zustand 전용이다.** Context, Redux, 기타 전역 상태는 이 폴더에 두지 않고, 전역 상태는 Zustand만 `stores/` 에 둔다.

| 용도 | 위치 | 예시 |
|------|------|------|
| 전역 (앱 전체) | `shared/stores/` | `useThemeStore`, `usePackListStore` |
| feature 전용 | `features/{feature}/stores/` | `usePackListStore` (pack-list만 사용) |

---

## 7. 레이어/의존성 방향

```
screens / components (UI)
    → hooks (로직·상태)
    → stores (Zustand) / services (데이터 접근)
    → shared (공통)
```

- **feature** → **shared** 참조 가능  
- **shared** → **feature** 참조하지 않음  
- **navigation** → **features/screens** 참조  
- **데이터 접근**: 화면/컴포넌트는 **직접 service를 호출하지 않고**, **hooks**를 통해 호출. 훅이 해당 feature의 **services** 또는 **shared/services** 를 사용.

---

## 7.1 로컬 저장소 아키텍처 (API 미사용)

### 데이터 소스 매핑 (Android → React Native)

| Android | React Native | 용도 |
|---------|--------------|------|
| **SharedPreferences** | **AsyncStorage** | 설정값, 최근 사용 데이터 등 간단한 키-값 저장 |
| **Room** | **SQLite** (`@op-engineering/op-sqlite`) | 짐 목록, 여행, 카테고리 등 구조화된 관계형 데이터 |

- 짐 목록·여행 등 CRUD가 필요한 데이터 → **SQLite** (dbClient)
- 테마, 온보딩 완료 여부 등 단순 설정 → **AsyncStorage** (storageService)

### 흐름

```
Screen / Component  →  useXxx (hook)  →  xxxService  →  dbClient / storageService
```

- **화면·컴포넌트**: 훅만 사용 (`usePackList`, `useTripList`). service를 직접 import 하지 않음.
- **훅**: 비즈니스 로직·상태·에러 처리. **같은 feature의 services** 또는 **shared/services** 를 import 해서 호출.
- **services**: 실제 DB/저장소 접근. **shared/services/dbClient** (SQLite) 또는 **storageService** (AsyncStorage) 사용.

### 코드 위치

| 용도 | 위치 | 예시 |
|------|------|------|
| **SQLite 연결·초기화** | `shared/services/dbClient.ts` | DB 열기, 테이블 생성, 마이그레이션 |
| **AsyncStorage 래퍼** | `shared/services/storageService.ts` | get, set, remove (설정값 등) |
| **feature 전용 데이터** | `features/{feature}/services/` | `packListService.ts`, `tripService.ts` |

- **shared/constants/storage.ts**: AsyncStorage 키 상수, 테이블명 등.

### 서비스 파일 규칙

- **파일명**: **camelCase** + `Service` 접미사 + `.ts`  
  - feature 전용: `packListService.ts`, `tripService.ts`  
  - shared 공통: `dbClient.ts`, `storageService.ts`
- **내보내기**: 데이터 접근 함수만 export (예: `getPackList`, `savePackList`, `getItem`). 훅은 **hooks/** 에만 둠.

---

## 8. 적용 시 필요한 패키지

- **Zustand**: `zustand`
- **Navigation**: `@react-navigation/native`, `@react-navigation/native-stack`, `react-native-screens`
- **SharedPreferences 대체**: `@react-native-async-storage/async-storage`
- **Room 대체**: `@op-engineering/op-sqlite` (SQLite)

---

## 9. BabyPackList 적용 방법

### 1단계: src 폴더 구조 생성

```bash
mkdir -p src/features/pack-list/{components,hooks,screens,services}
mkdir -p src/features/trip/{components,hooks,screens,services}
mkdir -p src/shared/{components,hooks,stores,services,utils,constants,types}
mkdir -p src/navigation
```

### 2단계: App.tsx에서 RootNavigator 연결

`App.tsx`에서 `SafeAreaProvider` 안에 `RootNavigator`를 렌더링하도록 변경.

### 3단계: 기존 코드 마이그레이션

- 현재 `App.tsx`의 NewAppScreen 등은 제거하고 `RootNavigator`로 교체.

---

## 9.1 Path Alias 설정 (BabyPackList)

`@/shared`, `@/features` 처럼 import 하려면 아래 설정을 적용한다.

### tsconfig.json

```json
{
  "extends": "@react-native/typescript-config",
  "compilerOptions": {
    "types": ["jest"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/shared/*": ["src/shared/*"],
      "@/features/*": ["src/features/*"],
      "@/navigation/*": ["src/navigation/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["**/node_modules", "**/Pods"]
}
```

### babel.config.js

1. 패키지 설치: `npm install --save-dev babel-plugin-module-resolver`
2. 설정 추가:

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          '@': './src',
        },
      },
    ],
  ],
};
```

### metro.config.js

Path alias는 Babel이 처리하므로 기본 설정으로 동작한다. 별도 수정 불필요.

> Path alias 사용 시 `import { Button } from '@/shared/components'` 형태로 작성 가능.
