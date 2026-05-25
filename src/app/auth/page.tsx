"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { SetupNotice } from "@/components/setup-notice";
import { useAuth } from "@/components/providers/auth-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "login" | "register";

export default function AuthPage() {
  const router = useRouter();
  const { user, isLoading, supabaseConfigured } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, router, user]);

  const helperText = useMemo(
    () =>
      mode === "login"
        ? "Inicia sesión para gestionar tus artículos."
        : "Crea tu cuenta free y empieza a publicar productos.",
    [mode],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setError("Configura Supabase antes de utilizar la autenticación.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    const credentials = { email, password };

    const response =
      mode === "login"
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);

    setIsSubmitting(false);

    if (response.error) {
      setError(response.error.message);
      return;
    }

    if (mode === "register" && !response.data.session) {
      setMessage(
        "Cuenta creada. Revisa tu correo para confirmar el acceso antes de iniciar sesión.",
      );
      return;
    }

    router.replace("/dashboard");
  }

  if (!supabaseConfigured) {
    return (
      <SetupNotice
        title="Configura Supabase para activar el login"
        description="Añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en tu archivo .env.local para habilitar registro, login y gestión de productos."
      />
    );
  }

  if (isLoading || user) {
    return (
      <section className="surface flex min-h-[50vh] items-center justify-center rounded-3xl px-6 py-12">
        <p className="text-sm text-slate-300">Cargando autenticación…</p>
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="surface rounded-3xl p-6 sm:p-8">
        <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-[0.24em] text-cyan-200 uppercase">
          Supabase Auth
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
          Accede a tu panel del marketplace
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          {helperText}
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-200">Correo</span>
            <input
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-200">Contraseña</span>
            <input
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </label>

          {error ? (
            <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}

          {message ? (
            <p className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {message}
            </p>
          ) : null}

          <button
            className="w-full rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Procesando…"
              : mode === "login"
                ? "Iniciar sesión"
                : "Crear cuenta"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-300">
          <span>
            {mode === "login"
              ? "¿Todavía no tienes cuenta?"
              : "¿Ya tienes una cuenta?"}
          </span>
          <button
            className="font-semibold text-cyan-300 transition hover:text-cyan-200"
            type="button"
            onClick={() =>
              setMode((currentMode) =>
                currentMode === "login" ? "register" : "login",
              )
            }
          >
            {mode === "login" ? "Crear cuenta" : "Iniciar sesión"}
          </button>
        </div>
      </div>

      <aside className="surface rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-white">Qué incluye</h2>
        <ul className="mt-5 space-y-4 text-sm leading-7 text-slate-300">
          <li>• Cuenta free con hasta 5 artículos activos simultáneos.</li>
          <li>• Dashboard para revisar el estado de tus publicaciones.</li>
          <li>• Formulario de alta conectado con Supabase y validación extra.</li>
          <li>• Políticas RLS y trigger SQL listos para ejecutar.</li>
        </ul>

        <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
          <p className="text-sm text-slate-300">
            ¿Quieres ver los productos activos publicados?
          </p>
          <Link
            className="mt-4 inline-flex rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-200"
            href="/"
          >
            Volver al inicio
          </Link>
        </div>
      </aside>
    </section>
  );
}
