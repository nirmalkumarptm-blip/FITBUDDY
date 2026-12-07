
document.addEventListener("DOMContentLoaded", () => {

    const profileForm = document.getElementById("profileForm");

    function loadProfile() {

        const profile = JSON.parse(
            localStorage.getItem("fitbuddy_profile") || "null"
        );

        if (!profile) return;

        document.getElementById("userName").value = profile.name;
        document.getElementById("userAge").value = profile.age;
        document.getElementById("userHeight").value = profile.height;
        document.getElementById("inputCurrentWeight").value = profile.currentWeight;
        document.getElementById("inputTargetWeight").value = profile.targetWeight;
        document.getElementById("challengeDuration").value = profile.duration;

        updateDashboard(profile);
    }

    function updateDashboard(profile) {

        document.getElementById("currentWeight").textContent =
            profile.currentWeight + " kg";

        document.getElementById("targetWeight").textContent =
            profile.targetWeight + " kg";

        document.getElementById("daysCompleted").textContent =
            "0 / " + profile.duration;

        document.getElementById("progressPercent").textContent = "0%";
    }

    profileForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const profile = {
            name: document.getElementById("userName").value.trim(),
            age: Number(document.getElementById("userAge").value),
            height: Number(document.getElementById("userHeight").value),
            currentWeight: Number(document.getElementById("inputCurrentWeight").value),
            targetWeight: Number(document.getElementById("inputTargetWeight").value),
            duration: Number(document.getElementById("challengeDuration").value)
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
            alert("Target weight should be less than current weight for this weight-loss plan.");
            return;
        }

        localStorage.setItem(
            "fitbuddy_profile",
            JSON.stringify(profile)
        );

        updateDashboard(profile);

        alert("Your FITBUDDY profile has been saved successfully!");

    });

    loadProfile();

});
