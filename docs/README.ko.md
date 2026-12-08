# GitHub Contribution City

![기여 도시 미리 보기](./contribution-city-preview.png)

[English](../README.md) | [한국어](README.ko.md)

---

## 개요

GitHub 프로필 기여 캘린더의 최근 7일을 아이소메트릭 도시로 그립니다. 각 표지판에는 해당 날짜의 잔디와 같은 기여 수를 표시하고, 기여 수가 많을수록 큰 건물을 배치합니다.

<br>

## 건물 종류

| 기여 수 | 건물 | 미리보기 |
|---------|------|----------|
| 0 | 건물 없음 | - |
| 1-3 | 랜턴 (Xsmall.svg) | ![Xsmall](../assets/Xsmall.svg) |
| 4-6 | 파란 집 (Small.svg) | ![Small](../assets/Small.svg) |
| 7-9 | 맨션 (Middle.svg) | ![Middle](../assets/Middle.svg) |
| 10+ | 빨간 타워 (Big.svg) | ![Big](../assets/Big.svg) |

<br>

## GitHub 프로필에 도시 추가하기

### 1. 프로젝트 포크하기

이 저장소를 본인의 GitHub 계정으로 포크하세요.

### 2. 토큰 발급하고 등록하기

1. **내 GitHub 계정 설정**에서 **Developer settings → Personal access tokens → Tokens (classic)**로 이동해 토큰을 발급하고 복사하세요.
2. **포크한 저장소의 Settings**에서 **Secrets and variables → Actions → New repository secret**을 선택하세요. 이름에는 `PAT_TOKEN`, 값에는 복사한 토큰을 입력하세요.

### 3. 예약 갱신 켜기

포크에서 **Actions → Generate Contribution City**를 열고 비활성 상태라면 **Enable workflow**를 누르세요. 매시 정각에 갱신이 예약됩니다. 바로 갱신하려면 **Run workflow**를 누르세요. 첫 실행이 성공하면 포크에 `contribution-city.svg`가 생깁니다.

### 4. 프로필 README에 이미지 붙이기

공개 저장소 `내아이디/내아이디`의 `README.md`에 아래 한 줄을 추가하세요. `YOUR_USERNAME`은 GitHub 아이디, `YOUR_FORK`는 포크한 저장소 이름으로 바꾸세요. [GitHub 프로필 README 안내](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme)

```md
![Contribution City](https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_FORK/HEAD/contribution-city.svg)
```

### 아이스크림 테마

포크할 때 **Copy the main branch only**를 해제하면 `theme/icecream`도 복사됩니다. 워크플로는 기본 브랜치에서 아이스크림 에셋을 읽고 `theme/icecream`에 SVG를 게시합니다. 예약 실행이나 수동 실행 한 번으로 두 이미지가 갱신됩니다. [GitHub 포크 안내](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo#forking-a-repository)

![아이스크림 도시 미리 보기](./icecream-preview.png)

```md
![Icecream Contribution City](https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_FORK/refs/heads/theme/icecream/contribution-city.svg)
```

## 로컬 미리 보기와 테스트

로컬에서 예시 데이터로 미리 보려면 `node generate-city.js --demo`를 실행하세요.

`node --test`는 최근 7일의 표지판 숫자가 캘린더와 일치하고 API 조회가 실패해도 기존 SVG가 유지되는지 검사합니다.

## 프로젝트 구조

```
your-repo/
├── .github/
│   └── workflows/
│       └── contribution-city.yml
├── assets/
│   ├── font/
│   │   └── Galmuri11.ttf
│   ├── Base.svg
│   ├── Xsmall.svg, Small.svg, Middle.svg, Big.svg
│   ├── MON.svg ~ SUN.svg
│   └── 0.svg ~ 9.svg
├── generate-city.js
├── docs/
│   └── README.ko.md
└── README.md
```

## 생성 스크립트 환경 변수

| 변수 | 필수 | 설명 |
|------|------|------|
| `GITHUB_TOKEN` | 예 | 기여 캘린더 조회 토큰. 워크플로는 저장소의 `PAT_TOKEN` 시크릿에서 읽습니다 |
| `GITHUB_USERNAME` | 예 | 조회할 GitHub 사용자 이름. 워크플로는 도시를 게시하는 저장소의 소유자를 사용합니다 |
| `CITY_THEME_ASSETS_DIR` | 아니요 | 배경·건물·표지판 폴더. 기본값은 `assets/` |
| `CITY_OUTPUT_PATH` | 아니요 | SVG 저장 경로. 기본값은 생성 스크립트와 같은 폴더의 `contribution-city.svg` |

## 참고

이 프로젝트는 [github-profile-3d-contrib](https://github.com/yoshi389111/github-profile-3d-contrib) (by yoshi389111)에서 많은 영감을 받았습니다.

## 라이선스

MIT License

## 사용 폰트

- [Galmuri11](https://github.com/quiple/galmuri) by quiple
