# 박현진 · 이미라 모바일 청첩장

빌드 과정 없이 바로 실행되고 GitHub Pages에 그대로 배포할 수 있는 모바일 청첩장입니다.

## 로컬에서 보기

프로젝트 폴더에서 아래 명령을 실행한 뒤 `http://localhost:4173`으로 접속합니다.

```powershell
python -m http.server 4173
```

## 포함된 기능

- 모바일 우선 반응형 디자인
- MaruBuri 5종 굵기를 사용한 로컬 웹폰트
- 은은한 스크롤 등장/패럴랙스/꽃잎 모션
- 별도 음원 파일이 필요 없는 생성형 배경음악
- 결혼식 카운트다운과 캘린더 파일 저장
- 상세 벡터 약도와 모바일 네이버 지도 앱 딥링크·카카오맵 연결
- RSVP 모달과 방명록
- Web Share API 및 주소 복사

현재 RSVP와 방명록은 시안 확인용으로 해당 브라우저에 저장됩니다. 실제 하객 데이터 공유에는 Firebase Firestore 연결이 필요합니다. 연결 코드는 이미 포함되어 있습니다.

## 배경음악 교체

합법적으로 보유한 `Brian Crain - Butterfly Waltz` 음원 파일을 `assets/bgm.mp3`로 넣으면 해당 곡을 반복 재생합니다. 파일이 없거나 재생하지 못하면 기존 생성형 배경음악이 자동으로 재생됩니다. 음악은 초대장 열기 버튼을 누른 뒤 시작되며 모바일 브라우저의 자동재생 제한을 따릅니다.

## Firebase 연결

1. Firebase Console에서 프로젝트와 웹 앱을 만듭니다.
2. Firestore Database를 생성합니다.
3. `firebase-config.js`의 예시를 실제 `apiKey`, `projectId`로 교체합니다.
4. Firebase CLI에서 `firebase deploy --only firestore:rules`를 실행해 포함된 보안 규칙을 배포합니다.

연결 후 방명록은 모든 하객에게 공개되고 RSVP는 생성만 가능하며 공개 조회는 차단됩니다. 공개 쓰기 폼이므로 최종 배포 전 Firebase App Check를 추가하면 스팸 방어에 더 좋습니다.

## GitHub Pages 배포

이 폴더 전체를 GitHub 저장소에 올리고 저장소의 **Settings → Pages → Deploy from a branch**에서 `main` 브랜치의 `/ (root)`를 선택하면 됩니다.

## 교체할 정보

- 실제 웨딩 사진: `assets/hero-hands-v1.png` 또는 CSS의 사진 경로
- 지도 및 장소: `index.html`의 `LOCATION` 섹션
- 문구/가족 정보: `index.html`의 `INVITATION` 섹션
- Firebase 설정: `firebase-config.js`
