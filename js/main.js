
import {
  searchUSDAFoods,
  searchOpenFoodFactsProducts,
  getOpenFoodFactsProduct,
} from "./api.js";

import {
  displayUSDAFoods,
  displayFavorites,
  displayProduct,
} from "./ui.js";

// Select HTML elements
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchButton = document.querySelector("#search-button");
const searchSource = document.querySelector("#search-source");
const statusMessage = document.querySelector("#status-message");
const resultsContainer = document.querySelector("#food-results");
const resultCount = document.querySelector("#result-count");

// Check required HTML elements
if (
  !searchForm ||
  !searchInput ||
  !searchButton ||
  !statusMessage ||
  !resultsContainer
) {
  console.error("NutriGuide: Required HTML elements were not found.");
} else {
  console.log("NutriGuide JavaScript is running!");

  // Display saved favorites when the page loads
  displayFavorites();

  // Normalize Open Food Facts product data
  function normalizeProduct(product) {
    const nutrients = product.nutriments || {};

    return {
      name: product.product_name || "Unknown product",
      brand: product.brands || "Unknown brand",
      barcode: product.code || "",
      image: product.image_url || "",
      calories: Number(nutrients["energy-kcal_100g"] || 0),
      proteins: Number(nutrients.proteins_100g || 0),
      carbohydrates: Number(nutrients.carbohydrates_100g || 0),
      fat: Number(nutrients.fat_100g || 0),
      fiber: Number(nutrients.fiber_100g || 0),
      sugars: Number(nutrients.sugars_100g || 0),
    };
  }

  // Handle search form submission
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const searchTerm = searchInput.value.trim();
    const selectedSource = searchSource?.value || "usda";

    if (!searchTerm) {
      statusMessage.textContent = "Please enter a food or product name.";
      searchInput.focus();
      return;
    }

    try {
      searchButton.disabled = true;
      searchButton.textContent = "Searching...";
      statusMessage.textContent = "Searching for " + searchTerm + "...";

      resultsContainer.replaceChildren();

      if (resultCount) {
        resultCount.textContent = "";
      }

      // USDA search by food name
      if (selectedSource === "usda") {
        const data = await searchUSDAFoods(searchTerm);

        displayUSDAFoods(data);
        displayFavorites();

        if (resultCount) {
          resultCount.textContent =
            `${data.totalHits || data.foods?.length || 0} foods found`;
        }

        statusMessage.textContent =
          data.foods?.length > 0
            ? "USDA search completed successfully!"
            : "No foods found. Try another search.";
      }

      // Open Food Facts search by product name
      else if (selectedSource === "off-search") {
        const products = await searchOpenFoodFactsProducts(searchTerm);

        if (products.length === 0) {
          statusMessage.textContent =
            "No products found. Try another search.";
          return;
        }


        // Display all products
        const normalizedProducts = products.map(normalizeProduct);
        
        displayProduct(normalizedProducts);

        if (resultCount) {
          resultCount.textContent =
            `${products.length} products found`;
        }

        statusMessage.textContent =
          "Open Food Facts search completed successfully!";
      }

      // Open Food Facts search by barcode
      else if (selectedSource === "off-barcode") {
        const data = await getOpenFoodFactsProduct(searchTerm);

        if (data.status !== 1 || !data.product) {
          throw new Error("Product not found.");
        }

        const product = normalizeProduct({
          ...data.product,
          code: searchTerm,
        });

        displayProduct(product);

        if (resultCount) {
          resultCount.textContent = "1 product found";
        }

        statusMessage.textContent =
          "Product found successfully!";
      }
    } catch (error) {
      console.error("Search error:", error);

      statusMessage.textContent =
        error.message || "Unable to search. Please try again.";
    } finally {
      searchButton.disabled = false;
      searchButton.textContent = "Search";
    }
  });
}
