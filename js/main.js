
/* ==============================
   NUTRIGUIDE - MAIN MODULE
================================= */

// Select HTML elements
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const statusMessage = document.querySelector("#status-message");

// Listen for form submission
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchTerm = searchInput.value.trim();

  if (!searchTerm) {
    statusMessage.textContent = "Please enter a food name.";
    return;
  }

  statusMessage.textContent = `You searched for: ${searchTerm}`;

  console.log("Search term:", searchTerm);
});
