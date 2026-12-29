---
title: 예전 XOR 실습 코드에서 잘못 찍고 있던 loss
kind: 개발 노트
description: 퍼셉트론이 네 번 다 틀렸는데 로그에는 0.25가 찍혔다. 내가 나눗셈에 쓴 두 변수 중 한쪽에 마지막 오차만 남아 있었다.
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

2021년에 [퍼셉트론으로 XOR을 풀던 코드](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/perceptron_xor.py#L4-L15)를 다시 돌렸다. 마지막 에포크에서 네 문제를 전부 틀렸는데 로그에는 `loss`가 0.25로 찍혔다. 그 뒤에 같은 입력을 그대로 넣어 보니 이번엔 두 문제를 맞혔다.

우선 0.25는 내가 잘못 계산한 값이다. [학습 코드](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L14-L29)에서 예측이 틀리면 이렇게 세 줄을 실행한다.

```python
error = p - target
errors = p - target
trials += abs(error[0])
```

`error`와 `errors`. 끝에 s까지 붙여 놓고 둘 다 똑같은 값을 대입했다.

XOR은 두 입력이 다르면 1, 같으면 0이다. `00, 01, 10, 11` 순서로 넣으면 정답은 `0, 1, 1, 0`이다. 이번 실행에서 마지막 에포크의 오차는 순서대로 `+1, −1, −1, +1`이었다.

`trials`에는 오차의 절댓값을 더하니 네 번 틀린 만큼 4가 쌓인다. `errors`에는 마지막 오차인 +1만 남는다. 이 둘로 `errors / trials`를 계산해서 찍은 게 0.25였다.

`errors`에도 `+=`를 쓰면 `+1 − 1 − 1 + 1 = 0`이다. 네 번 다 틀렸는데 이번엔 0이 찍힌다. 이 실습에서 오답률을 구할 때는 이미 세어 둔 `trials`를 입력 개수로 나누면 된다. `4 ÷ 4`니까 100%다.

## 같은 입력인데 학습이 끝나니 두 개를 맞혔다

출력값을 잘못 찍은 것과는 별개로, 이쪽은 [퍼셉트론을 학습시키는 방식](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L4-L29) 때문에 생긴 차이였다. 틀리면 곧바로 가중치를 바꿔서 다음 입력을 받게 해 뒀다. 반면 학습 뒤에는 [`predict`](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/perceptron.py#L32-L36)만 부른다. 첫 번째 문제를 틀려도 가중치는 그대로다.

원래 실습 코드는 초기 가중치를 무작위로 뽑는다. 아래 숫자는 이번에 NumPy 1.26.4에서 모델을 만들기 직전에 `np.random.seed(0)`을 넣고 다시 계산한 값이다. 학습률은 0.1, 학습 횟수는 원래 코드대로 20에포크다.

20번째 에포크를 시작할 때 두 가중치는 약 −0.15263과 −0.01705, 편향은 +0.09207이었다. 입력에 각각의 가중치를 곱해 더하고 편향까지 더한 점수가 0보다 크면 1, 0 이하면 0이 나온다.

첫 입력 `00`에서는 두 가중치에 모두 0이 곱해진다. 편향 +0.09207만 남아서 1을 내놓고 틀린다. 여기서 편향이 0.1 내려가 −0.00793으로 바뀐다. 두 가중치에는 변화가 없다.

차이가 처음 드러나는 건 바로 다음 입력 `01`이다. 두 번째 가중치에 어느 편향을 더하느냐에 따라 답이 갈린다.

- 학습 중에는 방금 고친 편향을 더한다. `−0.01705 − 0.00793 ≈ −0.0250`이라서 0을 낸다.
- 학습을 마치고 다시 풀 때는 `−0.01705 + 0.09207 = +0.07502`라서 1을 맞힌다.

학습 중 네 번의 계산을 적으면 다음과 같다.

| 입력 | 예측 직전 점수 | 예측 | 정답 | 오차 |
| --- | ---: | ---: | ---: | ---: |
| 00 | +0.0921 | 1 | 0 | +1 |
| 01 | −0.0250 | 0 | 1 | −1 |
| 10 | −0.0606 | 0 | 1 | −1 |
| 11 | +0.2224 | 1 | 0 | +1 |

여기서 한 바퀴를 다 돌면 묘하게도 세 값이 전부 제자리다. 편향은 `−0.1, +0.1, +0.1, −0.1`만큼 움직인다. 첫 번째 가중치는 `10`에서 올렸다가 `11`에서 내리고, 두 번째는 `01`에서 올렸다가 `11`에서 내린다. 그래서 학습이 끝난 뒤 `01`을 계산할 때도 에포크 시작 때의 편향 +0.09207이 그대로 쓰였다.

답이 바뀌는 나머지 하나는 `11`이다. 두 가중치와 편향을 더하면 약 −0.0776이 나와서 이번에는 0을 맞힌다.

<div class="reading-demo" data-lab="xor"></div>

## 신경망 실습과 나란히 두고 보니

같은 폴더에 [은닉층 하나를 넣어 XOR을 푼 코드](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/nn_xor.py#L4-L13)도 있다. 이쪽에서 `loss`라고 출력한 건 [오차 제곱합의 절반](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/perceptron/pyimagesearch/nn/neuralnetwork.py#L71-L76)이다. 이름은 똑같아도 앞의 0.25와 비교할 수 있는 숫자가 아니었다.

이번엔 두 모델을 다 학습시킨 다음 가중치를 고정한 채 네 입력에 대한 정답을 세었다. 퍼셉트론 쪽에서 마지막 에포크의 오답률과 학습 후 정확도를 각각 구하는 식은 이렇게 구분해 뒀다. `trials`는 마지막 에포크에서 센 횟수고 `model`은 학습을 마친 퍼셉트론이다.

```python
online_error_rate = trials / len(X)
fixed_accuracy = np.mean([model.predict(x) == t[0] for x, t in zip(X, y)])
```

신경망은 난수 시드를 다시 0으로 두고 학습률 0.5로 2만 에포크를 돌렸다. 출력은 `0.0058, 0.9876, 0.9919, 0.0144`였다. 0.5를 기준으로 자르면 `0, 1, 1, 0`이다.

퍼셉트론은 네 개 중 두 개, 신경망은 네 개를 다 맞혔다. 입력 네 조합을 학습할 때도 전부 썼으니, 여기서 확인한 건 아까 연습한 네 문제를 다시 풀었을 때의 결과까지다.
