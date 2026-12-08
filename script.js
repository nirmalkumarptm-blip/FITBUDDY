
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc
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


    // FIREBASE LOGIN STATUS

    onAuthStateChanged(auth, (user) => {

        currentUser = user;

        if (user) {

            loadProfile(user);

        }

    });

});
