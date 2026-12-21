---
title: 화물칸을 되찾는 45초
kind: 프로젝트
description: Wasteland Railroad에서 마지막 적을 잡는 순간까지 봉인 하나를 남겨 두면 어떻게 될까요?
cover: /assets/diary/cargo.webp
alt: 황야를 가로지르는 열차에서 자물쇠가 달린 두 상자를 마주한 검은 고양이
repo: gksmfahd78/wasteland-railroad
tags:
- Wasteland Railroad
- Unity 6
- C#
- 게임 개발
date_label: 커밋일
written: '2026-12-21'
---

화물칸에 들어간 지 40초 만에 마지막 적을 쓰러뜨렸다고 해 볼게요. 화물 봉인 두 곳 중 한 곳만 풀어 둔 상태입니다. 두 번째 봉인을 푸는 데 6초가 더 걸렸다면 신속 확보 보너스를 받을 수 있을까요?

Wasteland Railroad에서 화물칸의 [신속 확보 기준은 45초](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826)입니다. 그 안에 적을 다 잡고 두 봉인을 풀면 탄약과 점수를 더 받습니다. 이 경우 객차를 되찾은 시점은 46초입니다. 강화는 고를 수 있지만 신속 확보 보너스는 놓칩니다.

## 봉인 하나를 풀면 바로 탄약을 주는 이유

[앱잼에서 만들었던 열차](/posts/appjam-railroad/)를 황야의 보급열차로 바꾸면서 몇몇 객차에 전투 중에도 할 수 있는 일을 넣었습니다. 정비칸에서는 망가진 설비를 고치고, 조리칸에서는 전투 식량을 만듭니다. 화물칸에서는 양쪽으로 떨어진 봉인 두 곳을 풀어야 합니다.

[봉인을 처리하는 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)에서는 보안관 근처에서 아직 풀지 않은 봉인을 찾습니다. 남은 봉인을 하나 풀면 그 자리에서 탄약을 보충합니다. 같은 자리에 서서 버튼을 두 번 눌러도 두 번째 봉인까지 풀리지는 않습니다.

탄약을 받는 순간이 중요합니다. 적을 전부 잡고 나서야 탄약을 준다면 지금 총알이 떨어진 보안관에게는 아무 도움이 안 됩니다. 봉인 하나를 먼저 풀면 거기서 얻은 탄약으로 남은 적과 싸울 수 있습니다.

## 남은 적이 0이어도 전투가 끝났을까?

[적을 배치하는 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L48)는 시작하고 0.4초를 기다렸다가 적을 만듭니다. 그 사이에도 남은 적은 0입니다. 숫자만 봐서는 전투가 끝난 건지 아직 첫 적이 등장하기 전인지 알 수 없습니다.

그래서 [객차를 확보했는지 판단할 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)는 적 배치가 끝났는지부터 확인합니다. 그다음에는 남은 적과 작업을 함께 셉니다. 봉인부터 다 풀었다면 전투를 이어 가고, 적부터 모두 잡았다면 남은 봉인을 찾아야 합니다.

처음 상황으로 돌아가 볼까요? 똑같이 40초에 마지막 적을 잡더라도, 싸우는 도중에 양쪽 봉인을 모두 풀어 뒀다면 이번에는 보너스까지 받습니다.
