---
title: "XOR 실습에서 네 번 다 틀렸는데 loss가 0.25였다"
kind: 개발 노트
description: "예전에 쓴 코드에 error와 errors가 나란히 있다. 이름에 s까지 붙여 놓고 마지막 오차 하나만 저장하고 있었다."
cover: /assets/diary/ajoucli.webp
alt: 밤하늘이 보이는 책상 위 레트로 컴퓨터와 잠든 고양이
repo: gksmfahd78/deep-learning-study
tags:
- Python
- NumPy
- XOR
- 퍼셉트론
date: 2026-12-21 16:52:49 +0900
series: 직접 해 보는 코드 실험
---

2021년에 짠 [XOR 실습 코드](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/perceptron_xor.py#L4-L15)를 돌려 보니 마지막 줄에 `loss`가 0.25로 찍혔다. 네 문제 중에 하나 틀렸다는 뜻으로 읽기 딱 좋은 숫자다. 실제로는 네 개를 다 틀렸다.

내가 [퍼셉트론 학습 코드](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L14-L29)에 오답을 기록해 둔 부분이다.

```python
error = p - target
errors = p - target
trials += abs(error[0])
```

`error`와 `errors`에 같은 값을 넣었다. 이름에 s까지 붙여 놓고 매번 덮어썼다. 그래서 마지막으로 틀린 문제의 오차만 남고, 오답 수는 `trials` 쪽에 쌓였다.

XOR은 두 값이 다를 때만 1이다. 입력을 `00, 01, 10, 11` 순으로 주면 정답은 `0, 1, 1, 0`이고, 이번에 나온 오차는 차례로 `+1, −1, −1, +1`이었다. 그러니 출력할 때 쓴 `errors / trials`는 마지막 오차 `+1`을 오답 수 4로 나눈 값이다. 딱 한 번만 틀리고 그 오차가 +1이었다면 오히려 1이 찍혔을 거다.

`errors`에 빠뜨린 듯한 `+` 하나를 붙여 봐도 답이 안 나온다. 네 오차를 합하면 `+1 − 1 − 1 + 1 = 0`. 오답률은 이미 세어 둔 `trials`를 입력 개수로 나누면 된다. 이번에는 4 ÷ 4, 즉 100%다.

## 학습 직후 다시 풀면 두 개는 맞는다

학습이 끝나자마자 같은 네 문제를 다시 줬더니 `01`과 `11`을 맞혔다.

[학습 중](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L4-L29)에는 하나 틀릴 때마다 가중치와 편향을 바로 고친다. 첫 문제에서 틀린 게 두 번째 답에 영향을 준다. 학습을 마치고 [`predict`](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L32-L36)만 호출할 때는 네 문제를 다 풀 때까지 그대로다.

<div class="reading-demo" data-lab="xor"></div>

차이가 생기는 첫 입력은 `01`이다. 학습할 때는 바로 앞의 `00`을 틀려서 편향이 0.1 내려간 상태다. 그 0.1 때문에 점수가 약 −0.0250이 돼 0을 내놓는다. 반면 마지막까지 학습하고 나면 편향은 원래 값으로 돌아온다. 똑같은 `01`에 +0.07502가 나와 1을 맞힌다.

<details markdown="1">
<summary>20번째 에포크에서 가중치가 제자리로 돌아오는 계산</summary>

NumPy 1.26.4에서 모델을 만들기 직전에 `np.random.seed(0)`을 넣었다. 원래는 초기 가중치를 무작위로 뽑는다. 학습률은 0.1, 총 20에포크다. 코드가 0부터 세서 마지막 로그에는 `Epoch 19/20`으로 나온다.

마지막 에포크가 시작할 때 두 가중치는 약 −0.15263, −0.01705이고 편향은 +0.09207이다. 입력에 각각의 가중치를 곱해 더한 뒤 편향을 더한다. 점수가 0보다 크면 1, 0 이하면 0이다.

| 입력 | 예측 직전 점수 | 예측 | 정답 | 오차 |
| --- | ---: | ---: | ---: | ---: |
| 00 | +0.0921 | 1 | 0 | +1 |
| 01 | −0.0250 | 0 | 1 | −1 |
| 10 | −0.0606 | 0 | 1 | −1 |
| 11 | +0.2224 | 1 | 0 | +1 |

`00`에서 두 가중치는 그대로고 편향만 −0.00793으로 바뀐다. 다음 입력 `01`에선 두 번째 가중치와 편향을 더하므로 `−0.01705 − 0.00793 ≈ −0.0250`이다.

편향의 변화량은 차례로 `−0.1, +0.1, +0.1, −0.1`이다. 첫 번째 가중치는 `10`에서, 두 번째는 `01`에서 올렸다가 마지막 `11`에서 둘 다 내린다. 네 문제를 다 풀고 나면 세 값이 전부 처음과 같다.

그 값으로 다시 풀면 `01`의 점수는 `−0.01705 + 0.09207 = +0.07502`다. `11`은 두 가중치와 편향을 더해 약 −0.0776이 나오니 이번에는 0을 맞힌다.

</details>

## 실습 두 개를 비교할 때 쓸 숫자

같은 폴더에 [은닉층 하나를 둔 신경망 실습](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/nn_xor.py#L4-L13)도 있다. 이쪽 로그에서 `loss`는 [오차 제곱합의 절반](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/neuralnetwork.py#L71-L76)이다. 두 로그를 옆에 놓고 봐서는 어느 쪽이 몇 개를 맞혔는지 알 수 없다.

그래서 퍼셉트론의 마지막 에포크에서 틀린 비율과 학습을 마친 모델로 다시 풀었을 때 맞힌 비율을 따로 구했다. `model`은 학습을 끝낸 퍼셉트론이다.

```python
online_error_rate = trials / len(X)
fixed_accuracy = np.mean([model.predict(x) == t[0] for x, t in zip(X, y)])
```

신경망은 난수 시드를 다시 0으로 두고 학습률 0.5로 2만 에포크를 돌렸다. 출력은 `0.0058, 0.9876, 0.9919, 0.0144`. 0.5에서 자르면 `0, 1, 1, 0`이다.

학습에 쓴 네 문제를 그대로 다시 줬을 때 퍼셉트론은 2개, 신경망은 4개를 맞혔다.
