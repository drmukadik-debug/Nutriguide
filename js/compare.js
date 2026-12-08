
const MAX_COMPARE_ITEMS = 3;

let comparedFoods = [];

// Generate a unique identifier for USDA and Open Food Facts
function getFoodId(food) {
    if (food.source === "off") {
        const barcode = food.barcode || food.code;

        if (!barcode) {
            return null;
        }

        return `off-${barcode}`;
    }

    if (food.fdcId) {
        return `usda-${food.fdcId}`;
    }

    return null;
}

// Add a food to the comparison list
export function addFoodToComparison(food) {
    const foodId = getFoodId(food);

    if (!foodId) {
        alert("Unable to identify this food.");
        return;
    }

    const alreadyExists = comparedFoods.some(
        (item) => getFoodId(item) === foodId
    );

    if (alreadyExists) {
        alert("This food is already in the comparison list.");
        return;
    }

    if (comparedFoods.length >= MAX_COMPARE_ITEMS) {
        alert("You can compare a maximum of three foods.");
        return;
    }

    comparedFoods.push(food);
    renderComparison();
}

// Remove a food from comparison
export function removeFoodFromComparison(foodId) {
    comparedFoods = comparedFoods.filter(
        (food) => getFoodId(food) !== foodId
    );

    renderComparison();
}

// Display the comparison table
export function renderComparison() {
    const container = document.querySelector("#compare-container");

    if (!container) {
        console.error("Comparison container not found.");
        return;
    }

    container.replaceChildren();

    if (comparedFoods.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent =
            "No foods selected for comparison yet.";

        container.append(message);
        return;
    }

    const table = document.createElement("table");
    table.className = "comparison-table";

    const nutrients = [
        ["Calories", "calories", "kcal"],
        ["Protein", "proteins", "g"],
        ["Carbohydrates", "carbohydrates", "g"],
        ["Fat", "fat", "g"],
        ["Fiber", "fiber", "g"],
        ["Sugars", "sugars", "g"],
    ];

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const nutrientHeading = document.createElement("th");
    nutrientHeading.textContent = "Nutrient";
    headerRow.append(nutrientHeading);

    comparedFoods.forEach((food) => {
        const heading = document.createElement("th");
        heading.textContent =
            food.description || food.name || "Unknown food";

        headerRow.append(heading);
    });

    thead.append(headerRow);
    table.append(thead);

    const tbody = document.createElement("tbody");

    nutrients.forEach(([label, key, unit]) => {
        const row = document.createElement("tr");

        const nutrientCell = document.createElement("th");
        nutrientCell.scope = "row";
        nutrientCell.textContent = label;
        row.append(nutrientCell);

        comparedFoods.forEach((food) => {
            const cell = document.createElement("td");
            const value = food.nutrients?.[key];

            cell.textContent =
                value === null || value === undefined || value === ""
                    ? "Not available"
                    : `${Number(value).toFixed(2)} ${unit}`;

            row.append(cell);
        });

        tbody.append(row);
    });

    table.append(tbody);
    container.append(table);

    const removeContainer = document.createElement("div");
    removeContainer.className = "comparison-remove-list";

    comparedFoods.forEach((food) => {
        const foodId = getFoodId(food);
        const foodName =
            food.description || food.name || "food";

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = `Remove ${foodName}`;

        button.addEventListener("click", () => {
            removeFoodFromComparison(foodId);
        });

        removeContainer.append(button);
    });

    container.append(removeContainer);
}
