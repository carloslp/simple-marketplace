"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { DEMO_PRODUCTS, MAX_ACTIVE_PRODUCTS } from "@/lib/constants";
import { fetchActiveProducts } from "@/lib/supabase/products";
import type { Product } from "@/lib/types";
import { supabaseConfigured } from "@/lib/supabase/client";

export function MarketplaceHome() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      setIsLoading(true);
      setError(null);

      if (!supabaseConfigured) {
        setProducts(DEMO_PRODUCTS);
        setIsLoading(false);
        return;
      }

      const result = await fetchActiveProducts();

      if (!isMounted) {
        return;
      }

      if ("error" in result) {
        setError(result.error);
        setProducts([]);
      } else {
        setProducts(result.data);
      }

      setIsLoading(false);
    }

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="space-y-6">
      <div className="surface overflow-hidden rounded-3xl px-6 py-8 sm:px-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-[0.24em] text-cyan-200 uppercase">
              Marketplace Genérico
            </span>
            <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">
              Compra y vende en una experiencia simple y responsiva
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Explora artículos activos, crea tu cuenta con Supabase Auth y
              gestiona tus productos desde un dashboard mobile-first construido
              con Next.js y Tailwind CSS.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                className="inline-flex items-center justify-center rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                href="/auth"
              >
                Acceder
              </Link>
              <Link
                className="inline-flex items-center justify-center rounded-full border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-200"
                href="/dashboard"
              >
                Ver dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
              <p className="text-sm text-slate-400">Límite cuenta free</p>
              <p className="mt-3 text-3xl font-semibold text-white">
                {MAX_ACTIVE_PRODUCTS} activos
              </p>
            </article>
            <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
              <p className="text-sm text-slate-400">Base de datos</p>
              <p className="mt-3 text-3xl font-semibold text-white">Supabase</p>
            </article>
            <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5 sm:col-span-2">
              <p className="text-sm text-slate-400">Estado actual</p>
              <p className="mt-3 text-base leading-7 text-slate-200">
                {supabaseConfigured
                  ? "Mostrando artículos activos desde la tabla products."
                  : "Modo demostración activo. Configura Supabase para reemplazar estos datos de ejemplo por publicaciones reales."}
              </p>
            </article>
          </div>
        </div>
      </div>

      <section className="surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">
              Artículos activos
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Galería pública con productos listos para descubrir.
            </p>
          </div>
        </div>

        {error ? (
          <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        {isLoading ? (
          <p className="mt-6 text-sm text-slate-300">Cargando artículos…</p>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-700 px-6 py-10 text-center">
            <p className="text-lg font-medium text-white">
              No hay artículos activos publicados todavía.
            </p>
            <p className="mt-3 text-sm text-slate-300">
              Inicia sesión para crear el primer artículo del marketplace.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
