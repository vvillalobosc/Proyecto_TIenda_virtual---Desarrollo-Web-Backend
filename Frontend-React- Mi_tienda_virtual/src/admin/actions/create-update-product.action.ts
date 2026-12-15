import { tiendaApi } from "@/api/tiendaApi";
import type { Product } from "@/interfaces/product.interface";
import { sleep } from "@/lib/sleep";

export const createUpdateProductAction = async (
  productLike: Partial<Product>,
): Promise<Product> => {
  await sleep(1500);

  const {
    id,
    title,
    price,
    description,
    slug,
    stock,
    sizes,
    gender,
    tags,
    images,
  } = productLike;

  const isCreating = id === "new";
  const productData = {
    title,
    price: Number(price || 0),
    description,
    slug,
    stock: Number(stock || 0),
    sizes,
    gender,
    tags,
    images,
  };

  const { data } = await tiendaApi<Product>({
    url: isCreating ? "/products" : `/products/${id}`,
    method: isCreating ? "POST" : "PATCH",
    data: productData,
  });

  return data;
};
