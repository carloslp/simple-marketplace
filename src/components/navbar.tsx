"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";

export function Navbar() {
  const router = useRouter();
  const { isLoading, signOut, user } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <Link className="text-lg font-semibold text-white" href="/">
            Simple Marketplace
          </Link>
          <p className="mt-1 text-sm text-slate-400">
            Publica, gestiona y descubre artículos activos.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-200">
          <Link
            className="rounded-full px-3 py-2 transition hover:bg-slate-900 hover:text-white"
            href="/"
          >
            Inicio
          </Link>
          <Link
            className="rounded-full px-3 py-2 transition hover:bg-slate-900 hover:text-white"
            href="/dashboard"
          >
            Mi perfil / Dashboard
          </Link>

          {user ? (
            <button
              className="rounded-full bg-slate-800 px-4 py-2 text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? "Saliendo…" : "Logout"}
            </button>
          ) : (
            <Link
              className="rounded-full bg-cyan-400 px-4 py-2 text-slate-950 transition hover:bg-cyan-300"
              href="/auth"
            >
              {isLoading ? "Cargando…" : "Login"}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
