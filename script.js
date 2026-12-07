
document.addEventListener("DOMContentLoaded", () => {
    console.log("FITBUDDY loaded successfully!");

    const currentWeight = document.getElementById("currentWeight");
    const targetWeight = document.getElementById("targetWeight");
    const daysCompleted = document.getElementById("daysCompleted");
    const progressPercent = document.getElementById("progressPercent");

    const savedCurrentWeight = localStorage.getItem("fitbuddy_current_weight");
    const savedTargetWeight = localStorage.getItem("fitbuddy_target_weight");

    if (savedCurrentWeight) {
        currentWeight.textContent = savedCurrentWeight + " kg";
    }

    if (savedTargetWeight) {
        targetWeight.textContent = savedTargetWeight + " kg";
    }

    daysCompleted.textContent = "0 / 30";
    progressPercent.textContent = "0%";
});

