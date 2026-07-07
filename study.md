## 2026-07-04 til

- `label`: 입력칸의 이름표 역할을 하는 태그. `label` 안에 `input`을 넣으면 둘이 자동으로 연결.
- `name`: 입력값을 저장하거나 보낼 때 쓰는 이름표.
- `id`: 화면 안에서 특정 요소를 딱 가리키는 고유 이름.
- `Supabase`: PostgreSQL을 쉽게 쓰게 해주는 서비스. 데이터베이스, API, 관리 화면을 함께 제공.
- `RESTful`: 주소는 무엇을 다루는지 의미 있게 만들고, GET/POST/PATCH/DELETE 같은 요청 방법으로 행동을 나누는 방식.
- `public.expenses`: Supabase의 기본 구역인 `public` 안에 만든 지출 기록 표.
- `RLS`: Supabase/PostgreSQL에서 row 단위로 접근 권한을 정하는 보안 규칙(방법). 누가 어떤 데이터를 조회, 추가, 수정, 삭제할 수 있는지 정함.
- `anon key`: 브라우저 같은 공개 클라이언트에서 Supabase에 요청할 때 쓰는 공개용 API 키. “일반 사용자 요청”임을 알려주는 키.
- `service_role key`: 관리자 권한 키. RLS를 우회할 수 있으므로 절대 프론트엔드에 노출하면 안 됨.

## 2026-07-05 til

- `서버 컴포넌트 vs 클라이언트 컴포넌트`: 서버는 `useState`, `useEffect`, 버튼 클릭 처리를 못 함.
- `JSON`: 보낼 때는 문자열, `parse`하면 JavaScript 객체가 됨.
- `JSON 속성 타입`: `"..."`면 string, 따옴표 없는 숫자면 number. DB타입과 상관없이 JSON 문법이 정함.
- `useState<Expense[]>([])`: 빈 배열 `[]`만으로는 안에 뭐가 들어갈지 모름 → Expense 배열이라고 명시.
- `supabase 클라이언트 생성 코드`: 컴포넌트 밖에 작성. 파일 로드될 때 한 번만 생성. 컴포넌트 안에 있으면 렌더될 때마다 생성.
- `useEffect(..., [])`: 마운트될 때만 1번 실행.
- `return () => {}`: 언마운트 때 cleanup.
- `렌더`: 컴포넌트 함수 실행. state 바뀔 때마다 반복.
- `마운트`: 컴포넌트가 화면에 처음 붙는 것 (첫 렌더 후).
- `async`: await 발사대.
- `await`: await는 그 함수만 멈춤. 브라우저·React·사용자 입력은 계속 동작.
- `setState`: await 앞 set들 / 뒤 set들이 각각 묶일 수 있음.