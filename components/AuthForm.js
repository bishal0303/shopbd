"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { safeNext } from "@/lib/format";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(mode, form) {
  if (mode === "register" && form.name.trim().length < 2)
    return "Name must be at least 2 characters";
  if (!EMAIL_RE.test(form.email.trim())) return "Invalid email";
  if (mode === "register" && form.password.length < 6)
    return "Password must be at least 6 characters";
  if (!form.password) return "Password is required";
  return "";
}

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { setUser } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(mode, form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const body = isRegister ? form : { email: form.email, password: form.password };
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setUser(json.data);
      if (!isRegister && json.data.role === "admin") {
        router.push("/admin/products");
      } else {
        router.push(next);
      }
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSubmitting(false);
    }
  }

  const otherHref = `${isRegister ? "/login" : "/register"}${next !== "/" ? `?next=${next}` : ""}`;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md space-y-5 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-[0_24px_70px_-42px_rgba(24,37,31,0.5)] sm:p-9"
    >
      <div className="mb-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Welcome to ShopBD</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-950">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-gray-500">
          {isRegister ? "Join us to make your shopping experience easier." : "Sign in to continue to your account."}
        </p>
      </div>

      {isRegister && (
        <label className="block space-y-1.5 text-sm font-medium text-gray-700">
          <span>Name</span>
          <input
            type="text"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-900/5"
            required
          />
        </label>
      )}
      <label className="block space-y-1.5 text-sm font-medium text-gray-700">
        <span>Email address</span>
        <input
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-900/5"
          required
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium text-gray-700">
        <span>Password</span>
        <input
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-900/5"
          required
        />
      </label>

      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button
        disabled={submitting}
        className="w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white shadow-sm shadow-green-900/15 hover:bg-brand-dark hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
      </button>

      <p className="border-t border-gray-100 pt-4 text-center text-sm text-gray-500">
        {isRegister ? "Already have an account? " : "No account yet? "}
        <Link href={otherHref} className="font-semibold text-brand hover:text-brand-dark hover:underline">
          {isRegister ? "Login" : "Register"}
        </Link>
      </p>
    </form>
  );
}
