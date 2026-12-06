export function displayProduct(product) {
  const resultsContainer = document.querySelector("#food-results");

  const card = document.createElement("article");
  card.classList.add("food-card");

  const title = document.createElement("h2");
  title.textContent = product.name;

  const brand = document.createElement("p");
  brand.textContent = `Brand: ${product.brand}`;

  const calories = document.createElement("p");
  calories.textContent = `Calories: ${product.calories} kcal / 100g`;

  const proteins = document.createElement("p");
  proteins.textContent = `Proteins: ${product.proteins} g`;

  const carbohydrates = document.createElement("p");
  carbohydrates.textContent = `Carbohydrates: ${product.carbohydrates} g`;

  const fat = document.createElement("p");
  fat.textContent = `Fat: ${product.fat} g`;

  card.append(title, brand, calories, proteins, carbohydrates, fat);
  resultsContainer.appendChild(card);
}
