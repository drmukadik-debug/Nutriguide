
export function getProductDetails(data) {
  if (data.status !== 1 || !data.product) {
    throw new Error("Product not found");
  }

  const product = data.product;
  const nutrients = product.nutriments || {};

  return {
    name: product.product_name || "Unknown product",
    brand: product.brands || "Unknown brand",
    barcode: product.code,
    calories: nutrients["energy-kcal_100g"] ?? 0,
    proteins: nutrients.proteins_100g ?? 0,
    carbohydrates: nutrients.carbohydrates_100g ?? 0,
    fat: nutrients.fat_100g ?? 0,
    fiber: nutrients.fiber_100g ?? 0,
    sugars: nutrients.sugars_100g ?? 0,
    image: product.image_url || "",
  };
}
