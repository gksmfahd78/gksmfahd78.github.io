---
title: 거래 후기 안내가 늦은 응답 때문에 다시 뜨는 걸 막는 법
kind: 개발 노트
description: Once Human 기록장에서는 채팅을 3초마다 갱신합니다. 후기를 이미 쓴 거래라면 그때마다 작성 여부를 확인할 필요가 없습니다.
cover: /assets/diary/memetics.webp
alt: 숲속 책상 위의 그림 노트를 돋보기로 살피는 고양이
repo: gksmfahd78/oncehuman-memeticnote
tags:
- React
- 비동기
- 채팅
- Once Human
date: 2026-12-21 16:52:48 +0900
series: 코드를 다시 읽다
---

[Once Human 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)의 거래 채팅창은 **같은 거래에서 내가 후기를 썼다고 한 번 확인하면, 뒤늦게 ‘미작성’이라는 답이 와도 안내를 다시 띄우지 않습니다.** 먼저 보낸 요청이 나중에 도착할 수 있어서입니다.

이 동작을 맡은 변수는 `hasReviewed`입니다. 그 바로 아래에서 `reviewCheckDoneRef`에도 똑같이 참을 저장합니다. 왜 같은 답을 두 군데에 적어 둘까요?

## 채팅창이 내 후기를 확인하는 시점

거래가 끝나면 메시지 입력칸 위에 [후기 작성 안내](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L507-L519)가 뜹니다. 거래 상대가 먼저 후기를 썼더라도 내가 아직 쓰지 않았다면 안내는 남아 있어야 합니다. 그래서 [서버는 거래 번호와 작성자 번호](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/reviews.js#L246-L257)를 함께 조회합니다.

[채팅창을 열면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L273-L290) 메시지를 불러옵니다. 처음부터 완료된 거래라면 이때 후기 여부도 따로 확인합니다. 이후 3초마다 반복하는 일은 메시지 조회입니다.

메시지 응답에는 거래 상태가 함께 올 수 있습니다. [거래 상태가 완료로 표시되고 내 후기를 아직 확인하지 못했을 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L78-L98), 채팅창은 서버에 후기 여부를 다시 묻습니다. 앞서 물어본 답을 기다리는 중에도 다음 메시지가 도착하면 두 번째 요청이 나갈 수 있죠.

## 0초에 맞았던 답이 4초에는 틀린다

같은 계정으로 한쪽 창에는 채팅을, 다른 창에는 후기 작성 화면을 열었다고 가정했습니다. 다음은 두 요청의 순서를 설명하려고 정한 시각입니다.

| 경과 시간 | 채팅창과 서버에서 일어난 일 |
| --- | --- |
| 0초 | 완료된 거래의 후기를 조회합니다. 서버는 아직 후기가 없다고 확인했지만 응답 A가 늦어집니다. |
| 1초 | 다른 창에서 후기를 등록합니다. |
| 3초 | 새 메시지를 확인한 채팅창이 후기를 다시 조회합니다. |
| 3.2초 | 응답 B가 먼저 도착합니다. 후기가 있으니 안내가 사라집니다. |
| 4초 | 응답 A가 도착합니다. 여기에는 후기가 없다고 적혀 있습니다. |

마지막 응답을 그대로 화면에 반영하는 코드였다면, 안내가 사라지고 0.8초 뒤에 다시 나타났을 겁니다. A가 담고 있는 건 등록하기 전의 기록이니까요. 실제 채팅창은 이 마지막 단계에서 앞서 확인한 값을 한 번 더 봅니다.

## 이미 보낸 요청과 다음에 보낼 요청

[응답을 처리하는 함수](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L56-L76)에서 화면을 바꾸는 부분만 옮겼습니다. `reviewed`는 방금 도착한 답이고, `prev`는 앞서 화면에 반영한 값입니다.

```jsx
setHasReviewed(prev => {
  if (prev) return true;
  return reviewed;
});
```

3.2초에 B가 도착하면서 `hasReviewed`가 참이 됩니다. 4초에 A를 처리할 때는 첫 번째 조건에서 곧장 참을 반환합니다. A가 가져온 거짓 값까지 내려가지 않죠. 아래에서 A와 B의 순서를 바꿔 보면, 둘 중 어느 쪽이 마지막에 왔는지가 화면에 영향을 주는 경우를 확인할 수 있습니다.

<div class="reading-demo" data-lab="reviews"></div>

그럼 6초에 채팅창이 다음 메시지를 불러오면 어떻게 될까요? 여기서 두 번째 변수인 `reviewCheckDoneRef.current`를 씁니다. B가 도착했을 때 이 값도 참으로 바뀌었으므로 메시지만 가져오고 후기 조회는 건너뜁니다.

이 변수만으로는 이미 출발한 A를 취소할 수 없습니다. 반대로 화면 상태만 기억하면 안내는 계속 숨겨지지만 거래가 완료됐다는 응답을 받을 때마다 같은 후기를 또 조회합니다. 그래서 이미 보낸 요청은 `hasReviewed`로 처리하고, 다음 조회는 `reviewCheckDoneRef`로 막습니다.

## 거래 17에서 18로 옮겨 가면

앞의 규칙에는 전제가 있습니다. 같은 사람이 **같은 거래**를 보고 있어야 합니다. 거래 17에서 후기를 썼다고 해서 18의 작성 안내까지 사라져서는 곤란합니다.

[채팅 목록](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/Chats.jsx#L223-L240)에서 대화를 바꾸면 선택한 거래 번호가 `ChatBox`로 전달됩니다. 이때를 따로 시험해 보고 싶습니다. 17에서 보낸 ‘작성 완료’ 응답을 잠시 붙들어 두고, 아직 후기를 쓰지 않은 18을 연 뒤에야 그 응답을 보내는 겁니다.

이 경우 기대하는 화면은 앞의 예와 정반대입니다. **18의 작성 안내가 계속 보여야 합니다.** 만약 17의 응답 때문에 안내가 사라진다면 거래와 작성자가 바뀔 때 상태를 새로 만들고, 도착한 응답이 지금 보고 있는 거래에 속하는지도 확인하겠습니다.
