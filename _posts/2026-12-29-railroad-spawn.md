---
title: 열 번째 자리에는 왜 몬스터가 안 나왔을까
kind: 개발 노트
description: 앱잼에서 만든 Railroad는 적이 나올 자리를 열 곳 만들고 아홉 곳만 썼다. Unity 6로 옮기며 바꾼 추첨 코드와 그대로 남은 간격 문제를 살펴봤다.
cover: /assets/diary/railroad-spawn.svg
alt: 두 줄의 위치 번호 중 앱잼 버전에서 마지막 9번만 선택에서 빠진 모습
repo: gksmfahd78/railroad-santa-rescue
project: railroad
subject: Unity의 정수 난수와 몬스터 배치
part: 1
tags: [Railroad, 앱잼, Unity, C#, Random.Range, Wasteland Railroad]
---

`생성 + 9`까지 찍혔다. 0번부터 세니까 열 자리가 맞다. 그런데 [앱잼에서 만든 Railroad](/posts/appjam-railroad/)에서는 몇 번을 다시 시작해도 9번에 적이 나오지 않는다. 내가 로그를 찍은 곳은 자리를 만드는 함수였고, 마지막 번호를 빼먹은 곳은 그중 하나를 뽑는 함수였다.

## 나란히 쓴 두 줄에서 위에만 1을 뺐다

객차 안에 [후보를 열 개 만들고](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32), [하나 만들 때마다 번호를 찍었다](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63). 그다음 [적을 배치하는 쪽](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)에서 두 번 뽑는다. 한 번은 위치, 한 번은 몬스터 종류다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

Unity의 `Random.Range`에 정수 두 개를 주면 두 번째 숫자 직전까지만 나온다. 아래 줄처럼 배열 길이를 넘기면 마지막 원소까지 뽑힌다. 위에서는 열 자리의 마지막 번호가 9라고 상한에 9를 넣었다. 뽑을 수 있는 건 0번부터 8번까지였다.

그럼 위에서도 `-1`만 지우면 될까? 9번에는 적이 나올 수 있다. 다만 첫 번째 적이 4번에 나왔을 때 두 번째 적도 4번을 뽑을 수 있다. 첫 번째 추첨이 끝나도 목록은 그대로니까.

<h2 id="experiment">두 번째 적도 4번을 뽑으면</h2>

예를 들어 [바닥 번호가 1인 일반 객차](https://github.com/gksmfahd78/railroad-santa-rescue/blob/31814ddf63a154792812e307529ed57cd54be5e9/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L21-L31)에서는 `rule`이 0이다. 그러면 `Random.Range(1, 2)`의 결과는 1이고, 반복 조건이 `i <= spawnrule`이라 0과 1에서 두 번 배치를 시도한다. 열 자리가 모두 활성화돼 있다고 하자.

<div class="reading-demo" data-lab="spawn"></div>

[Wasteland Railroad로 옮길 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L57-L82)는 활성화된 위치만 `pointBag`에 복사했다. 한 번에 새로 뽑는 적의 수도 후보 수를 넘지 않게 제한했다.

```csharp
int pointIndex = Random.Range(0, pointBag.Count);
GameObject spawnPoint = pointBag[pointIndex];
pointBag.RemoveAt(pointIndex);
```

첫 번째 추첨에서 4번을 꺼내면 목록은 `0, 1, 2, 3, 5, 6, 7, 8, 9`가 된다. 다음 추첨에서 또 인덱스 4가 나와도 그 칸에는 이제 5번이 있다. 마지막 인덱스 8에는 처음에 빠뜨렸던 9번이 남아 있다.

## 번호가 달라도 두 적이 붙어 있을 수 있다

그렇다고 적들이 서로 떨어져서 나올까? [앱잼 때 위치를 만드는 함수](https://github.com/gksmfahd78/railroad-santa-rescue/blob/31814ddf63a154792812e307529ed57cd54be5e9/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)에는 두 위치의 가로 간격이 2보다 작으면 난수를 다시 뽑는 부분이 있다. [Unity 6 버전](https://github.com/gksmfahd78/wasteland-railroad/blob/e06e232b9431141ed62c32a55690fab05f209df8/Assets/_Project/Scripts/Train/MonsterSpawnPoint.cs#L60-L77)에도 남아 있다.

반복문은 `j <= i`까지 돈다. 마지막에는 자기 자신과 비교하니 차이가 언제나 0이다. 새 좌표를 뽑아도 `Add`로 목록 끝에 붙이고, 정작 적이 나올 자리는 여전히 `TrainsRandNumX[i]`로 만든다. 4번과 5번의 좌표가 1.0과 1.2였다면 두 자리는 고작 0.2유닛 차이다.

처음 정한 크기부터 다시 계산해 봤다. [객차 중심에서 양쪽으로 잡은 거리](https://github.com/gksmfahd78/wasteland-railroad/blob/e06e232b9431141ed62c32a55690fab05f209df8/Assets/_Project/Scripts/Train/MonsterSpawnPoint.cs#L25-L32)는 `13 / 2`다. 정수끼리 나눠서 한쪽에 6씩, 전부 12유닛이다. 열 자리를 한 줄에 2유닛씩 띄우려면 사이가 아홉 군데니 18유닛이 필요하다. 아무리 다시 뽑아도 자리가 모자란다.

지금 다시 손본다면 그 칸에 실제로 등장할 적 수부터 정하겠다. 두 마리만 나올 칸이라면 첫 자리를 뽑은 다음 거기서 2유닛 안에 있는 후보들을 빼고 두 번째를 고르면 된다. 후보가 하나도 남지 않는 경우까지 테스트에 넣고 싶다. 이번에는 로그에도 뽑은 번호와 좌표를 나란히 찍어 둘 생각이다.
