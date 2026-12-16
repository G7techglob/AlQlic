
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const monthlyPrice = document.getElementById("monthlyPrice");
const annualPrice = document.getElementById("annualPrice");

const monthlyPlanBtn = document.getElementById("monthlyPlanBtn");
const annualPlanBtn = document.getElementById("annualPlanBtn");

const verificationMessage =
    document.getElementById("verificationMessage");

const backBtn = document.getElementById("backBtn");

// BACK BUTTON
backBtn.addEventListener("click", () => {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = "profile.html";
    }
});

// LOAD VERIFICATION PRICES
async function loadVerificationPrices() {
    try {
        const settingsRef = doc(db, "verificationSettings", "main");

        const settingsSnapshot = await getDoc(settingsRef);

        if (!settingsSnapshot.exists()) {
            monthlyPrice.textContent = "Price not available";
            annualPrice.textContent = "Price not available";
            return;
        }

        const settings = settingsSnapshot.data();

        const currency = (settings.currency || "mcc").toUpperCase();

        const monthly = Number(settings.monthlyPrice);
        const annual = Number(settings.annualPrice);

        monthlyPrice.textContent =
            Number.isFinite(monthly) && monthly > 0
                ? `${monthly.toLocaleString()} ${currency} / month`
                : "Price not set yet";

        annualPrice.textContent =
            Number.isFinite(annual) && annual > 0
                ? `${annual.toLocaleString()} ${currency} / year`
                : "Price not set yet";

    } catch (error) {
        console.error("Verification price error:", error);

        monthlyPrice.textContent = "Unable to load price";
        annualPrice.textContent = "Unable to load price";
    }
}

// MONTHLY PLAN
monthlyPlanBtn.addEventListener("click", () => {
    verificationMessage.textContent =
        "Monthly applications are not available yet. Please wait until the payment system is configured.";
});

// ANNUAL PLAN
annualPlanBtn.addEventListener("click", () => {
    verificationMessage.textContent =
        "Annual applications are not available yet. Please wait until the payment system is configured.";
});

// START
loadVerificationPrices();

console.log("AlQlic Get Verified page loaded.");
