const USDA_BASE_URL = "https://api.nal.usda.gov/fdc/v1";
const OPEN_FOOD_FACTS_URL =
  "https://world.openfoodfacts.org/api/v2";

// Search foods using USDA
export async function searchUSDAFoods(searchTerm) {
  const url = `${USDA_BASE_URL}/foods/search?api_key=DEMO_KEY`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: searchTerm,
      pageSize: 10,
    }),
  });

  if (!response.ok) {
    throw new Error(`USDA API error: ${response.status}`);
  }

  return response.json();
}

// Search packaged products by barcode
export async function getOpenFoodFactsProduct(barcode) {
  const url = `${OPEN_FOOD_FACTS_URL}/product/${barcode}.json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open Food Facts error: ${response.status}`);
  }

  return response.json();
}
