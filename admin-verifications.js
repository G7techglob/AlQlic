
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ==================================
// PAGE ELEMENTS
// ==================================

const backBtn = document.getElementById("backBtn");

const adminView =
    document.getElementById("verificationAdminView");

const accessDenied =
    document.getElementById("verificationAccessDenied");

const message =
    document.getElementById("verificationMessage");

const monthlyPrice =
    document.getElementById("monthlyPrice");

const annualPrice =
    document.getElementById("annualPrice");

const savePricesBtn =
    document.getElementById("savePricesBtn");

const monthlySettingsBtn =
    document.getElementById("monthlySettingsBtn");

const annualSettingsBtn =
    document.getElementById("annualSettingsBtn");

// ==================================
// BACK BUTTON
// ==================================

backBtn?.addEventListener("click", () => {
    window.location.href = "admin-dashboard.html";
});

// ==================================
// SHOW MESSAGE
// ==================================

function showMessage(text) {
    if (message) {
        message.textContent = text;
    }
}

// ==================================
// ACCESS CONTROL
// ==================================

async function checkAdminAccess(user) {
    try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (!adminSnapshot.exists()) {
            return false;
        }

        const adminData = adminSnapshot.data();

        return (
            adminData.active === true &&
            adminData.role === "superAdmin"
        );

    } catch (error) {
        console.error("Admin access check failed:", error);
        throw error;
    }
}

// ==================================
// LOAD SUBSCRIPTION SETTINGS
// ==================================

async function loadVerificationSettings() {
    try {
        const settingsRef =
            doc(db, "verificationSettings", "main");

        const settingsSnapshot = await getDoc(settingsRef);

        if (!settingsSnapshot.exists()) {
            showMessage("Verification settings have not been created.");
            return;
        }

        const settings = settingsSnapshot.data();

        if (monthlyPrice) {
            monthlyPrice.value =
                Number(settings.monthlyPrice) || "";
        }

        if (annualPrice) {
            annualPrice.value =
                Number(settings.annualPrice) || "";
        }

        showMessage("Verification settings loaded.");

    } catch (error) {
        console.error("Settings loading error:", error);
        showMessage("Unable to load verification settings.");
    }
}

// ==================================
// SUBSCRIPTION SETTINGS SHORTCUTS
// ==================================

monthlySettingsBtn?.addEventListener("click", () => {
    monthlyPrice?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    monthlyPrice?.focus();
});

annualSettingsBtn?.addEventListener("click", () => {
    annualPrice?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    annualPrice?.focus();
});

// ==================================
// PRICE SAVING NOT YET ENABLED
// ==================================

savePricesBtn?.addEventListener("click", () => {
    showMessage(
        "Price updates are not enabled yet. Firestore security rules must first restrict changes to the CEO account."
    );
});

// ==================================
// APPLICATION AREA
// ==================================

function showApplicationsNotice() {
    const container =
        document.getElementById("applicationsContainer");

    if (container) {
        container.textContent =
            "No verification application system is connected yet. Secure application submission must be configured before applications can appear here.";
    }

    const total =
        document.getElementById("totalApplications");

    const pending =
        document.getElementById("pendingApplications");

    const verified =
        document.getElementById("verifiedPages");

    const expired =
        document.getElementById("expiredSubscriptions");

    if (total) total.textContent = "—";
    if (pending) pending.textContent = "—";
    if (verified) verified.textContent = "—";
    if (expired) expired.textContent = "—";
}

// ==================================
// AUTHENTICATION
// ==================================

onAuthStateChanged(auth, async user => {
    if (!user) {
        window.location.href = "admin-login.html";
        return;
    }

    try {
        const authorised = await checkAdminAccess(user);

        if (!authorised) {
            if (adminView) adminView.hidden = true;
            if (accessDenied) accessDenied.hidden = false;

            showMessage(
                "Access denied. Only the AlQlic CEO can currently access this page."
            );

            return;
        }

        if (accessDenied) accessDenied.hidden = true;
        if (adminView) adminView.hidden = false;

        showApplicationsNotice();

        await loadVerificationSettings();

        console.log("AlQlic CEO Verification Centre loaded.");

    } catch (error) {
        console.error("Verification Centre error:", error);

        if (adminView) adminView.hidden = true;
        if (accessDenied) accessDenied.hidden = false;

        showMessage(
            "Unable to verify administrator permissions. Please try again."
        );
    }
});
