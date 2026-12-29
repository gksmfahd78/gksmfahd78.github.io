---
title: "원스휴먼 거래 채팅의 ‘후기 작성하기’ 버튼"
kind: 개발 노트
description: "후기를 쓴 뒤에 예전 조회 결과가 오면 사라진 버튼이 다시 뜰 수 있다. 같은 거래를 두 창에서 열어 놓고 한쪽에서만 후기를 쓰는 경우다."
cover: /assets/diary/memetics.webp
alt: 숲속 책상 위의 그림 노트를 돋보기로 살피는 고양이
repo: gksmfahd78/oncehuman-memeticnote
tags:
- React
- 비동기
- 채팅
- Once Human
date: 2026-12-21 16:52:48 +0900
series: 직접 해 보는 코드 실험
---

[Once Human 메메틱 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)에서 거래를 마치면 채팅 입력칸 위에 [‘후기 작성하기’](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L507-L519)가 뜬다. 상대방이 먼저 후기를 써도 내 버튼은 그대로다. 내가 써야 사라진다.

같은 거래를 보고 있는 동안에는 후기를 썼다는 표시를 한 번만 바꾸게 했다. 내 후기가 있다고 확인한 뒤엔 서버에서 ‘미작성’(`false`)이 돌아와도 무시한다.

```jsx
setHasReviewed(prev => {
  if (prev) return true;
  return reviewed;
});
```

## 채팅창을 두 개 열어 놓고 같은 거래를 보면

왼쪽 창에선 거래 내역을 열어 두고 오른쪽 창에서 후기를 쓴다고 하자. 왼쪽에 메시지가 하나도 안 와도 3초 뒤엔 같은 거래의 후기를 한 번 더 조회할 수 있다.

[채팅창을 열 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L273-L290) 이미 거래가 끝났으면 메시지와 함께 후기를 요청한다. 대화 도중에 거래를 마치는 경우도 있어서 [3초마다 새 메시지를 받을 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L78-L98)도 응답에 거래 상태가 오면 확인한다. 거래가 끝났고 아직 내 후기를 확인하지 못했으면 여기서도 후기 요청을 보낸다.

두 응답의 도착 순서를 바꿔 보려고 다음처럼 시간을 잡았다. 두 창 모두 같은 계정이다.

| 시각 | 왼쪽 창 | 오른쪽 창 |
| --- | --- | --- |
| 0초 | 첫 조회 A. 아직 후기가 없다. | |
| 1초 | | 후기 등록 |
| 3초 | 메시지를 갱신하며 다시 조회한다(B). | |
| 3.2초 | B 도착. 버튼이 사라진다. | |
| 4초 | A 도착. 후기를 쓰기 전의 응답이다. | |

[서버가 내 후기를 찾은 시점](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/reviews.js#L246-L257)은 각각 0초와 3초다. React에서 매번 `setHasReviewed(reviewed)`로 덮어쓰면 3.2초에 사라진 버튼이 0.8초 만에 되살아난다.

<div class="reading-demo" data-lab="reviews"></div>

B를 받았을 때 `reviewCheckDoneRef.current`에도 완료 표시를 남긴다. 덕분에 6초째에는 또 조회할 필요가 없다. 이미 보낸 A는 어차피 돌아오니까 [화면에 반영할 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L56-L76)도 한 번 더 걸렀다. 맨 위 코드에서 `if (prev) return true`가 하는 일이다.

## 거래 17에서 18로 옮겨 간 직후라면

같은 거래 안에서는 이렇게 처리해도 되지만 [다른 대화를 고르면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/Chats.jsx#L223-L240) `ChatBox`에 넘어오는 거래 번호가 바뀐다. 거래 17에서 후기를 썼어도 18에서는 새로 쓸 수 있어야 한다.

아직 확인하지 못한 경우가 하나 있다. 18을 열고 두 값을 초기화한 다음, 18의 ‘미작성’이 먼저 오고 17의 ‘작성 완료’가 뒤늦게 오면 어떻게 될까. 앞에서 넣은 조건만으로는 어느 거래에 달린 후기인지 구별할 수 없다.

이 경우엔 17의 응답이 도착한 뒤에도 18의 후기 버튼이 남아 있어야 한다. 수정한다면 요청을 보낼 때 거래 번호와 작성자 번호를 함께 기억해 두고, 둘 중 하나라도 바뀌면 상태를 초기화하겠다. 응답도 지금 보고 있는 거래와 작성자가 둘 다 일치할 때만 받으면 된다.
