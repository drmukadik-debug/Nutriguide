
const USDA_BASE_URL = "https://api.nal.usda.gov/fdc/v1";
const OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/api/v2";

const USDA_API_KEY = import.meta.env.VITE_USDA_API_KEY;

// Search foods using USDA FoodData Central
export async function searchUSDAFoods(searchTerm) {
  // Validate search term
  if (!searchTerm || !searchTerm.trim()) {
    throw new Error("Please enter a food name.");
  }

  // Validate API key
  if (!USDA_API_KEY) {
    throw new Error(
      "USDA API key is missing. Check your .env file."
    );
  }

  const url = `${USDA_BASE_URL}/foods/search?api_key=${USDA_API_KEY}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: searchTerm.trim(),
      pageSize: 12,
      dataType: ["Foundation", "SR Legacy"],
    }),
  });

  if (!response.ok) {
    const errorDetails = await response.text();

    throw new Error(
      `USDA API error (${response.status}): ${errorDetails}`
    );
  }

  const data = await response.json();

  console.log("USDA search results:", data);

  return data;
}

// Get detailed nutritional information from USDA
export async function getUSDAFoodDetails(foodId) {
  // Validate food ID
  if (!foodId) {
    throw new Error("A valid USDA food ID is required.");
  }

  // Validate API key
  if (!USDA_API_KEY) {
    throw new Error("USDA API key is missing.");
  }

  const url = `${USDA_BASE_URL}/food/${foodId}?api_key=${USDA_API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    const errorDetails = await response.text();

    throw new Error(
      `USDA details error (${response.status}): ${errorDetails}`
    );
  }

  return response.json();
}

// Search packaged products using Open Food Facts barcode
export async function getOpenFoodFactsProduct(barcode) {
  // Validate barcode
  if (!barcode || !barcode.trim()) {
    throw new Error("Please enter a valid barcode.");
  }

  const url = `${OPEN_FOOD_FACTS_URL}/product/${encodeURIComponent(barcode.trim())}.json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Open Food Facts error: ${response.status}`
    );
  }

  const data = await response.json();

  if (data.status !== 1) {
    throw new Error("Product not found in Open Food Facts.");
  }

  return data;
}

// Search packaged products by name using Open Food Facts
export async function searchOpenFoodFactsProducts(searchTerm) {
  // Validate search term
  if (!searchTerm || !searchTerm.trim()) {
    throw new Error("Please enter a product name.");
  }

  const url = new URL(
    "https://world.openfoodfacts.org/cgi/search.pl"
  );

  url.searchParams.set("search_terms", searchTerm.trim());
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "12");
  url.searchParams.set(
    "fields",
    "code,product_name,brands,image_url,nutriments,nutrition_grades"
  );

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Open Food Facts search error: ${response.status}`
    );
  }

  const data = await response.json();

  return data.products || [];
}
