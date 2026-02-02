# BabyPackList 설치 파일 만들기

다른 사람이 앱을 설치할 수 있게 하려면 **Android**와 **iOS**를 각각 빌드해야 합니다.

---

## Android

### 1) 디버그 APK (테스트용, 빠르게 공유)

- **용도**: 개발/테스트용. 서명이 디버그 키라서 보안상 “설치만 해보기”용으로만 쓰는 것이 좋습니다.
- **방법** (프로젝트 루트에서):

```bash
cd android
./gradlew assembleDebug
```

- **결과물**: `android/app/build/outputs/apk/debug/app-debug.apk`
- 이 `.apk` 파일을 전달하면, 받는 사람은 “알 수 없는 출처” 설치 허용 후 APK를 열어 설치할 수 있습니다.

### 2) 릴리스 APK (실제 배포용)

- **용도**: 다른 사람에게 “설치용 파일 하나”로 줄 때 권장. 서명 키로 서명된 정식 빌드입니다.
- **필요한 것**:
  - **릴리스용 keystore** (키 저장소 파일 + 비밀번호 등)
  - `android/app/build.gradle`에 `signingConfigs` 설정

**1) keystore 생성 (한 번만):**

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore babypacklist-release.keystore -alias babypacklist -keyalg RSA -keysize 2048 -validity 10000
```

- 생성된 `babypacklist-release.keystore`와 비밀번호, alias를 안전하게 보관하세요.

**2) `android/gradle.properties`에 추가 (비밀번호는 실제 값으로 교체):**

```properties
MYAPP_RELEASE_STORE_FILE=babypacklist-release.keystore
MYAPP_RELEASE_KEY_ALIAS=babypacklist
MYAPP_RELEASE_STORE_PASSWORD=비밀번호
MYAPP_RELEASE_KEY_PASSWORD=비밀번호
```

**3) `android/app/build.gradle`의 `android { ... }` 안에 서명 설정 추가:**

```groovy
signingConfigs {
    release {
        if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
            storeFile file(MYAPP_RELEASE_STORE_FILE)
            storePassword MYAPP_RELEASE_STORE_PASSWORD
            keyAlias MYAPP_RELEASE_KEY_ALIAS
            keyPassword MYAPP_RELEASE_KEY_PASSWORD
        }
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        // ... 기존 minifyEnabled 등
    }
}
```

**4) 릴리스 APK 빌드:**

```bash
cd android
./gradlew assembleRelease
```

- **결과물**: `android/app/build/outputs/apk/release/app-release.apk`
- 이 APK를 다른 사람에게 주면, “알 수 없는 출처” 허용 후 설치 가능합니다.

### 3) Google Play에 올리려면

- **AAB(Android App Bundle)** 가 필요합니다.

```bash
cd android
./gradlew bundleRelease
```

- 결과물: `android/app/build/outputs/bundle/release/app-release.aab`
- Play Console에 이 `.aab` 파일을 업로드해 배포합니다.

---

## iOS

- **Mac + Xcode** 가 필요합니다.
- **Apple Developer 계정** (유료)이 필요합니다.

### 1) TestFlight (권장)

- App Store에 올리지 않고도, “초대된 사람”만 설치할 수 있게 할 수 있습니다.
- Xcode에서 **Archive** → **Distribute App** → **TestFlight & App Store** 또는 **TestFlight** 선택 후 업로드.
- Apple Developer 사이트/App Store Connect에서 테스터 이메일 추가 후 초대 링크를 보내면, 그 링크로 앱을 설치할 수 있습니다.

### 2) Ad Hoc (기기 등록 필요)

- 설치할 **iPhone/iPad 기기를 Apple Developer에 등록**해야 합니다.
- Xcode에서 Archive → **Ad Hoc**으로 내보내면 `.ipa` 파일이 생성됩니다.
- 해당 기기에서만 설치 가능하고, 등록된 기기 수 제한이 있습니다.

### 3) App Store

- 정식 출시 시 Archive → **App Store**로 제출하면 됩니다.

---

## 요약

| 목적 | Android | iOS |
|------|--------|-----|
| “파일 하나 받아서 설치” (테스트) | `app-debug.apk` (디버그) 또는 `app-release.apk` (서명 후) | TestFlight 링크 또는 Ad Hoc `.ipa` |
| 스토어 배포 | Play Console에 `app-release.aab` 업로드 | App Store Connect에 제출 |

- **Android**: 다른 사람에게 **설치 가능한 파일**로 주려면 **APK** (`app-debug.apk` 또는 `app-release.apk`)를 빌드해서 전달하면 됩니다.
- **iOS**: “설치 파일 하나”보다는 **TestFlight 링크**로 초대하는 방식이 가장 쉽고, Ad Hoc은 기기 등록이 필요합니다.
