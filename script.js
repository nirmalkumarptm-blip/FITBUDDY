
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc,
    addDoc,
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {

    const profileForm = document.getElementById("profileForm");

    const dietPlannerCard = document.getElementById("dietPlannerCard");
    const dietPlannerSection = document.getElementById("dietPlannerSection");
    const closeDietPlanner = document.getElementById("closeDietPlanner");

    let currentUser = null;

    
// =====================================
// FITBUDDY DIET PLANNER
// =====================================

const dietForm = document.getElementById("dietForm");
const dietDate = document.getElementById("dietDate");
const dietHistoryDate = document.getElementById("dietHistoryDate");
const dietHistoryList = document.getElementById("dietHistoryList");
const dietMessage = document.getElementById("dietMessage");

function getLocalDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

if (dietDate && dietHistoryDate) {
    dietDate.value = getLocalDate();
    dietHistoryDate.value = getLocalDate();
}


// Nutrition values are approximate.
// Mass-based foods: values per 100 g or 100 ml.
// Piece-based foods: values per piece.

const foodNutrition = {

    "rice": {
        type: "mass",
        calories: 130, protein: 2.7, carbs: 28, fat: 0.3
    },

    "idli": {
        type: "piece",
        calories: 58, protein: 2, carbs: 12, fat: 0.4
    },

    "dosa": {
        type: "piece",
        calories: 133, protein: 3, carbs: 18, fat: 5
    },

    "chapati": {
        type: "piece",
        calories: 104, protein: 3, carbs: 18, fat: 2.5
    },

    "egg": {
        type: "piece",
        calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8
    },

    "boiled egg": {
        type: "piece",
        calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3
    },

    "banana": {
        type: "piece",
        calories: 105, protein: 1.3, carbs: 27, fat: 0.4
    },

    "apple": {
        type: "piece",
        calories: 95, protein: 0.5, carbs: 25, fat: 0.3
    },

    "milk": {
        type: "liquid",
        calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3
    },

    "curd": {
        type: "mass",
        calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3
    },

    "chicken": {
        type: "mass",
        calories: 165, protein: 31, carbs: 0, fat: 3.6
    },

    "sambar": {
        type: "mass",
        calories: 70, protein: 3, carbs: 10, fat: 2
    },

    "pongal": {
        type: "mass",
        calories: 150, protein: 4, carbs: 22, fat: 5
    },

    "upma": {
        type: "mass",
        calories: 120, protein: 3, carbs: 20, fat: 3
    },

    "poori": {
        type: "piece",
        calories: 101, protein: 2, carbs: 12, fat: 5
    },

    "bread": {
        type: "piece",
        calories: 75, protein: 2.5, carbs: 13, fat: 1
    },

    "oats": {
        type: "mass",
        calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9
    },

    "peanuts": {
        type: "mass",
        calories: 567, protein: 26, carbs: 16, fat: 49
    }

};


// CALCULATE NUTRITION

function calculateNutrition(foodName, quantity, unit) {

    const food = foodNutrition[foodName.toLowerCase().trim()];

    if (!food) return null;

    let multiplier = 0;

    if (food.type === "piece") {

        if (unit !== "piece") return null;

        multiplier = quantity;

    } else if (food.type === "mass") {

        if (unit === "g") {
            multiplier = quantity / 100;
        } else if (unit === "cup") {
            multiplier = (quantity * 150) / 100;
        } else if (unit === "serving") {
            multiplier = (quantity * 150) / 100;
        } else {
            return null;
        }

    } else if (food.type === "liquid") {

        if (unit === "ml") {
            multiplier = quantity / 100;
        } else if (unit === "cup") {
            multiplier = (quantity * 240) / 100;
        } else if (unit === "serving") {
            multiplier = (quantity * 240) / 100;
        } else {
            return null;
        }

    }

    return {
        calories: Number((food.calories * multiplier).toFixed(1)),
        protein: Number((food.protein * multiplier).toFixed(1)),
        carbs: Number((food.carbs * multiplier).toFixed(1)),
        fat: Number((food.fat * multiplier).toFixed(1))
    };

}


// LOAD FOOD HISTORY

async function loadDietEntries(date) {

    if (!currentUser || !date) return;

    try {

        const entriesRef = collection(
            db,
            "users",
            currentUser.uid,
            "dietEntries"
        );

        const entriesQuery = query(
            entriesRef,
            where("date", "==", date)
        );

        const snapshot = await getDocs(entriesQuery);

        const entries = [];

        snapshot.forEach(documentSnapshot => {
            entries.push(documentSnapshot.data());
        });

        entries.sort((a, b) => {
            return (b.createdAt || 0) - (a.createdAt || 0);
        });

        renderDietHistory(entries);

        if (dietDate && date === dietDate.value) {
            updateDietSummary(entries);
        }

    } catch (error) {

        console.error("Diet history error:", error);

        if (dietHistoryList) {
            dietHistoryList.textContent =
                "Unable to load food history.";
        }

    }

}


// UPDATE NUTRITION SUMMARY

function updateDietSummary(entries) {

    const totals = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    };

    entries.forEach(entry => {

        totals.calories += entry.calories;
        totals.protein += entry.protein;
        totals.carbs += entry.carbs;
        totals.fat += entry.fat;

    });

    document.getElementById("caloriesConsumed").textContent =
        totals.calories.toFixed(1);

    document.getElementById("proteinConsumed").textContent =
        totals.protein.toFixed(1);

    document.getElementById("carbsConsumed").textContent =
        totals.carbs.toFixed(1);

    document.getElementById("fatConsumed").textContent =
        totals.fat.toFixed(1);

}


// DISPLAY FOOD HISTORY

function renderDietHistory(entries) {

    if (!dietHistoryList) return;

    dietHistoryList.replaceChildren();

    if (entries.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No food entries for this date.";

        dietHistoryList.appendChild(message);
        return;

    }

    entries.forEach(entry => {

        const card = document.createElement("div");
        card.className = "food-history-item";

        const heading = document.createElement("h4");
        heading.textContent = entry.foodName;

        const category = document.createElement("p");
        category.textContent =
            entry.category + " | " +
            entry.quantity + " " + entry.unit;

        const nutrition = document.createElement("p");
        nutrition.textContent =
            `${entry.calories} kcal | ` +
            `Protein: ${entry.protein} g | ` +
            `Carbs: ${entry.carbs} g | ` +
            `Fat: ${entry.fat} g`;

        const time = document.createElement("small");
        time.textContent = entry.time || "";

        card.appendChild(heading);
        card.appendChild(category);
        card.appendChild(nutrition);
        card.appendChild(time);

        dietHistoryList.appendChild(card);

    });

}


// ADD FOOD TO FIREBASE

if (dietForm) {

    dietForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!currentUser) {
            dietMessage.textContent = "Please login first.";
            return;
        }

        const date = dietDate.value;
        const category = document.getElementById("mealCategory").value;
        const foodName = document.getElementById("foodName").value.trim();
        const quantity = Number(
            document.getElementById("foodQuantity").value
        );
        const unit = document.getElementById("foodUnit").value;

        if (!date || !category || !foodName || quantity <= 0 || !unit) {
            dietMessage.textContent = "Please enter all food details.";
            return;
        }

        const nutrition = calculateNutrition(
            foodName,
            quantity,
            unit
        );

        if (!nutrition) {

            dietMessage.textContent =
                "Food not supported or unit mismatch. Try a listed food and its suitable unit.";

            return;

        }

        const now = new Date();

        const entry = {

            date: date,
            category: category,
            foodName: foodName,
            quantity: quantity,
            unit: unit,

            calories: nutrition.calories,
            protein: nutrition.protein,
            carbs: nutrition.carbs,
            fat: nutrition.fat,

            time: now.toLocaleTimeString(),
            createdAt: Date.now()

        };

        try {

            const entriesRef = collection(
                db,
                "users",
                currentUser.uid,
                "dietEntries"
            );

            await addDoc(entriesRef, entry);

            dietMessage.textContent =
                "Food saved successfully!";

            dietForm.reset();

            dietDate.value = date;
            dietHistoryDate.value = date;

            await loadDietEntries(date);

        } catch (error) {

            console.error("Food save error:", error);

            dietMessage.textContent =
                "Food could not be saved. Please try again.";

        }

    });

}


// DATE FILTERS

if (dietHistoryDate) {

    dietHistoryDate.addEventListener("change", () => {
        loadDietEntries(dietHistoryDate.value);
    });

}

if (dietDate) {

    dietDate.addEventListener("change", () => {
        loadDietEntries(dietDate.value);
    });

}


    // SIDEBAR NAVIGATION

    const sidebarLinks = document.querySelectorAll(
        '.sidebar a[href^="#"]'
    );

    sidebarLinks.forEach(link => {

        link.addEventListener("click", function(event) {

            const targetId = this.getAttribute("href").substring(1);
            const targetSection = document.getElementById(targetId);

            if (!targetSection) return;

            event.preventDefault();

            // Show hidden sections
            targetSection.hidden = false;

            targetSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            // Active menu highlight
            sidebarLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

        });

    });


    // DIET PLANNER CARD NAVIGATION

    if (dietPlannerCard && dietPlannerSection) {

        dietPlannerCard.addEventListener("click", () => {

            dietPlannerSection.hidden = false;

            dietPlannerSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    }


    // CLOSE DIET PLANNER

    if (closeDietPlanner && dietPlannerSection) {

        closeDietPlanner.addEventListener("click", () => {

            dietPlannerSection.hidden = true;

            if (dietPlannerCard) {
                dietPlannerCard.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

        });

    }


    // DASHBOARD UPDATE

    function updateDashboard(profile) {

        document.getElementById("currentWeight").textContent =
            profile.currentWeight + " kg";

        document.getElementById("targetWeight").textContent =
            profile.targetWeight + " kg";

        document.getElementById("daysCompleted").textContent =
            "0 / " + profile.duration;

        document.getElementById("progressPercent").textContent = "0%";

    }


    // DISPLAY PROFILE

    function displayProfile(profile) {

        document.getElementById("userName").value = profile.name;
        document.getElementById("userAge").value = profile.age;
        document.getElementById("userHeight").value = profile.height;

        document.getElementById("inputCurrentWeight").value =
            profile.currentWeight;

        document.getElementById("inputTargetWeight").value =
            profile.targetWeight;

        document.getElementById("challengeDuration").value =
            profile.duration;

        updateDashboard(profile);

    }


    // LOAD PROFILE FROM FIREBASE

    async function loadProfile(user) {

        try {

            const userRef = doc(db, "users", user.uid);
            const userSnapshot = await getDoc(userRef);

            if (userSnapshot.exists() && userSnapshot.data().profile) {

                const profile = userSnapshot.data().profile;

                localStorage.setItem(
                    "fitbuddy_profile",
                    JSON.stringify(profile)
                );

                displayProfile(profile);

            } else {

                const localProfile = JSON.parse(
                    localStorage.getItem("fitbuddy_profile") || "null"
                );

                if (localProfile) {
                    displayProfile(localProfile);
                }

            }

        } catch (error) {

            console.error("Profile loading error:", error);

            alert("Unable to load profile. Please try again.");

        }

    }


    // SAVE PROFILE

    if (profileForm) {

        profileForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            if (!currentUser) {

                alert("Please login before saving your profile.");
                return;

            }

            const profile = {

                name: document.getElementById("userName").value.trim(),

                age: Number(
                    document.getElementById("userAge").value
                ),

                height: Number(
                    document.getElementById("userHeight").value
                ),

                currentWeight: Number(
                    document.getElementById("inputCurrentWeight").value
                ),

                targetWeight: Number(
                    document.getElementById("inputTargetWeight").value
                ),

                duration: Number(
                    document.getElementById("challengeDuration").value
                )

            };


            if (
                !profile.name ||
                !Number.isFinite(profile.age) ||
                !Number.isFinite(profile.height) ||
                !Number.isFinite(profile.currentWeight) ||
                !Number.isFinite(profile.targetWeight) ||
                profile.age <= 0 ||
                profile.height <= 0 ||
                profile.currentWeight <= 0 ||
                profile.targetWeight <= 0
            ) {

                alert("Please enter valid profile details.");
                return;

            }


            if (profile.targetWeight >= profile.currentWeight) {

                alert(
                    "Target weight should be less than current weight for this weight-loss plan."
                );

                return;

            }


            if (![30, 31].includes(profile.duration)) {

                alert("Please select 30 or 31 days.");
                return;

            }


            try {

                const userRef = doc(db, "users", currentUser.uid);

                await setDoc(userRef, {

                    profile: profile,
                    updatedAt: new Date().toISOString()

                }, { merge: true });


                localStorage.setItem(
                    "fitbuddy_profile",
                    JSON.stringify(profile)
                );

                updateDashboard(profile);

                alert(
                    "Your FITBUDDY profile has been saved successfully!"
                );

            } catch (error) {

                console.error("Profile save error:", error);

                alert(
                    "Profile could not be saved. Please try again."
                );

            }

        });

    }

    
// =====================================
// FITBUDDY FOOD TRACKER
// =====================================

const trackerDate = document.getElementById("trackerDate");
const mealBreakdown = document.getElementById("mealBreakdown");

if (trackerDate) {
    trackerDate.value = getLocalDate();

    trackerDate.addEventListener("change", () => {
        loadFoodTracker(trackerDate.value);
    });
}


// LOAD FOOD TRACKER DATA

async function loadFoodTracker(date) {

    if (!currentUser || !date) return;

    try {

        const entriesRef = collection(
            db,
            "users",
            currentUser.uid,
            "dietEntries"
        );

        const entriesQuery = query(
            entriesRef,
            where("date", "==", date)
        );

        const snapshot = await getDocs(entriesQuery);

        const entries = [];

        snapshot.forEach(documentSnapshot => {
            entries.push(documentSnapshot.data());
        });

        updateFoodTracker(entries);

    } catch (error) {

        console.error("Food Tracker loading error:", error);

        if (mealBreakdown) {
            mealBreakdown.textContent =
                "Unable to load food tracker data.";
        }

    }

}


// UPDATE FOOD TRACKER

function updateFoodTracker(entries) {

    const totals = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    };

    const meals = {};

    entries.forEach(entry => {

        totals.calories += Number(entry.calories) || 0;
        totals.protein += Number(entry.protein) || 0;
        totals.carbs += Number(entry.carbs) || 0;
        totals.fat += Number(entry.fat) || 0;

        const category = entry.category || "Other";

        if (!meals[category]) {
            meals[category] = {
                calories: 0,
                protein: 0,
                carbs: 0,
                fat: 0,
                foods: []
            };
        }

        meals[category].calories += Number(entry.calories) || 0;
        meals[category].protein += Number(entry.protein) || 0;
        meals[category].carbs += Number(entry.carbs) || 0;
        meals[category].fat += Number(entry.fat) || 0;

        meals[category].foods.push(entry);

    });


    document.getElementById("trackerCalories").textContent =
        totals.calories.toFixed(1);

    document.getElementById("trackerProtein").textContent =
        totals.protein.toFixed(1);

    document.getElementById("trackerCarbs").textContent =
        totals.carbs.toFixed(1);

    document.getElementById("trackerFat").textContent =
        totals.fat.toFixed(1);


    if (!mealBreakdown) return;

    mealBreakdown.replaceChildren();

    if (entries.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No food records for this date.";

        mealBreakdown.appendChild(message);
        return;

    }


    const mealOrder = [
        "Breakfast",
        "Lunch",
        "Evening Snacks",
        "Dinner",
        "Between-meal Snacks"
    ];

    mealOrder.forEach(category => {

        const meal = meals[category];

        if (!meal) return;

        const card = document.createElement("div");
        card.className = "food-history-item";

        const heading = document.createElement("h3");
        heading.textContent = category;

        const summary = document.createElement("p");

        summary.textContent =
            `${meal.calories.toFixed(1)} kcal | ` +
            `Protein: ${meal.protein.toFixed(1)} g | ` +
            `Carbs: ${meal.carbs.toFixed(1)} g | ` +
            `Fat: ${meal.fat.toFixed(1)} g`;

        card.appendChild(heading);
        card.appendChild(summary);


        meal.foods.forEach(food => {

            const foodLine = document.createElement("p");

            foodLine.textContent =
                `${food.foodName} - ${food.quantity} ${food.unit}`;

            card.appendChild(foodLine);

        });

        mealBreakdown.appendChild(card);

    });

}

    
// =====================================
// FITBUDDY WATER TRACKER
// =====================================

const waterForm = document.getElementById("waterForm");
const waterTargetForm = document.getElementById("waterTargetForm");

const waterDate = document.getElementById("waterDate");
const waterHistoryDate = document.getElementById("waterHistoryDate");

const waterAmount = document.getElementById("waterAmount");
const customWaterAmount = document.getElementById("customWaterAmount");

const waterHistoryList = document.getElementById("waterHistoryList");

let dailyWaterTarget = 2000;


// SET DEFAULT DATES

if (waterDate && waterHistoryDate) {
    waterDate.value = getLocalDate();
    waterHistoryDate.value = getLocalDate();
}


// UPDATE WATER SUMMARY

function updateWaterSummary(entries) {

    const consumed = entries.reduce((total, entry) => {
        return total + (Number(entry.amount) || 0);
    }, 0);

    const remaining = Math.max(dailyWaterTarget - consumed, 0);

    const progress = dailyWaterTarget > 0
        ? Math.min((consumed / dailyWaterTarget) * 100, 100)
        : 0;

    document.getElementById("waterTarget").textContent =
        dailyWaterTarget;

    document.getElementById("waterConsumed").textContent =
        consumed;

    document.getElementById("waterRemaining").textContent =
        remaining;

    document.getElementById("waterProgress").textContent =
        progress.toFixed(1);

    document.getElementById("waterProgressBar").style.width =
        progress + "%";

}


// LOAD DAILY WATER TARGET

async function loadWaterTarget() {

    if (!currentUser) return;

    try {

        const userRef = doc(db, "users", currentUser.uid);
        const userSnapshot = await getDoc(userRef);

        if (userSnapshot.exists()) {

            const savedTarget = Number(
                userSnapshot.data().waterTarget
            );

            if (Number.isFinite(savedTarget) && savedTarget > 0) {
                dailyWaterTarget = savedTarget;
            }

        }

        document.getElementById("waterTargetInput").value =
            dailyWaterTarget;

        await loadWaterHistory(
            waterHistoryDate ? waterHistoryDate.value : getLocalDate()
        );

    } catch (error) {

        console.error("Water target loading error:", error);

    }

}


// SAVE DAILY WATER TARGET

if (waterTargetForm) {

    waterTargetForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!currentUser) {
            document.getElementById("waterTargetMessage").textContent =
                "Please login first.";
            return;
        }

        const target = Number(
            document.getElementById("waterTargetInput").value
        );

        if (!Number.isFinite(target) || target < 1 || target > 10000) {

            document.getElementById("waterTargetMessage").textContent =
                "Enter a target between 1 and 10000 ml.";

            return;

        }

        try {

            const userRef = doc(db, "users", currentUser.uid);

            await setDoc(userRef, {
                waterTarget: target
            }, { merge: true });

            dailyWaterTarget = target;

            document.getElementById("waterTargetMessage").textContent =
                "Daily water target saved successfully!";

            await loadWaterHistory(
                waterHistoryDate.value || getLocalDate()
            );

        } catch (error) {

            console.error("Water target save error:", error);

            document.getElementById("waterTargetMessage").textContent =
                "Unable to save water target.";

        }

    });

}


// LOAD WATER HISTORY

async function loadWaterHistory(date) {

    if (!currentUser || !date) return;

    try {

        const entriesRef = collection(
            db,
            "users",
            currentUser.uid,
            "waterEntries"
        );

        const entriesQuery = query(
            entriesRef,
            where("date", "==", date)
        );

        const snapshot = await getDocs(entriesQuery);

        const entries = [];

        snapshot.forEach(documentSnapshot => {
            entries.push(documentSnapshot.data());
        });

        entries.sort((a, b) => {
            return (b.createdAt || 0) - (a.createdAt || 0);
        });

        updateWaterSummary(entries);
        renderWaterHistory(entries);

    } catch (error) {

        console.error("Water history loading error:", error);

        waterHistoryList.textContent =
            "Unable to load water history.";

    }

}


// DISPLAY WATER HISTORY

function renderWaterHistory(entries) {

    waterHistoryList.replaceChildren();

    if (entries.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No water records for this date.";

        waterHistoryList.appendChild(message);
        return;

    }

    entries.forEach(entry => {

        const card = document.createElement("div");
        card.className = "food-history-item";

        const heading = document.createElement("h4");
        heading.textContent = entry.amount + " ml";

        const time = document.createElement("p");
        time.textContent = entry.time || "";

        card.appendChild(heading);
        card.appendChild(time);

        waterHistoryList.appendChild(card);

    });

}


// ADD WATER ENTRY

if (waterForm) {

    waterForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!currentUser) {

            document.getElementById("waterMessage").textContent =
                "Please login first.";

            return;

        }

        const date = waterDate.value;

        const customAmount = Number(customWaterAmount.value);

        const selectedAmount = Number(waterAmount.value);

        const amount = customWaterAmount.value.trim()
            ? customAmount
            : selectedAmount;

        if (
            !date ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            amount > 5000
        ) {

            document.getElementById("waterMessage").textContent =
                "Please enter a valid water amount.";

            return;

        }

        const now = new Date();

        const entry = {

            date: date,
            amount: amount,
            time: now.toLocaleTimeString(),
            createdAt: Date.now()

        };

        try {

            const entriesRef = collection(
                db,
                "users",
                currentUser.uid,
                "waterEntries"
            );

            await addDoc(entriesRef, entry);

            document.getElementById("waterMessage").textContent =
                "Water intake saved successfully!";

            waterForm.reset();

            waterDate.value = date;

            await loadWaterHistory(date);

            waterHistoryDate.value = date;

        } catch (error) {

            console.error("Water entry save error:", error);

            document.getElementById("waterMessage").textContent =
                "Water intake could not be saved.";

        }

    });

}


// DATE FILTERS

if (waterDate) {

    waterDate.addEventListener("change", () => {

        waterHistoryDate.value = waterDate.value;
        loadWaterHistory(waterDate.value);

    });

}

if (waterHistoryDate) {

    waterHistoryDate.addEventListener("change", () => {

        waterDate.value = waterHistoryDate.value;
        loadWaterHistory(waterHistoryDate.value);

    });

}


    
// =====================================
// FITBUDDY WORKOUT TRACKER
// =====================================

const workoutForm = document.getElementById("workoutForm");

const workoutDate = document.getElementById("workoutDate");
const workoutHistoryDate = document.getElementById("workoutHistoryDate");

const workoutType = document.getElementById("workoutType");
const workoutStart = document.getElementById("workoutStart");
const workoutEnd = document.getElementById("workoutEnd");

const workoutDuration = document.getElementById("workoutDuration");
const workoutCalories = document.getElementById("workoutCalories");

const workoutHistoryList = document.getElementById("workoutHistoryList");


// WORKOUT MET VALUES (APPROXIMATE)

const workoutMET = {
    "Walking": 3.5,
    "Running": 8,
    "Cycling": 6.8,
    "Home Workout": 5,
    "Yoga": 2.5,
    "Other": 3
};


// SET DEFAULT DATES

if (workoutDate && workoutHistoryDate) {
    workoutDate.value = getLocalDate();
    workoutHistoryDate.value = getLocalDate();
}


// CALCULATE DURATION AND CALORIES

function calculateWorkout() {

    const start = workoutStart.value;
    const end = workoutEnd.value;
    const type = workoutType.value;

    workoutDuration.value = "";
    workoutCalories.value = "";

    if (!start || !end || !type) return;

    const [startHour, startMinute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);

    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;

    const duration = endTotal - startTotal;

    if (duration <= 0) {
        document.getElementById("workoutMessage").textContent =
            "End time must be later than start time.";
        return;
    }

    const weight = Number(
        document.getElementById("inputCurrentWeight").value
    );

    if (!Number.isFinite(weight) || weight <= 0) {
        document.getElementById("workoutMessage").textContent =
            "Please save your current weight in Profile first.";
        return;
    }

    const met = workoutMET[type];

    // Calories = MET × 3.5 × weight (kg) / 200 × minutes

    const calories =
        (met * 3.5 * weight / 200) * duration;

    workoutDuration.value = duration;

    workoutCalories.value = Math.round(calories);

    document.getElementById("workoutMessage").textContent =
        "Calories are estimated based on your profile weight.";

}


// AUTO CALCULATION EVENTS

[workoutStart, workoutEnd, workoutType].forEach(input => {

    if (input) {
        input.addEventListener("change", calculateWorkout);
    }

});


// LOAD WORKOUT HISTORY

async function loadWorkoutHistory(date) {

    if (!currentUser || !date) return;

    try {

        const entriesRef = collection(
            db,
            "users",
            currentUser.uid,
            "workoutEntries"
        );

        const entriesQuery = query(
            entriesRef,
            where("date", "==", date)
        );

        const snapshot = await getDocs(entriesQuery);

        const entries = [];

        snapshot.forEach(documentSnapshot => {
            entries.push(documentSnapshot.data());
        });

        entries.sort((a, b) => {
            return (b.createdAt || 0) - (a.createdAt || 0);
        });

        updateWorkoutSummary(entries);
        renderWorkoutHistory(entries);

    } catch (error) {

        console.error("Workout history error:", error);

        workoutHistoryList.textContent =
            "Unable to load workout history.";

    }

}


// UPDATE WORKOUT SUMMARY

function updateWorkoutSummary(entries) {

    const totalWorkouts = entries.length;

    const totalDuration = entries.reduce((sum, entry) => {
        return sum + (Number(entry.duration) || 0);
    }, 0);

    const totalCalories = entries.reduce((sum, entry) => {
        return sum + (Number(entry.calories) || 0);
    }, 0);

    document.getElementById("totalWorkouts").textContent =
        totalWorkouts;

    document.getElementById("totalWorkoutDuration").textContent =
        totalDuration;

    document.getElementById("totalCaloriesBurned").textContent =
        totalCalories;

}


// DISPLAY WORKOUT HISTORY

function renderWorkoutHistory(entries) {

    workoutHistoryList.replaceChildren();

    if (entries.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No workout records for this date.";

        workoutHistoryList.appendChild(message);
        return;

    }

    entries.forEach(entry => {

        const card = document.createElement("div");
        card.className = "food-history-item";

        const heading = document.createElement("h3");
        heading.textContent = entry.type;

        const duration = document.createElement("p");
        duration.textContent =
            "Duration: " + entry.duration + " minutes";

        const calories = document.createElement("p");
        calories.textContent =
            "Estimated calories burned: " + entry.calories + " kcal";

        const timing = document.createElement("p");
        timing.textContent =
            entry.startTime + " - " + entry.endTime;

        card.appendChild(heading);
        card.appendChild(duration);
        card.appendChild(calories);
        card.appendChild(timing);

        workoutHistoryList.appendChild(card);

    });

}


// SAVE WORKOUT TO FIREBASE

if (workoutForm) {

    workoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!currentUser) {

            document.getElementById("workoutMessage").textContent =
                "Please login first.";

            return;

        }

        calculateWorkout();

        const date = workoutDate.value;
        const type = workoutType.value;
        const startTime = workoutStart.value;
        const endTime = workoutEnd.value;

        const duration = Number(workoutDuration.value);
        const calories = Number(workoutCalories.value);

        if (
            !date ||
            !type ||
            !startTime ||
            !endTime ||
            !Number.isFinite(duration) ||
            duration <= 0 ||
            !Number.isFinite(calories) ||
            calories <= 0
        ) {

            document.getElementById("workoutMessage").textContent =
                "Please enter valid workout details.";

            return;

        }

        const entry = {

            date: date,
            type: type,
            startTime: startTime,
            endTime: endTime,
            duration: duration,
            calories: calories,
            createdAt: Date.now()

        };

        try {

            const entriesRef = collection(
                db,
                "users",
                currentUser.uid,
                "workoutEntries"
            );

            await addDoc(entriesRef, entry);

            document.getElementById("workoutMessage").textContent =
                "Workout saved successfully!";

            workoutForm.reset();

            workoutDate.value = date;

            workoutDuration.value = "";
            workoutCalories.value = "";

            await loadWorkoutHistory(date);

            workoutHistoryDate.value = date;

        } catch (error) {

            console.error("Workout save error:", error);

            document.getElementById("workoutMessage").textContent =
                "Workout could not be saved. Please try again.";

        }

    });

}


// DATE FILTERS

if (workoutDate) {

    workoutDate.addEventListener("change", () => {

        workoutHistoryDate.value = workoutDate.value;

        loadWorkoutHistory(workoutDate.value);

    });

}

if (workoutHistoryDate) {

    workoutHistoryDate.addEventListener("change", () => {

        workoutDate.value = workoutHistoryDate.value;

        loadWorkoutHistory(workoutHistoryDate.value);

    });

}

    
// WEIGHT PROGRESS TRACKER

const weightForm = document.getElementById("weightForm");
const weightDate = document.getElementById("weightDate");
const weightInput = document.getElementById("weightInput");
const weightMessage = document.getElementById("weightMessage");
const weightHistoryDate = document.getElementById("weightHistoryDate");
const weightHistoryList = document.getElementById("weightHistoryList");

if (weightDate) weightDate.value = getLocalDate();
if (weightHistoryDate) weightHistoryDate.value = getLocalDate();

let startingWeightValue = 0;
let targetWeightValue = 0;
let allWeightEntries = [];

// LOAD WEIGHT HISTORY

async function loadWeightHistory() {
    if (!currentUser) return;

    try {
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const profile = userSnap.data().profile || {};

            startingWeightValue = Number(profile.currentWeight) || 0;
            targetWeightValue = Number(profile.targetWeight) || 0;
        }

        const weightRef = collection(
            db,
            "users",
            currentUser.uid,
            "weightEntries"
        );

        const snapshot = await getDocs(weightRef);

        allWeightEntries = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        allWeightEntries.sort((a, b) =>
            a.date.localeCompare(b.date)
        );

        updateWeightSummary();
        renderWeightHistory(weightHistoryDate.value);

    } catch (error) {
        console.error("Weight history error:", error);
        weightMessage.textContent = "Unable to load weight history.";
    }
}

// UPDATE WEIGHT SUMMARY

function updateWeightSummary() {
    const latestEntry = allWeightEntries.length
        ? allWeightEntries[allWeightEntries.length - 1]
        : null;

    const latest = latestEntry
        ? Number(latestEntry.weight)
        : startingWeightValue;

    const starting = startingWeightValue;
    const change = starting - latest;
    const remaining = latest - targetWeightValue;

    document.getElementById("startingWeight").textContent =
        starting ? starting.toFixed(1) : "--";

    document.getElementById("latestWeight").textContent =
        latest ? latest.toFixed(1) : "--";

    document.getElementById("weightChange").textContent =
        starting ? `${change > 0 ? "+" : ""}${change.toFixed(1)}` : "0.0";

    document.getElementById("weightRemaining").textContent =
        targetWeightValue ? remaining.toFixed(1) : "--";
}

// DISPLAY WEIGHT HISTORY

function renderWeightHistory(date) {
    weightHistoryList.innerHTML = "";

    const entries = allWeightEntries
        .filter(item => item.date === date)
        .sort((a, b) => (b.timeSaved || "").localeCompare(a.timeSaved || ""));

    if (entries.length === 0) {
        weightHistoryList.textContent = "No weight records for this date.";
        return;
    }

    entries.forEach(item => {
        const card = document.createElement("div");
        card.className = "history-item";

        const heading = document.createElement("h4");
        heading.textContent = `${Number(item.weight).toFixed(1)} kg`;

        const details = document.createElement("p");
        details.textContent = `Recorded on ${item.date}`;

        const time = document.createElement("p");
        time.textContent = `Saved at ${item.timeSaved}`;

        card.append(heading, details, time);
        weightHistoryList.appendChild(card);
    });
}

// SAVE WEIGHT

weightForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentUser) {
        weightMessage.textContent = "Please login first.";
        return;
    }

    const weight = Number(weightInput.value);
    const date = weightDate.value;

    if (!weight || weight <= 0 || weight > 500 || !date) {
        weightMessage.textContent = "Please enter a valid weight and date.";
        return;
    }

    if (!startingWeightValue || !targetWeightValue) {
        weightMessage.textContent = "Please save your Profile details first.";
        return;
    }

    const weightData = {
        date: date,
        weight: weight,
        timeSaved: new Date().toLocaleTimeString()
    };

    try {
        const weightRef = collection(
            db,
            "users",
            currentUser.uid,
            "weightEntries"
        );

        await addDoc(weightRef, weightData);

        weightMessage.textContent = "Weight saved successfully.";

        weightForm.reset();
        weightDate.value = getLocalDate();

        await loadWeightHistory();

    } catch (error) {
        console.error("Weight save error:", error);
        weightMessage.textContent = "Unable to save weight. Please try again.";
    }
});

// DATE FILTER

weightHistoryDate.addEventListener("change", function() {
    renderWeightHistory(this.value);
});

weightDate.addEventListener("change", function() {
    weightHistoryDate.value = this.value;
    renderWeightHistory(this.value);
});

    
// 30 / 31 DAY CHALLENGE

const challengeForm = document.getElementById("challengeForm");
const challengeStartDate = document.getElementById("challengeStartDate");
const challengeDaysInput = document.getElementById("challengeDaysInput");
const challengeMessage = document.getElementById("challengeMessage");
const challengeHistoryList = document.getElementById("challengeHistoryList");

let activeChallenge = null;

if (challengeStartDate) {
    challengeStartDate.value = getLocalDate();
}

// DATE HELPER

function getChallengeDate(date, offset) {
    const result = new Date(date + "T00:00:00");
    result.setDate(result.getDate() + offset);

    const year = result.getFullYear();
    const month = String(result.getMonth() + 1).padStart(2, "0");
    const day = String(result.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// START CHALLENGE

challengeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentUser) {
        challengeMessage.textContent = "Please login first.";
        return;
    }

    const startDate = challengeStartDate.value;
    const duration = Number(challengeDaysInput.value);

    if (!startDate || ![30, 31].includes(duration)) {
        challengeMessage.textContent = "Please enter valid challenge details.";
        return;
    }

    if (startDate < getLocalDate()) {
        challengeMessage.textContent = "Please select today or a future date.";
        return;
    }

    const challengeData = {
        startDate: startDate,
        duration: duration,
        createdAt: new Date().toISOString()
    };

    try {
        const userRef = doc(db, "users", currentUser.uid);

        await setDoc(userRef, {
            challenge: challengeData
        }, { merge: true });

        activeChallenge = challengeData;

        challengeMessage.textContent = "Your challenge has started!";
        await loadChallengeProgress();

    } catch (error) {
        console.error("Challenge save error:", error);
        challengeMessage.textContent = "Unable to start challenge.";
    }
});

// LOAD CHALLENGE

async function loadChallengeProgress() {
    if (!currentUser) return;

    try {
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists() || !userSnap.data().challenge) {
            challengeHistoryList.textContent = "Start your challenge to see daily progress.";
            return;
        }

        activeChallenge = userSnap.data().challenge;

        challengeStartDate.value = activeChallenge.startDate;
        challengeDaysInput.value = String(activeChallenge.duration);

        await updateChallengeDashboard();

    } catch (error) {
        console.error("Challenge loading error:", error);
        challengeMessage.textContent = "Unable to load challenge.";
    }
}

// FETCH DAILY RECORDS

async function getChallengeEntries(collectionName, startDate, endDate) {
    const entriesRef = collection(
        db,
        "users",
        currentUser.uid,
        collectionName
    );

    const entriesQuery = query(
        entriesRef,
        where("date", ">=", startDate),
        where("date", "<=", endDate)
    );

    const snapshot = await getDocs(entriesQuery);

    return snapshot.docs.map(item => item.data());
}

// UPDATE CHALLENGE DASHBOARD

async function updateChallengeDashboard() {
    if (!activeChallenge || !currentUser) return;

    const startDate = activeChallenge.startDate;
    const duration = Number(activeChallenge.duration);
    const endDate = getChallengeDate(startDate, duration - 1);
    const today = getLocalDate();

    const dietEntries = await getChallengeEntries(
        "dietEntries", startDate, endDate
    );

    const workoutEntries = await getChallengeEntries(
        "workoutEntries", startDate, endDate
    );

    const waterEntries = await getChallengeEntries(
        "waterEntries", startDate, endDate
    );

    let completedDays = 0;
    let historyHTML = "";

    const profileSnap = await getDoc(
        doc(db, "users", currentUser.uid)
    );

    const dailyWaterTarget = Number(
        profileSnap.data()?.waterTarget || 2000
    );

    const currentDay = Math.min(
        duration,
        Math.max(
            0,
            Math.floor(
                (new Date(today + "T00:00:00") -
                 new Date(startDate + "T00:00:00")) / 86400000
            ) + 1
        )
    );

    let todayStatus = null;

    for (let i = 0; i < currentDay; i++) {
        const date = getChallengeDate(startDate, i);

        const hasDiet = dietEntries.some(item => item.date === date);

        const hasWorkout = workoutEntries.some(item => item.date === date);

        const consumedWater = waterEntries
            .filter(item => item.date === date)
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const hasWater = consumedWater >= dailyWaterTarget;

        const completed = hasDiet && hasWorkout && hasWater;

        if (completed) completedDays++;

        if (date === today) {
            todayStatus = { hasDiet, hasWorkout, hasWater };
        }

        historyHTML += `
            <div class="history-item">
                <h4>Day ${i + 1} - ${date}</h4>
                <p>Diet: ${hasDiet ? "Completed" : "Pending"}</p>
                <p>Workout: ${hasWorkout ? "Completed" : "Pending"}</p>
                <p>Water: ${hasWater ? "Completed" : "Pending"}</p>
                <p><strong>${completed ? "Day Completed" : "Not Completed"}</strong></p>
            </div>
        `;
    }

    const remaining = duration - completedDays;
    const percentage = Math.round((completedDays / duration) * 100);

    document.getElementById("challengeDays").textContent = duration;
    document.getElementById("challengeCompleted").textContent = completedDays;
    document.getElementById("challengeRemaining").textContent = remaining;
    document.getElementById("challengeProgress").textContent = percentage;
    document.getElementById("challengeProgressBar").style.width = percentage + "%";

    if (todayStatus) {
        document.getElementById("challengeDietStatus").textContent =
            todayStatus.hasDiet ? "Completed" : "Pending";

        document.getElementById("challengeWorkoutStatus").textContent =
            todayStatus.hasWorkout ? "Completed" : "Pending";

        document.getElementById("challengeWaterStatus").textContent =
            todayStatus.hasWater ? "Completed" : "Pending";

        document.getElementById("todayChallengeMessage").textContent =
            "Complete all three goals to finish today's challenge.";
    } else {
        document.getElementById("challengeDietStatus").textContent = "Pending";
        document.getElementById("challengeWorkoutStatus").textContent = "Pending";
        document.getElementById("challengeWaterStatus").textContent = "Pending";

        document.getElementById("todayChallengeMessage").textContent =
            today < startDate
                ? "Your challenge has not started yet."
                : "Your challenge period has ended.";
    }

    challengeHistoryList.innerHTML = historyHTML ||
        "<p>Your challenge progress will appear here.</p>";
}


    // FIREBASE LOGIN STATUS

    onAuthStateChanged(auth, (user) => {

    currentUser = user;

    if (user) {

        loadProfile(user);

        if (dietDate) {
            loadDietEntries(dietDate.value);
        }

        if (trackerDate) {
            loadFoodTracker(trackerDate.value);
        }

        loadWaterTarget();

        loadChallengeProgress();

        if (weightHistoryDate) {
    loadWeightHistory();
}

        if (workoutDate) {
    loadWorkoutHistory(workoutDate.value);
}
    }

});
    
});
