import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Product, ProductInsert } from "@/lib/types";

type Success<T> = { data: T };
type Failure = { error: string };

function getClientOrError(): Success<NonNullable<ReturnType<typeof getSupabaseBrowserClient>>> | Failure {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return {
      error:
        "Supabase no está configurado. Revisa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  return { data: supabase };
}

export async function ensureUserProfile(userId: string, email?: string | null) {
  const result = getClientOrError();

  if ("error" in result) {
    return result;
  }

  const { error } = await result.data.from("users_profiles").upsert(
    {
      account_type: "free",
      email,
      user_id: userId,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return { error: error.message };
  }

  return { data: true };
}

export async function fetchActiveProducts(): Promise<Success<Product[]> | Failure> {
  const result = getClientOrError();

  if ("error" in result) {
    return result;
  }

  const { data, error } = await result.data
    .from("products")
    .select("id, user_id, title, description, price, status, created_at")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { data: (data ?? []) as Product[] };
}

export async function fetchUserProducts(userId: string): Promise<Success<Product[]> | Failure> {
  const result = getClientOrError();

  if ("error" in result) {
    return result;
  }

  const { data, error } = await result.data
    .from("products")
    .select("id, user_id, title, description, price, status, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { data: (data ?? []) as Product[] };
}

export async function countUserActiveProducts(
  userId: string,
): Promise<Success<number> | Failure> {
  const result = getClientOrError();

  if ("error" in result) {
    return result;
  }

  const { count, error } = await result.data
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "active");

  if (error) {
    return { error: error.message };
  }

  return { data: count ?? 0 };
}

export async function createProduct(
  values: ProductInsert,
): Promise<Success<Product> | Failure> {
  const result = getClientOrError();

  if ("error" in result) {
    return result;
  }

  const { data, error } = await result.data
    .from("products")
    .insert(values)
    .select("id, user_id, title, description, price, status, created_at")
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data: data as Product };
}
