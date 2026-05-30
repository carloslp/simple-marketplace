import type { Product, ProductStatus } from "@/lib/types";

export const MAX_ACTIVE_PRODUCTS = 5;

export const PRODUCT_STATUS_OPTIONS: Array<{
  label: string;
  value: ProductStatus;
}> = [
  { label: "Activo", value: "active" },
  { label: "Inactivo", value: "inactive" },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-1",
    user_id: "demo-user",
    title: "Bicicleta urbana",
    description:
      "Modelo ligero con 7 velocidades, ideal para desplazamientos diarios por ciudad.",
    price: 349.99,
    status: "active",
    created_at: "2026-05-20T10:15:00.000Z",
  },
  {
    id: "demo-2",
    user_id: "demo-user",
    title: "Cámara instantánea",
    description:
      "Incluye funda, batería recargable y carrete inicial para empezar a capturar momentos.",
    price: 129.5,
    status: "active",
    created_at: "2026-05-22T16:30:00.000Z",
  },
  {
    id: "demo-3",
    user_id: "demo-user",
    title: "Escritorio de madera",
    description:
      "Superficie amplia con acabado natural y cajón lateral para home office o estudio.",
    price: 219,
    status: "active",
    created_at: "2026-05-24T08:45:00.000Z",
  },
];
