---
title: "AjouLLM CLI의 한글 줄바꿈 테스트"
kind: 개발 노트
description: "문장이 테두리를 넘지는 않았다. 다만 ‘화면’에서 ‘면’만 다음 줄로 넘어가도 내가 짠 테스트는 통과했다."
cover: /assets/diary/ajoucli.webp
alt: 밤하늘이 보이는 책상 위 레트로 컴퓨터와 잠든 고양이
repo: gksmfahd78/ajoullm-cli
tags:
- AjouLLM CLI
- Node.js
- 터미널
written: '2026-12-21'
---

AjouLLM CLI의 대화창에서 ‘한글 CLI 화면’을 두 가지 방법으로 잘라 봤다. 차이가 잘 보이게 본문 폭을 11칸으로 줄였다.

```text
한글 CLI 화
면
```

```text
한글 CLI
화면
```

지금 대화창은 두 번째처럼 끊는다. 처음처럼 ‘면’ 한 글자만 덜렁 내려와도 줄 너비 검사에는 걸리지 않는다. 11칸을 넘은 줄이 없으니까.

## ‘화면’에서 왜 ‘화’만 들어갈까

`"한글 CLI 화면".length`는 9다. 이걸 믿고 11칸짜리 줄에 통째로 넣으면 두 칸이 모자란다. 한글 네 글자가 두 칸씩, 영어 세 글자와 공백 둘이 한 칸씩 해서 13칸이다. ‘화’까지만 쓰면 정확히 11칸이 찬다.

여기까지 계산하는 게 [`truncToWidth`](https://github.com/gksmfahd78/ajoullm-cli/blob/main/lib/render.js#L6-L37)다.

```js
for (const ch of str) {
  const cw = charWidth(ch);
  if (w + cw > maxW) break;
  out += ch;
  w += cw;
}
```

`charWidth`에서 한글 음절처럼 두 칸으로 셀 유니코드 범위를 정했다. 나머지는 한 칸으로 보고, `dispWidth`는 이 값을 한 줄만큼 더한다. 모든 터미널에서 똑같이 보이진 않지만 적어도 ‘면’이 오른쪽 창으로 튀어나갈 일은 없다.

그러면 이제 ‘화’도 아랫줄로 내려 주면 된다. [`wrapLine`](https://github.com/gksmfahd78/ajoullm-cli/blob/main/lib/render.js#L39-L64)에서 11칸에 들어온 문자열의 마지막 공백을 찾은 뒤 거기서 줄을 바꾸고, 두 줄 사이에 남는 공백은 지웠다.

그렇다고 무작정 공백을 찾아 거슬러 올라가긴 어렵다. 같은 폭에 `A abcdefghijklmnop`를 넣으면 마지막 공백이 `A` 바로 뒤에 있다. 한 줄을 통째로 내줘도 저 영단어는 다 안 들어간다. 첫 줄에 `A`만 덩그러니 남길 이유가 없다.

```js
const shouldSoftWrap = breakAt > Math.floor(hardChunk.length * 0.45);
```

그래서 이 조건을 붙였다. 일단 폭에 맞게 자른 문자열을 `hardChunk`라고 부른다. 마지막 공백이 그 문자열 길이의 45% 지점보다 뒤에 있을 때만 공백까지 되돌아간다.

| 11칸에 들어온 문자열 | 공백 위치 | 기준값 | 출력할 첫 줄 |
| --- | ---: | ---: | --- |
| `한글 CLI 화` | 6 | 3 | `한글 CLI` |
| `A abcdefghi` | 1 | 4 | `A abcdefghi` |

45%는 내가 임의로 정했다. 여기에는 아까 터미널 폭을 잴 때 쓰지 못했던 `length`를 다시 썼다. 공백의 인덱스와 비교할 값이라서다. 첫 예문은 길이 8에 0.45를 곱하고 소수점 아래를 버리면 3이다. 화면에서 11칸의 45%를 세는 것과는 위치가 다르다.

긴 URL처럼 공백이 없으면 들어가는 데까지만 쓴다. `가나다라마바사`를 넣었을 때 첫 줄은 `가나다라마`로 끝난다. 한 칸이 남지만 ‘바’는 두 칸이 필요하다.

## 테스트가 엉뚱한 단어를 보고 있었다

[영어 문장을 넣은 테스트](https://github.com/gksmfahd78/ajoullm-cli/blob/main/scripts/check.js#L30-L50)에는 첫 줄이 `bounda`로 끝나면 실패하게 해 뒀다. `boundary`가 중간에 끊기는 걸 잡으려고 적어 놓은 조건이다. 그런데 테스트에서 실제로 쓰는 폭인 40칸에 맞춰 문장을 잘라 보면 이렇다.

| 줄바꿈 방식 | 첫 줄 끝 | 다음 줄 시작 |
| --- | --- | --- |
| 40칸을 다 채우면 | `useful wo` | `rd boundary` |
| 마지막 공백으로 돌아가면 | `useful` | `word boundary` |

잘리는 단어는 바로 앞의 `word`였다. 공백을 찾는 코드를 통째로 빼도 두 경우 다 `bounda`로 끝나지 않으니 테스트를 통과한다.

이 문장이라면 첫 줄이 `useful`로 끝나고 둘째 줄이 `word boundary`로 시작하는지 보는 편이 낫다. 한글은 예문이 짧으니 아예 두 줄을 다 적어 두면 된다. 기존 검사에 추가하고 싶은 두 가지다.

```js
const assert = require("node:assert/strict");
assert.deepEqual(render.wrapLine("한글 CLI 화면", 11), ["한글 CLI", "화면"]);
assert.deepEqual(render.wrapLine("가나다라마바사", 11), ["가나다라마", "바사"]);
```

‘화’가 윗줄에 붙어 버리면 첫 번째에서, 한글을 한 칸으로 세서 일곱 자를 한 줄에 다 쓰면 두 번째에서 걸린다.

<details markdown="1">
<summary>실제 대화창의 한 줄은 몇 칸일까</summary>

[가로 120칸인 대화 화면](https://github.com/gksmfahd78/ajoullm-cli/blob/main/lib/render.js#L256-L289)에서 왼쪽은 68%를 잡고 소수점을 버려 81칸이다. 가운데 한 칸을 비우면 오른쪽 세션 정보와 최근 파일 목록에 38칸이 남는다. 왼쪽에서 테두리와 여백 네 칸, 작성자(`you`, `ai`) 세 칸, 공백을 양쪽에 둔 세로선 세 칸을 빼고 `renderMessageLines`에 71칸을 넘긴다.

색을 넣으면 `color("36", "한글")`의 문자열 길이가 2에서 11로 늘어난다. ANSI 색상 코드와 초기화 코드가 붙어도 터미널에선 네 칸이다. [코드나 강조 문구에 색을 입히는 일](https://github.com/gksmfahd78/ajoullm-cli/blob/main/lib/render.js#L136-L154)을 줄바꿈 뒤로 미룬 이유다.

[테두리를 그릴 때](https://github.com/gksmfahd78/ajoullm-cli/blob/main/lib/render.js#L86-L109)는 색상 코드만 뺀 사본으로 작성자 자리까지 포함한 전체 줄의 폭을 다시 잰다. 11칸에 색을 넣은 ‘한글’을 쓰려면 원본에 공백 일곱 칸을 붙인다. 둘째 줄부터는 작성자 없이 공백 세 칸, 세로선, 공백 한 칸으로 시작해서 본문이 첫 줄보다 한 칸 앞선다. 뒤쪽이 한 칸 더 비는 것까지 맞춰야 한다.

기존 40칸 테스트에는 한글 선택지, 긴 URL, 색을 입힌 문장도 있다. ANSI 코드를 빼고 재면 한글 선택지는 29칸, 31칸, 30칸으로, URL은 40칸과 38칸으로 나뉜다.

</details>
