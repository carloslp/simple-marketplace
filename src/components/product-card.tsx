import { formatCurrency, formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/70 p-5 transition hover:-translate-y-1 hover:border-cyan-400/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Publicado</p>
          <p className="mt-2 text-sm text-slate-300">
            {formatDate(product.created_at)}
          </p>
        </div>
        <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
          Activo
        </span>
      </div>

      <h3 className="mt-6 text-xl font-semibold text-white">{product.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-300">
        {product.description}
      </p>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Precio</p>
          <p className="mt-2 text-2xl font-semibold text-white">
            {formatCurrency(product.price)}
          </p>
        </div>
      </div>
    </article>
  );
}
