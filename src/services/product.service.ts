import { Product } from "../types/product";
import { v4 as uuidv4, validate as isUuid } from "uuid";

const products: Product[] = [];

export const productService = {
  getAll: async () => products,

  getById: async (id: string) => {
    if (!isUuid(id)) throw new Error("INVALID_ID");

    const product = products.find((p) => p.id === id);
    if (!product) throw new Error("NOT_FOUND");

    return product;
  },

  create: async (data: Omit<Product, "id">) => {
    const product: Product = {
      id: uuidv4(),
      ...data,
    };

    products.push(product);
    return product;
  },

  update: async (id: string, data: Omit<Product, "id">) => {
    if (!isUuid(id)) throw new Error("INVALID_ID");

    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("NOT_FOUND");

    products[index] = { id, ...data };
    return products[index];
  },

  delete: async (id: string) => {
    if (!isUuid(id)) throw new Error("INVALID_ID");

    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("NOT_FOUND");

    products.splice(index, 1);
  },
};
