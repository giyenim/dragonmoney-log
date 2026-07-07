# Supabase expenses 연결 작업 설명 (2026-07-04)

> 이 문서는 `app/page.tsx`를 Supabase `expenses` 테이블과 연결한 작업을 순서대로 정리한 것입니다.
> 질문할 때 기억이 안 나면 이 파일을 참고하세요.

---

## 목표

원래 그냥 화면에만 있던 가계부 폼을 **Supabase 데이터베이스와 연결된 진짜 가계부**로 바꾸는 것.

---

## 1. 페이지를 클라이언트 컴포넌트로 바꿈

```tsx
"use client";

import { createClient } from "@supabase/supabase-js";
import { FormEvent, useEffect, useState } from "react";
```

Next.js에서는 기본적으로 `app/page.tsx`가 서버 쪽에서 실행되는 컴포넌트입니다.
그런데 우리는 사용자가 입력하는 값도 기억해야 하고, 버튼 클릭도 처리해야 하고, 브라우저에서 Supabase에 요청도 보내야 합니다.

그래서 `"use client";`를 붙였습니다.

**뜻:** 이 페이지는 브라우저에서 동작하는 React 컴포넌트로 써야 한다.

**가져온 도구들:**
- `createClient`: Supabase와 연결하는 도구
- `useState`: 입력값이나 목록을 기억하는 도구
- `useEffect`: 페이지가 처음 열렸을 때 어떤 일을 실행하는 도구
- `FormEvent`: TypeScript에게 "이건 form 제출 이벤트야"라고 알려주는 타입

---

## 2. expenses 데이터 모양을 TypeScript로 정함

```tsx
type Expense = {
  id: number;
  created_at: string;
  date: string;
  amount: number;
  description: string;
};
```

**뜻:** "지출 데이터 하나는 이런 모양이야"라고 정해준 것.

예시:
```ts
{
  id: 1,
  created_at: "2026-07-04...",
  date: "2026-07-04",
  amount: 12000,
  description: "점심 식사"
}
```

TypeScript가 실수를 잡아줍니다. 예: `amount`는 숫자인데 문자열처럼 쓰려고 하면 알려줌.

---

## 3. `.env.local`에 있는 Supabase 주소와 키를 가져옴

```tsx
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
```

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase 프로젝트 주소
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: 공개용 Supabase key (요즘 이름)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: 예전 이름의 공개용 key

`??` = "왼쪽 값이 없으면 오른쪽 값을 써라"

`createClient(...)` = Supabase와 통신할 수 있는 "연결 도구"를 만드는 부분

---

## 4. 화면에서 기억해야 할 값들을 만듦 (useState)

```tsx
const [date, setDate] = useState("");
const [amount, setAmount] = useState("");
const [description, setDescription] = useState("");
const [expenses, setExpenses] = useState<Expense[]>([]);
const [isLoading, setIsLoading] = useState(true);
const [isSaving, setIsSaving] = useState(false);
const [errorMessage, setErrorMessage] = useState("");
```

| 상태 | 역할 |
|------|------|
| `date` | 날짜 입력값 |
| `amount` | 금액 입력값 |
| `description` | 내용 입력값 |
| `expenses` | Supabase에서 가져온 지출 목록 |
| `isLoading` | 지금 데이터를 불러오는 중인가? |
| `isSaving` | 지금 저장 중인가? |
| `errorMessage` | 에러가 있으면 보여줄 문장 |

**비유:** `useState`는 작은 메모장. 사용자가 뭔가 입력하면 메모장에 적어두고, 화면은 그 메모장을 보고 다시 그려짐.

---

## 5. 페이지가 열리면 Supabase에서 기존 지출을 불러옴 (useEffect)

```tsx
useEffect(() => {
  const { data, error } = await supabase
    .from("expenses")
    .select("id, created_at, date, amount, description")
    .order("created_at", { ascending: false });
  ...
}, []);
```

**흐름:**
```
페이지 열림
→ Supabase의 expenses 테이블에 요청
→ 기존 지출 목록 가져오기
→ 최신 데이터가 위에 오게 정렬
```

| 코드 | 뜻 |
|------|-----|
| `.from("expenses")` | expenses 테이블을 보겠다 |
| `.select("id, created_at, date, amount, description")` | 이 컬럼들만 가져오겠다 |
| `.order("created_at", { ascending: false })` | created_at 기준 내림차순 = 최신이 위 |

---

## 6. 불러온 데이터를 화면 상태에 저장함

```tsx
if (error) {
  setErrorMessage(error.message);
} else {
  setExpenses(data ?? []);
}
setIsLoading(false);
```

- 실패 → 에러 문장 저장
- 성공 → `expenses` 메모장에 목록 저장
- `setIsLoading(false)` → "불러오기 끝"

---

## 7. form 제출 함수 (handleSubmit)

```tsx
async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  ...
}
```

**`event.preventDefault()`:** HTML form은 제출하면 페이지를 새로고침하려 함. React 앱에서는 새로고침하지 않고 우리가 직접 저장 처리.

**입력값 정리:**
- `description.trim()` → 앞뒤 빈칸 제거
- `Number(amount)` → 금액 문자열을 숫자로 변환 (input 값은 대부분 문자열)

---

## 8. 입력값 검사

```tsx
if (!date || !trimmedDescription || !Number.isInteger(amountValue)) {
  setErrorMessage("날짜, 금액, 내용을 모두 입력해 주세요.");
  return;
}
```

- 날짜 없으면 안 됨
- 내용 없으면 안 됨
- 금액이 정수가 아니면 안 됨

문제 있으면 Supabase에 보내지 않고 바로 멈춤.

---

## 9. Supabase expenses 테이블에 insert

```tsx
const { data, error } = await supabase
  .from("expenses")
  .insert({
    date,
    amount: amountValue,
    description: trimmedDescription,
  })
  .select("id, created_at, date, amount, description")
  .single();
```

| 코드 | 뜻 |
|------|-----|
| `.insert({...})` | 이 데이터를 테이블에 추가 |
| `.select(...)` | 방금 저장된 row를 다시 받아옴 |
| `.single()` | 결과도 하나만 줘 |

---

## 10. 저장 성공 후 목록 맨 위에 추가 + 입력창 비우기

```tsx
setExpenses((currentExpenses) => [data, ...currentExpenses]);
setDate("");
setAmount("");
setDescription("");
```

- `[data, ...currentExpenses]` → 새 지출을 기존 목록 **앞에** 붙임 → 맨 위에 표시
- `setDate("")` 등 → 입력창 전부 비움

---

## 11. input과 React 상태 연결

```tsx
<input
  value={date}
  onChange={(event) => setDate(event.target.value)}
/>
```

| 코드 | 뜻 |
|------|-----|
| `value={date}` | 입력창에 보이는 값 = date 상태 |
| `onChange={...}` | 사용자가 입력하면 date 상태 변경 |

**흐름:** 사용자 입력 → onChange → setDate → 화면 input 값도 바뀜

---

## 12. 저장 중 버튼 처리

```tsx
<button disabled={isSaving}>
  {isSaving ? "저장 중..." : "저장하기"}
</button>
```

저장 중이면 버튼 비활성화 + "저장 중..." 표시 → 같은 데이터 여러 번 저장 방지

---

## 13. 불러온 expenses를 카드로 표시

```tsx
{isLoading ? (
  "불러오는 중..."
) : expenses.length === 0 ? (
  "아직 저장된 지출 내역이 없습니다."
) : (
  expenses.map((expense) => ( ... 카드 ... ))
)}
```

| 상황 | 화면 |
|------|------|
| 불러오는 중 | "불러오는 중..." |
| 목록 비어 있음 | "아직 저장된 지출 내역이 없습니다." |
| 목록 있음 | 카드 여러 개 |

`expenses.map(...)` = 배열의 지출들을 하나씩 꺼내서 카드로 만듦

---

## 14. 카드 내용

- `{expense.date}` → 날짜
- `{expense.description}` → 내용
- `{expense.amount.toLocaleString("ko-KR")}원` → 금액 (12,000원처럼 보기 좋게)

---

## 전체 흐름 요약

```
1. 사용자가 페이지를 연다
2. useEffect 실행
3. Supabase expenses 테이블에서 기존 데이터 가져옴
4. created_at 기준 최신순 정렬
5. 카드로 표시

6. 사용자가 날짜, 금액, 내용 입력
7. 저장하기 버튼 클릭
8. handleSubmit 실행
9. 입력값 검사
10. Supabase expenses 테이블에 insert
11. 성공하면 새 데이터를 화면 맨 위에 추가
12. 입력창 비움
```

---

## 핵심 한 줄

> 예전: "예쁜 입력 화면"
> 지금: "Supabase에 실제로 저장하고 다시 불러오는 가계부 앱"

---

## 관련 개념 (study.md 참고)

- **Supabase**: PostgreSQL을 쉽게 쓰게 해주는 서비스
- **RLS**: row 단위 접근 권한 보안 규칙
- **anon key / publishable key**: 브라우저용 공개 API 키 (RLS 적용됨)
- **service_role key**: 관리자 키, 절대 프론트엔드 노출 금지
- **auth.uid()**: JWT에서 로그인한 사용자 id 꺼내는 함수

---

## 참고: RLS 주의

Supabase에서 RLS를 켜둔 상태라면 `anon` 또는 `authenticated` role에 `select`, `insert` policy가 있어야 실제 저장/조회가 됩니다.
