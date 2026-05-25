export type ProductStatus = "active" | "inactive";

export type Product = {
  created_at: string;
  description: string;
  id: string;
  price: number;
  status: ProductStatus;
  title: string;
  user_id: string;
};

export type ProductInsert = {
  description: string;
  price: number;
  status: ProductStatus;
  title: string;
  user_id: string;
};
