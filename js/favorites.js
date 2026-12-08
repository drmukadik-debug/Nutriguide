
const FAVORITES_KEY = "nutriguide-favorites";

// Generate a unique identifier for each food source
function getFoodId(food) {
  if (!food) return null;

  if (typeof food === "object") {
    if (food.source === "off" && food.barcode) {
      return `off-${food.barcode}`;
    }

    if (food.fdcId !== undefined && food.fdcId !== null) {
      return `usda-${food.fdcId}`;
    }

    return null;
  }

  // Support existing USDA calls using only fdcId
  return `usda-${food}`;
}

// Get all favorite foods
export function getFavorites() {
  try {
    const storedFavorites = localStorage.getItem(FAVORITES_KEY);

    if (!storedFavorites) {
      return [];
    }

    const favorites = JSON.parse(storedFavorites);

    return Array.isArray(favorites) ? favorites : [];
  } catch (error) {
    console.error("Unable to read favorites:", error);
    return [];
  }
}

// Save favorites to localStorage
function saveFavorites(favorites) {
  try {
    localStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(favorites)
    );

    return true;
  } catch (error) {
    console.error("Unable to save favorites:", error);
    return false;
  }
}

// Add a food to favorites
export function addFavorite(food) {
  const foodId = getFoodId(food);

  if (!foodId) {
    console.error("Invalid food: missing identifier.");
    return false;
  }

  const favorites = getFavorites();

  const alreadyExists = favorites.some(
    (favorite) => getFoodId(favorite) === foodId
  );

  if (alreadyExists) {
    return false;
  }

  favorites.push(food);

  return saveFavorites(favorites);
}

// Remove a food from favorites
export function removeFavorite(foodOrId) {
  const foodId = getFoodId(foodOrId);

  if (!foodId) {
    return false;
  }

  const favorites = getFavorites();

  const updatedFavorites = favorites.filter(
    (food) => getFoodId(food) !== foodId
  );

  return saveFavorites(updatedFavorites);
}

// Check if a food is already a favorite
export function isFavorite(foodOrId) {
  const foodId = getFoodId(foodOrId);

  if (!foodId) {
    return false;
  }

  return getFavorites().some(
    (food) => getFoodId(food) === foodId
  );
}
