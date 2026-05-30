"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { SetupNotice } from "@/components/setup-notice";
import { useAuth } from "@/components/providers/auth-provider";
import { MAX_ACTIVE_PRODUCTS, PRODUCT_STATUS_OPTIONS } from "@/lib/constants";
import {
  countUserActiveProducts,
  createProduct,
} from "@/lib/supabase/products";
import type { ProductStatus } from "@/lib/types";

export default function CreateProductPage() {
  const router = useRouter();
  const { user, isLoading, supabaseConfigured } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<ProductStatus>("active");
  const [activeCount, setActiveCount] = useState(0);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user && supabaseConfigured) {
      router.replace("/auth");
    }
  }, [isLoading, router, supabaseConfigured, user]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const userId = user.id;
    let isMounted = true;

    async function loadCount() {
      setIsCheckingLimit(true);
      const result = await countUserActiveProducts(userId);

      if (!isMounted) {
        return;
      }

      if ("error" in result) {
        setError(result.error);
      } else {
        setActiveCount(result.data);
      }

      setIsCheckingLimit(false);
    }

    void loadCount();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const activeLimitReached = useMemo(
    () => status === "active" && activeCount >= MAX_ACTIVE_PRODUCTS,
    [activeCount, status],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    if (status === "active") {
      const currentCount = await countUserActiveProducts(user.id);

      if ("error" in currentCount) {
        setIsSubmitting(false);
        setError(currentCount.error);
        return;
      }

      setActiveCount(currentCount.data);

      if (currentCount.data >= MAX_ACTIVE_PRODUCTS) {
        setIsSubmitting(false);
        setError(
          `Has alcanzado el límite de ${MAX_ACTIVE_PRODUCTS} artículos activos para cuentas free.`,
        );
        return;
      }
    }

    const response = await createProduct({
      user_id: user.id,
      title,
      description,
      price: Number(price),
      status,
    });

    setIsSubmitting(false);

    if ("error" in response) {
      setError(response.error);
      return;
    }

    router.replace("/dashboard");
  }

  if (!supabaseConfigured) {
    return (
      <SetupNotice
        title="Configura Supabase para crear artículos"
        description="El formulario utiliza Supabase Auth y la tabla products. Añade tus variables públicas para habilitar el alta de artículos."
      />
    );
  }

  if (isLoading || (!user && supabaseConfigured)) {
    return (
      <section className="surface flex min-h-[50vh] items-center justify-center rounded-3xl px-6 py-12">
        <p className="text-sm text-slate-300">Cargando formulario…</p>
      </section>
    );
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="surface rounded-3xl p-6 sm:p-8">
        <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-[0.24em] text-cyan-200 uppercase">
          Nuevo artículo
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-white">
          Publica en pocos pasos
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
          La validación del cliente evita que intentes guardar un sexto artículo
          activo y la base de datos repite la comprobación mediante un trigger.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-200">Título</span>
            <input
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ej. Bicicleta urbana"
              minLength={3}
              maxLength={120}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-200">
              Descripción
            </span>
            <textarea
              className="min-h-36 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Incluye detalles clave para vender mejor."
              minLength={10}
              maxLength={1000}
              required
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-200">Precio</span>
              <input
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                type="number"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="99.99"
                min={0}
                step="0.01"
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-200">Estado</span>
              <select
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ProductStatus)
                }
              >
                {PRODUCT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-4 text-sm text-slate-300">
            <p>
              Activos actuales:{" "}
              <strong className="text-white">
                {isCheckingLimit
                  ? "Comprobando…"
                  : `${activeCount}/${MAX_ACTIVE_PRODUCTS}`}
              </strong>
            </p>
            {activeLimitReached ? (
              <p className="mt-3 text-amber-200">
                Para crear otro artículo activo, cambia uno existente a inactivo
                desde Supabase o libera un cupo disponible.
              </p>
            ) : null}
          </div>

          {error ? (
            <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}

          <button
            className="w-full rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
            type="submit"
            disabled={isSubmitting || isCheckingLimit || activeLimitReached}
          >
            {isSubmitting ? "Guardando…" : "Crear artículo"}
          </button>
        </form>
      </div>

      <aside className="surface rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-white">
          Reglas de publicación
        </h2>
        <ul className="mt-5 space-y-4 text-sm leading-7 text-slate-300">
          <li>• Mobile-first y responsive con Tailwind CSS.</li>
          <li>• El estado activo publica inmediatamente el producto.</li>
          <li>• El estado inactivo lo conserva en tu dashboard.</li>
          <li>
            • Si alcanzas 5 activos, el botón de envío se desactiva en este
            formulario.
          </li>
        </ul>
      </aside>
    </section>
  );
}
