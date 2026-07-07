"use client";

import { createClient } from "@supabase/supabase-js";
import { FormEvent, useEffect, useState } from "react";

type Expense = {
  id: number;
  created_at: string;
  date: string;
  amount: number;
  description: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const inputClassName =
  "h-14 w-full rounded-xl bg-[#f5f5f7] px-4 text-lg text-[#1d1d1f] outline-none transition placeholder:text-[#aeaeb2] focus:bg-[#ebebed] focus:ring-2 focus:ring-[#007aff]/25 sm:h-11 sm:text-base";

export default function Home() {
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadExpenses() {
      if (!supabase) {
        setErrorMessage("Supabase 환경 변수를 확인해 주세요.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("expenses")
        .select("id, created_at, date, amount, description")
        .order("created_at", { ascending: false });

      if (!isMounted) {
        return;
      }

      if (error) {
        setErrorMessage(error.message);
      } else {
        setExpenses(data ?? []);
      }

      setIsLoading(false);
    }

    loadExpenses();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setErrorMessage("Supabase 환경 변수를 확인해 주세요.");
      return;
    }

    const trimmedDescription = description.trim();
    const amountValue = Number(amount);

    if (!date || !trimmedDescription || !Number.isInteger(amountValue)) {
      setErrorMessage("날짜, 금액, 내용을 모두 입력해 주세요.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("expenses")
      .insert({
        date,
        amount: amountValue,
        description: trimmedDescription,
      })
      .select("id, created_at, date, amount, description")
      .single();

    setIsSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setExpenses((currentExpenses) => [data, ...currentExpenses]);
    setDate("");
    setAmount("");
    setDescription("");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 pb-20 pt-12 font-sans text-[#1d1d1f] sm:px-8 sm:pt-16">
      <header className="mb-12 sm:mb-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          나의 추억의 용돈기입장
        </h1>
        <p className="mt-3 text-base text-[#86868b] sm:text-[15px]">
          오늘의 지출을 기록하세요
        </p>
      </header>

      <main className="flex flex-1 flex-col gap-16 sm:gap-20">
        <section className="rounded-2xl bg-white px-6 py-8 sm:px-8 sm:py-10">
          <h2 className="mb-8 text-[15px] font-medium text-[#86868b]">
            새 지출
          </h2>

          <form className="space-y-7 sm:space-y-6" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2.5 block text-base font-medium text-[#1d1d1f] sm:text-sm">
                날짜
              </span>
              <input
                type="date"
                name="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="mb-2.5 block text-base font-medium text-[#1d1d1f] sm:text-sm">
                금액
              </span>
              <input
                type="number"
                name="amount"
                min="0"
                inputMode="numeric"
                placeholder="12,000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className={`${inputClassName} font-mono tabular-nums`}
              />
            </label>

            <label className="block">
              <span className="mb-2.5 block text-base font-medium text-[#1d1d1f] sm:text-sm">
                내용
              </span>
              <input
                type="text"
                name="description"
                placeholder="점심 식사"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={inputClassName}
              />
            </label>

            {errorMessage ? (
              <p className="text-base text-[#ff3b30] sm:text-sm">
                {errorMessage}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSaving}
              className="mt-2 h-14 w-full touch-manipulation rounded-xl bg-[#007aff] text-base font-medium text-white transition hover:bg-[#0066db] disabled:opacity-50 sm:mt-0 sm:h-11 sm:text-sm"
            >
              {isSaving ? "저장 중..." : "저장하기"}
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-6 text-[15px] font-medium text-[#86868b]">
            지출 내역
          </h2>

          {isLoading ? (
            <p className="py-12 text-center text-base text-[#86868b] sm:text-sm">
              불러오는 중...
            </p>
          ) : expenses.length === 0 ? (
            <p className="py-12 text-center text-base text-[#86868b] sm:text-sm">
              아직 기록된 지출이 없습니다
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {expenses.map((expense) => (
                <li key={expense.id}>
                  <article className="flex items-start justify-between gap-6 rounded-xl bg-white px-5 py-5 sm:px-6 sm:py-6">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#86868b]">{expense.date}</p>
                      <h3 className="mt-1.5 text-base font-medium wrap-break-word sm:text-[15px]">
                        {expense.description}
                      </h3>
                    </div>
                    <p className="shrink-0 font-mono text-2xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums sm:text-xl">
                      {expense.amount.toLocaleString("ko-KR")}
                      <span className="ml-0.5 text-base font-medium text-[#86868b] sm:text-sm">
                        원
                      </span>
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
