
import {
  searchUSDAFoods,
  getOpenFoodFactsProduct,
} from "./api.js";

async function testAPIs() {
  try {
    // Test USDA API
    const usdaData = await searchUSDAFoods("banana");
    console.log("USDA results:", usdaData);

    // Test Open Food Facts API
    const offData = await getOpenFoodFactsProduct("0737628064502");
    console.log("Open Food Facts results:", offData);

  } catch (error) {
    console.error("API test failed:", error);
  }
}

testAPIs();
