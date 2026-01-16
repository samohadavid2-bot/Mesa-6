import recipes from "./recipes.js";
import { openRecipePopup, closeRecipePopup } from "./recipesPopup.js";
window.closeRecipePopup = closeRecipePopup;


const foodList = document.querySelector(".foodList");
if (!foodList) {
  console.error("foodList not found");
}



let ate = JSON.parse(localStorage.getItem("ateList") || "[]");
//console.log(ate);

// craet num of g for the food 

// the input of the search 
const foodSearch = document.querySelector(".foodSearch");
const searchInput = document.querySelector(".search-input");
const addBtn = document.querySelector(".addBtn")
const selectFoodDiv = document.querySelector(".selectFood");


function createRecipeCard() {
  const card = document.createElement("div");
  card.className = "recipe-card";

  card.innerHTML = `
    <div class="image-box">
      <div class="image-info">
        <span class="time"></span>
      </div>
    </div>

    <div class="recipe-content">
      <div class="recipe-title-row">
        <p class="recipe-title"></p>
        <button class="add-btn">+</button>
      </div>

      <div class="nutrition">
        <div class="nut cal">
          <p class="nut-label">CAL</p>
          <p class="nut-value calories"></p>
        </div>
        <div class="nut pro">
          <p class="nut-label">PRO</p>
          <p class="nut-value protein"></p>
        </div>
        <div class="nut carb">
          <p class="nut-label">CARB</p>
          <p class="nut-value carbs"></p>
        </div>
        <div class="nut fat">
          <p class="nut-label">FAT</p>
          <p class="nut-value fats"></p>
        </div>
      </div>

      <p class="view-recipe">Tap to view full recipe</p>
    </div>
  `;

  return card;
}



export default function add(recipe) {
  let proteinG = Number(localStorage.getItem("pro")) || 0;
  let calories = Number(localStorage.getItem("cal")) || 0;
  let carbsG = Number(localStorage.getItem("car")) || 0;
  let fatG = Number(localStorage.getItem("fat")) || 0;

  proteinG += recipe.protein;
  calories += recipe.calories;
  carbsG += recipe.carbs;
  fatG += recipe.fat;

  localStorage.setItem("pro", proteinG);
  localStorage.setItem("cal", calories);
  localStorage.setItem("car", carbsG);
  localStorage.setItem("fat", fatG);

  //add to food list 
  ate.push(recipe);
  //console.log("ate:" + ate );

  localStorage.setItem("ateList", JSON.stringify(ate));
}

/**
 * הכנסת הנתונים לכל כרטיס
 */

function displayRecipes(list) {
  for (let i = 0; i < list.length; i++) {
    const recipe = list[i];
    const card = createRecipeCard();

    // 1. הגדרת רקע תמונה - זה היה תקין:
    card.querySelector(".image-box").style.backgroundImage = `url(${recipe.image})`;
    // 2. תיקון: שימוש ב-prepTime במקום prepTimeMinutes
    card.querySelector(".time").textContent = `⏱ ${recipe.prepTime} min`;
    card.querySelector(".recipe-title").textContent = recipe.name;
    // 3. הוספת יחידת מידה לקלוריות (אופציונלי אך מומלץ)
    card.querySelector(".calories").textContent = recipe.calories; // נשאר CAL כי זה כתוב בכרטיס
    card.querySelector(".protein").textContent = recipe.protein + "g";
    card.querySelector(".carbs").textContent = recipe.carbs + "g";
    // ה-fat תקין (recipe.fat)
    card.querySelector(".fats").textContent = recipe.fat + "g";

    // choos the food and add the num 
    const addBtn = card.querySelector(".add-btn");

    // craet add event listner about every food 
    addBtn.addEventListener("click", () => {
      window.location.assign("index.html");
      add(recipe)
    });

    card.addEventListener("click", () => {
      openRecipePopup(recipe);
    })

    /*
    let showList = [];
    if (recipe.id >= 20 && recipe.id <= 30) {
      showList.push(recipe);
    }
    console.log(showList);
    */

    foodList.appendChild(card);

  }

}

displayRecipes(recipes);




// search 




// array the slect food that the user choice 
let selectFood = [];

function selectFoodList(food) {
  const div = document.createElement("div");
  div.className = "selectFoodList";

  div.innerHTML = `
    <p class="foodName">${food}</p> 
    <button class="delteSelectBtn">X</button>
  `;

  const deleteBtn = div.querySelector(".delteSelectBtn");

  deleteBtn.
    addEventListener("click", () => {
      // 1. מחיקה מה־DOM
      div.remove();

      // 2. מחיקה מה־array
      selectFood = selectFood.filter(item => item !== food);

      // 3. עדכון החיפוש
      filterRecipes();
    });

  return div;
}

function filterRecipes() {
  foodList.innerHTML = "";

  if (selectFood.length === 0) {
    displayRecipes(recipes);
    return;
  }

  const matchedRecipes = recipes.filter(recipe =>
    selectFood.every(selectedItem =>
      // לבדוק אם אחד המרכיבים מתאים
      recipe.ingredients.some(ing =>
        ing.item.toLowerCase().includes(selectedItem.toLowerCase())
      )
      // או אם שם המתכון עצמו מתאים
      || recipe.name.toLowerCase().includes(selectedItem.toLowerCase())
    )
  );

  if (matchedRecipes.length === 0) {
    const msg = document.createElement("p");
    msg.textContent = "No recipes found with these ingredients or names 😕";
    msg.style.padding = "20px";
    foodList.appendChild(msg);
    return;
  }

  displayRecipes(matchedRecipes);
}



function clickBtn() {
  const value = searchInput.value.trim();
  if (!value) return;

  // למנוע כפילויות (מומלץ)
  if (selectFood.includes(value)) return;

  selectFood.push(value);

  const div = selectFoodList(value);
  selectFoodDiv.appendChild(div);

  searchInput.value = "";

  filterRecipes();
}

// when the user click on the Enter or click the button 
// בדיקה שפתור ההוספה קיים בדף הנוכחי
if (addBtn) {
  addBtn.addEventListener("click", clickBtn);
}

// בדיקה ששדה החיפוש קיים בדף הנוכחי
if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      clickBtn();
    }
  });
}





//console.log(recipes.ingredients)
