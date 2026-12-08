
import {
  addFavorite,
  removeFavorite,
  isFavorite,
  getFavorites,
} from "./favorites.js";

import { calculateNutrition } from "./nutritionCalculator.js";
import { addFoodToComparison } from "./compare.js";

// Get USDA nutrient value
function getNutrient(food, nutrientName) {
  const nutrient = food.foodNutrients?.find(
    (item) =>
      (item.nutrientName || "").toLowerCase() ===
      nutrientName.toLowerCase()
  );

  return Number(nutrient?.value ?? 0);
}

// Extract USDA nutrition
function getFoodNutrition(food) {
  const nutrients = food.foodNutrients || [];

  const energy =
    nutrients.find(
      (item) =>
        (item.nutrientName || "").toLowerCase() === "energy" &&
        (item.unitName || "").toLowerCase() === "kcal"
    ) ||
    nutrients.find(
      (item) =>
        (item.nutrientName || "").toLowerCase() === "energy"
    );

  let calories = Number(energy?.value ?? 0);

  if ((energy?.unitName || "").toLowerCase() === "kj") {
    calories /= 4.184;
  }

  return {
    calories,
    proteins: getNutrient(food, "Protein"),
    carbohydrates: getNutrient(food, "Carbohydrate, by difference"),
    fat: getNutrient(food, "Total lipid (fat)"),
    fiber: getNutrient(food, "Fiber, total dietary"),
    sugars: getNutrient(food, "Sugars, Total"),
  };
}

// Create nutrition row
function createNutritionRow(label, value, unit = "g") {
  const row = document.createElement("p");

  const number = Number(value);

  row.textContent = Number.isFinite(number)
    ? `${label}: ${number.toFixed(2)} ${unit}`
    : `${label}: Not available`;

  return row;
}

// Display calculated nutrition
function displayCalculatedNutrition(container, nutrition, quantity) {
  const result = calculateNutrition(nutrition, quantity);

  container.replaceChildren();

  const heading = document.createElement("h4");
  heading.textContent = `Nutrition for ${quantity} g`;

  container.appendChild(heading);

  [
    ["Calories", result.calories, "kcal"],
    ["Protein", result.proteins, "g"],
    ["Carbohydrates", result.carbohydrates, "g"],
    ["Total Fat", result.fat, "g"],
    ["Fiber", result.fiber, "g"],
    ["Sugars", result.sugars, "g"],
  ].forEach(([label, value, unit]) => {
    container.appendChild(createNutritionRow(label, value, unit));
  });
}

// Create portion calculator
function createPortionCalculator(nutrition) {
  const calculator = document.createElement("div");
  calculator.classList.add("portion-calculator");

  const heading = document.createElement("h4");
  heading.textContent = "Portion Calculator";

  const selectLabel = document.createElement("label");
  selectLabel.textContent = "Select quantity (grams):";

  const select = document.createElement("select");
  select.classList.add("quantity-select");

  [50, 100, 150, 200, 250].forEach((amount) => {
    const option = document.createElement("option");
    option.value = amount;
    option.textContent = `${amount} g`;
    option.selected = amount === 100;
    select.appendChild(option);
  });

  selectLabel.appendChild(select);

  const customLabel = document.createElement("label");
  customLabel.textContent = "Custom quantity (g):";

  const customInput = document.createElement("input");
  customInput.type = "number";
  customInput.min = "1";
  customInput.max = "5000";
  customInput.placeholder = "Enter grams";

  customLabel.appendChild(customInput);

  const output = document.createElement("div");
  output.classList.add("calculated-nutrition");
  output.setAttribute("aria-live", "polite");

  displayCalculatedNutrition(output, nutrition, 100);

  select.addEventListener("change", () => {
    customInput.value = "";
    displayCalculatedNutrition(output, nutrition, Number(select.value));
  });

  customInput.addEventListener("input", () => {
    const quantity = Number(customInput.value);

    if (customInput.value === "") {
      displayCalculatedNutrition(output, nutrition, Number(select.value));
      return;
    }

    if (quantity >= 1 && quantity <= 5000) {
      displayCalculatedNutrition(output, nutrition, quantity);
    } else {
      output.textContent = "Enter a quantity between 1 and 5000 grams.";
    }
  });

  calculator.append(heading, selectLabel, customLabel, output);

  return calculator;
}

// Create favorite button for USDA and OFF
function createFavoriteButton(food, nutrition) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("favorite-button");

  function updateButton() {
    button.textContent = isFavorite(food)
      ? "♥ Remove from Favorites"
      : "♡ Add to Favorites";
  }

  updateButton();

  button.addEventListener("click", () => {
    if (isFavorite(food)) {
      removeFavorite(food);
    } else {
      addFavorite({
        ...food,
        nutrients: nutrition,
      });
    }

    updateButton();
    displayFavorites();
  });

  return button;
}

// Create comparison button
function createCompareButton(food, nutrition) {
  const button = document.createElement("button");

  button.type = "button";
  button.classList.add("compare-button");
  button.textContent = "Add to Compare";

  button.addEventListener("click", () => {
    addFoodToComparison({
      ...food,
      nutrients: nutrition,
    });
  });

  return button;
}

// Create detailed nutrition section
function createNutritionDetails(nutrition) {
  const details = document.createElement("section");
  details.classList.add("food-details");
  details.hidden = true;

  const heading = document.createElement("h4");
  heading.textContent = "Detailed Nutrition Information";

  const description = document.createElement("p");
  description.textContent = "Nutritional values per 100 g.";

  const values = document.createElement("div");
  values.classList.add("nutrition-details");

  [
    ["Calories", nutrition.calories, "kcal"],
    ["Protein", nutrition.proteins, "g"],
    ["Carbohydrates", nutrition.carbohydrates, "g"],
    ["Total Fat", nutrition.fat, "g"],
    ["Fiber", nutrition.fiber, "g"],
    ["Sugars", nutrition.sugars, "g"],
  ].forEach(([label, value, unit]) => {
    values.appendChild(createNutritionRow(label, value, unit));
  });

  details.append(heading, description, values);

  return details;
}

// Create a reusable food card
function createFoodCard({
  name,
  brand,
  type,
  image,
  food,
  nutrition,
  showCalculator = true,
}) {
  const card = document.createElement("article");
  card.classList.add("food-card");

  const title = document.createElement("h3");
  title.textContent = name || "Unknown food";

  if (image) {
    const productImage = document.createElement("img");
    productImage.src = image;
    productImage.alt = name || "Food product";
    productImage.loading = "lazy";
    productImage.classList.add("product-image");

    productImage.addEventListener("error", () => {
      productImage.remove();
    });

    card.appendChild(productImage);
  }

  card.appendChild(title);

  if (brand) {
    const brandElement = document.createElement("p");
    brandElement.textContent = `Brand: ${brand}`;
    card.appendChild(brandElement);
  }

  if (type) {
    const typeElement = document.createElement("p");
    typeElement.textContent = `Type: ${type}`;
    card.appendChild(typeElement);
  }

  const summary = document.createElement("div");
  summary.classList.add("nutrition-details");

  [
    ["Calories", nutrition.calories, "kcal"],
    ["Protein", nutrition.proteins, "g"],
    ["Carbohydrates", nutrition.carbohydrates, "g"],
    ["Fat", nutrition.fat, "g"],
  ].forEach(([label, value, unit]) => {
    summary.appendChild(createNutritionRow(label, value, unit));
  });

  const details = createNutritionDetails(nutrition);

  const detailsButton = document.createElement("button");
  detailsButton.type = "button";
  detailsButton.classList.add("details-button");
  detailsButton.textContent = "View Details";

  detailsButton.addEventListener("click", () => {
    details.hidden = !details.hidden;
    detailsButton.textContent = details.hidden
      ? "View Details"
      : "Hide Details";
  });

  card.append(summary, detailsButton, details);

  if (showCalculator) {
    card.appendChild(createPortionCalculator(nutrition));
  }

  card.append(
    createFavoriteButton(food, nutrition),
    createCompareButton(food, nutrition)
  );

  return card;
}

// Display USDA food search results
export function displayUSDAFoods(data) {
  const resultsContainer = document.querySelector("#food-results");

  if (!resultsContainer) return;

  resultsContainer.replaceChildren();

  const foods = data.foods || [];

  if (foods.length === 0) {
    resultsContainer.textContent = "No foods found.";
    return;
  }

  foods.forEach((food) => {
    const nutrition = getFoodNutrition(food);

    const foodData = {
      source: "usda",
      fdcId: food.fdcId,
      description: food.description,
      dataType: food.dataType,
    };

    const card = createFoodCard({
      name: food.description,
      type: food.dataType,
      food: foodData,
      nutrition,
    });

    card.dataset.fdcId = String(food.fdcId);

    resultsContainer.appendChild(card);
  });
}


// Normalize Open Food Facts nutrition data
function normalizeOFFNutrition(product) {
  const nutrients = product.nutriments || product.nutrients || {};

  function getValue(apiKey, directKey) {
    const value = nutrients[apiKey] ?? product[directKey];

    if (value === undefined || value === null || value === "") {
      return 0;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  return {
    calories: getValue("energy-kcal_100g", "calories"),
    proteins: getValue("proteins_100g", "proteins"),
    carbohydrates: getValue("carbohydrates_100g", "carbohydrates"),
    fat: getValue("fat_100g", "fat"),
    fiber: getValue("fiber_100g", "fiber"),
    sugars: getValue("sugars_100g", "sugars"),
  };
}


// Display multiple Open Food Facts products
export function displayProduct(products) {
  const resultsContainer = document.querySelector("#food-results");

  if (!resultsContainer) return;

  resultsContainer.replaceChildren();

  // Support both a single product and an array of products
  const productList = Array.isArray(products) ? products : [products];

  if (productList.length === 0) {
    resultsContainer.textContent = "No products found.";
    return;
  }

  productList.forEach((product) => {
    const nutrition = product.nutrients || normalizeOFFNutrition(product);

    const foodData = {
      source: "off",
      barcode: product.barcode || product.code || "",
      name: product.name || product.product_name || "Unknown product",
      brand: product.brand || product.brands || "Unknown brand",
      image: product.image || product.image_url || "",
    };

    const card = createFoodCard({
      name: foodData.name,
      brand: foodData.brand,
      image: foodData.image,
      type: "Open Food Facts",
      food: foodData,
      nutrition,
      showCalculator: true,
    });

    card.dataset.barcode = foodData.barcode;

    resultsContainer.appendChild(card);
  });
}

// Display saved favorite foods
export function displayFavorites() {
  const favoritesContainer = document.querySelector("#favorites-container");

  if (!favoritesContainer) return;

  const favorites = getFavorites();

  favoritesContainer.replaceChildren();

  if (favorites.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = "You have no favorite foods yet.";
    favoritesContainer.appendChild(message);
    return;
  }

  favorites.forEach((food) => {
    const nutrition = food.nutrients || {};

    const isOFF = food.source === "off";

    const card = createFoodCard({
      name: food.description || food.name,
      brand: food.brand,
      type: isOFF ? "Open Food Facts" : food.dataType || "USDA",
      image: food.image,
      food,
      nutrition,
      showCalculator: false,
    });

    card.classList.add("favorite-card");

    const favoriteButton = card.querySelector(".favorite-button");
    const compareButton = card.querySelector(".compare-button");

    if (favoriteButton) favoriteButton.remove();
    if (compareButton) compareButton.remove();

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.classList.add("remove-favorite-button");
    removeButton.textContent = "Remove from Favorites";

    removeButton.addEventListener("click", () => {
      removeFavorite(food);
      displayFavorites();

      // Update matching search card button
      const selector = isOFF
        ? `[data-barcode="${food.barcode}"]`
        : `[data-fdc-id="${food.fdcId}"]`;

      const searchCard = document.querySelector(
        `#food-results .food-card${selector}`
      );

      const searchFavoriteButton = searchCard?.querySelector(
        ".favorite-button"
      );

      if (searchFavoriteButton) {
        searchFavoriteButton.textContent = "♡ Add to Favorites";
      }
    });

    card.appendChild(removeButton);
    favoritesContainer.appendChild(card);
  });
}
