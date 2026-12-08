
/**
 * Calculate nutrition values for a selected food quantity.
 * Original values are based on 100 grams.
 *
 * @param {Object} food - Food nutritional information.
 * @param {number} quantity - Quantity in grams.
 * @returns {Object} Calculated nutritional values.
 */
export function calculateNutrition(food, quantity) {
  if (!food || !Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Please provide valid food data and quantity.");
  }

  const factor = quantity / 100;

  return {
    calories: (food.calories || 0) * factor,
    proteins: (food.proteins || 0) * factor,
    carbohydrates: (food.carbohydrates || 0) * factor,
    fat: (food.fat || 0) * factor,
    fiber: (food.fiber || 0) * factor,
    sugars: (food.sugars || 0) * factor,
  };
}

// Format nutrition values
export function formatNutrition(nutrition) {
  return {
    calories: `${nutrition.calories.toFixed(2)} kcal`,
    proteins: `${nutrition.proteins.toFixed(2)} g`,
    carbohydrates: `${nutrition.carbohydrates.toFixed(2)} g`,
    fat: `${nutrition.fat.toFixed(2)} g`,
    fiber: `${nutrition.fiber.toFixed(2)} g`,
    sugars: `${nutrition.sugars.toFixed(2)} g`,
  };
}
