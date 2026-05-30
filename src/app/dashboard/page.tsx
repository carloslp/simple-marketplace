"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SetupNotice } from "@/components/setup-notice";
import { useAuth } from "@/components/providers/auth-provider";
import { MAX_ACTIVE_PRODUCTS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { fetchUserProducts } from "@/lib/supabase/products";
import type { Product } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, supabaseConfigured } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isFetching, setIsFetching] = useState(true);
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

    async function loadProducts() {
      setIsFetching(true);
      setError(null);

      const result = await fetchUserProducts(userId);

      if (!isMounted) {
        return;
      }

      if ("error" in result) {
        setError(result.error);
        setProducts([]);
      } else {
        setProducts(result.data);
      }

      setIsFetching(false);
    }

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const activeProducts = useMemo(
    () => products.filter((product) => product.status === "active").length,
    [products],
  );

  if (!supabaseConfigured) {
    return (
      <SetupNotice
        title="El dashboard necesita Supabase"
        description="Conecta el proyecto con Supabase para listar y administrar los productos del usuario autenticado."
      />
    );
  }

  if (isLoading || (!user && supabaseConfigured)) {
    return (
      <section className="surface flex min-h-[50vh] items-center justify-center rounded-3xl px-6 py-12">
        <p className="text-sm text-slate-300">Cargando dashboard…</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header className="surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-cyan-300">
              Hola, {user?.email}
            </p>
            <h1 className="text-3xl font-semibold text-white">
              Gestiona tus artículos
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Tu cuenta free permite hasta {MAX_ACTIVE_PRODUCTS} artículos con
              estado activo al mismo tiempo. El backend de Supabase vuelve a
              validar este límite antes de guardar.
            </p>
          </div>

          <Link
            className="inline-flex items-center justify-center rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            href="/crear"
          >
            Crear nuevo artículo
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
            <p className="text-sm text-slate-400">Activos</p>
            <p className="mt-3 text-3xl font-semibold text-white">
              {activeProducts}/{MAX_ACTIVE_PRODUCTS}
            </p>
          </article>
          <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
            <p className="text-sm text-slate-400">Total publicados</p>
            <p className="mt-3 text-3xl font-semibold text-white">
              {products.length}
            </p>
          </article>
          <article className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
            <p className="text-sm text-slate-400">Plan</p>
            <p className="mt-3 text-3xl font-semibold text-white">Free</p>
          </article>
        </div>
      </header>

      <section className="surface rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Mis publicaciones
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Consulta el estado de cada artículo y controla tu límite activo.
            </p>
          </div>
        </div>

        {error ? (
          <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        {isFetching ? (
          <p className="mt-6 text-sm text-slate-300">Cargando productos…</p>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-700 px-6 py-10 text-center">
            <p className="text-lg font-medium text-white">
              Aún no has publicado productos.
            </p>
            <p className="mt-3 text-sm text-slate-300">
              Empieza creando tu primer artículo y decide si quieres publicarlo
              como activo o dejarlo inactivo.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800">
            <div className="grid gap-px bg-slate-800 sm:grid-cols-[1.8fr_0.8fr_0.8fr_1fr]">
              <div className="bg-slate-950/90 px-4 py-3 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                Producto
              </div>
              <div className="bg-slate-950/90 px-4 py-3 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                Precio
              </div>
              <div className="bg-slate-950/90 px-4 py-3 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                Estado
              </div>
              <div className="bg-slate-950/90 px-4 py-3 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                Fecha
              </div>

              {products.map((product) => (
                <div
                  key={product.id}
                  className="contents text-sm text-slate-200"
                >
                  <div className="bg-slate-950/70 px-4 py-4">
                    <p className="font-semibold text-white">{product.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-400">
                      {product.description}
                    </p>
                  </div>
                  <div className="bg-slate-950/70 px-4 py-4">
                    {formatCurrency(product.price)}
                  </div>
                  <div className="bg-slate-950/70 px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        product.status === "active"
                          ? "bg-emerald-500/15 text-emerald-200"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {product.status === "active" ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                  <div className="bg-slate-950/70 px-4 py-4 text-slate-400">
                    {formatDate(product.created_at)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
