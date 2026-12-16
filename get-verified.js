
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ==================================
// PAGE ELEMENTS
// ==================================

const monthlyPrice = document.getElementById("monthlyPrice");
const annualPrice = document.getElementById("annualPrice");

const monthlyPlanBtn = document.getElementById("monthlyPlanBtn");
const annualPlanBtn = document.getElementById("annualPlanBtn");

const verificationMessage =
    document.getElementById("verificationMessage");

const backBtn = document.getElementById("backBtn");

const countrySelect = document.getElementById("countryOfIssue");

const verificationForm =
    document.getElementById("verificationForm");

const applicationMessage =
    document.getElementById("applicationMessage");

const submitVerificationBtn =
    document.getElementById("submitVerificationBtn");

// ==================================
// BACK BUTTON
// ==================================

if (backBtn) {
    backBtn.addEventListener("click", () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "profile.html";
        }
    });
}

// ==================================
// COUNTRIES
// ==================================

const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola",
    "Antigua and Barbuda", "Argentina", "Armenia", "Australia",
    "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh",
    "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
    "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil",
    "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde",
    "Cambodia", "Cameroon", "Canada", "Central African Republic",
    "Chad", "Chile", "China", "Colombia", "Comoros", "Congo",
    "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia",
    "Democratic Republic of the Congo", "Denmark", "Djibouti",
    "Dominica", "Dominican Republic", "Ecuador", "Egypt",
    "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia",
    "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon",
    "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada",
    "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti",
    "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran",
    "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan",
    "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait",
    "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia",
    "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
    "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali",
    "Malta", "Marshall Islands", "Mauritania", "Mauritius",
    "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia",
    "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia",
    "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua",
    "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
    "Oman", "Pakistan", "Palau", "Palestine", "Panama",
    "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland",
    "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
    "Saint Kitts and Nevis", "Saint Lucia",
    "Saint Vincent and the Grenadines", "Samoa", "San Marino",
    "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia",
    "Seychelles", "Sierra Leone", "Singapore", "Slovakia",
    "Slovenia", "Solomon Islands", "Somalia", "South Africa",
    "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan",
    "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan",
    "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo",
    "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
    "Turkmenistan", "Tuvalu", "Uganda", "Ukraine",
    "United Arab Emirates", "United Kingdom", "United States",
    "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City",
    "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

function loadCountries() {
    if (!countrySelect) {
        console.error("Country selector was not found.");
        return;
    }

    countrySelect.innerHTML =
        '<option value="">Select your country</option>';

    countries.sort((a, b) => a.localeCompare(b));

    countries.forEach(country => {
        const option = document.createElement("option");

        option.value = country;
        option.textContent = country;

        countrySelect.appendChild(option);
    });
}

// ==================================
// LOAD VERIFICATION PRICES
// ==================================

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

// ==================================
// MONTHLY PLAN
// ==================================

if (monthlyPlanBtn) {
    monthlyPlanBtn.addEventListener("click", () => {
        verificationMessage.textContent =
            "The monthly verification payment system is not available yet. Please check back later.";
    });
}

// ==================================
// ANNUAL PLAN
// ==================================

if (annualPlanBtn) {
    annualPlanBtn.addEventListener("click", () => {
        verificationMessage.textContent =
            "The annual verification payment system is not available yet. Please check back later.";
    });
}

// ==================================
// IDENTITY FORM VALIDATION
// ==================================

if (verificationForm) {
    verificationForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!auth.currentUser) {
            applicationMessage.textContent =
                "Please sign in before applying for verification.";
            return;
        }

        const legalName =
            document.getElementById("legalName")?.value.trim();

        const dateOfBirth =
            document.getElementById("dateOfBirth")?.value;

        const country =
            countrySelect?.value;

        const documentType =
            document.getElementById("documentType")?.value;

        const consent =
            document.getElementById("identityConsent")?.checked;

        if (!legalName || !dateOfBirth || !country || !documentType) {
            applicationMessage.textContent =
                "Please complete all required identity details.";
            return;
        }

        if (new Date(dateOfBirth) >= new Date()) {
            applicationMessage.textContent =
                "Please enter a valid date of birth.";
            return;
        }

        if (!consent) {
            applicationMessage.textContent =
                "Please confirm your consent before continuing.";
            return;
        }

        applicationMessage.textContent =
            "Your details passed the basic checks. Secure document uploads and application submission are not available yet. Please check back later.";
    });
}

// ==================================
// KEEP SUBMISSION DISABLED
// ==================================

if (submitVerificationBtn) {
    submitVerificationBtn.disabled = true;
}

loadCountries();
loadVerificationPrices();

console.log("AlQlic Get Verified page loaded.");
