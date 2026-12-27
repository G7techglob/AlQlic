
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const CEO_UID = "6YUXXXZSHLdZ1JCiYxvEmf2btg83";

const welcomeTitle =
    document.getElementById("welcomeTitle");

const adminRole =
    document.getElementById("adminRole");

const logoutBtn =
    document.getElementById("logoutBtn");

const themeToggleBtn =
    document.getElementById("themeToggleBtn");


// =====================================
// DARK MODE / LIGHT MODE
// =====================================

function updateThemeButton() {

    if (!themeToggleBtn) return;

    const isDark =
        document.body.classList.contains("dark-mode");

    if (isDark) {

        themeToggleBtn.innerHTML =
            '<i class="fas fa-sun"></i><span>Light Mode</span>';

    } else {

        themeToggleBtn.innerHTML =
            '<i class="fas fa-moon"></i><span>Dark Mode</span>';

    }

}


// Load saved theme
const savedTheme =
    localStorage.getItem("darkMode");

document.body.classList.toggle(
    "dark-mode",
    savedTheme === "enabled"
);

updateThemeButton();


// Handle theme button click
if (themeToggleBtn) {

    themeToggleBtn.addEventListener("click", () => {

        const enableDark =
            !document.body.classList.contains("dark-mode");

        document.body.classList.toggle(
            "dark-mode",
            enableDark
        );

        localStorage.setItem(
            "darkMode",
            enableDark ? "enabled" : "disabled"
        );

        updateThemeButton();

    });

}


// =====================================
// ADMINISTRATOR ROLE MANAGEMENT
// =====================================

const roleLabels = {
    superAdmin: "CEO / Super Admin",
    generalManager: "General Manager",
    manager: "Manager",
    admin: "Administrator"
};


function hideAllManagementTools() {

    document.querySelectorAll(
        ".manager-tools, .general-manager-tools, .super-admin-tools"
    ).forEach((element) => {

        element.style.display = "none";

    });

}


function showToolsForRole(role) {

    hideAllManagementTools();

    if (role === "manager") {

        document.querySelectorAll(
            ".manager-tools"
        ).forEach(element => {

            element.style.display = "block";

        });

    }

    if (role === "generalManager") {

        document.querySelectorAll(
            ".manager-tools, .general-manager-tools"
        ).forEach(element => {

            element.style.display = "block";

        });

    }

    if (role === "superAdmin") {

        document.querySelectorAll(
            ".manager-tools, .general-manager-tools, .super-admin-tools"
        ).forEach(element => {

            element.style.display = "block";

        });

    }

}


// =====================================
// FIREBASE ADMIN AUTHENTICATION
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("admin-login.html");
        return;

    }

    try {

        const adminRef =
            doc(db, "admins", user.uid);

        const adminSnapshot =
            await getDoc(adminRef);

        if (!adminSnapshot.exists()) {

            await signOut(auth);

            window.location.replace("admin-login.html");
            return;

        }

        const data = adminSnapshot.data();

        if (
            data.active !== true ||
            !roleLabels[data.role]
        ) {

            await signOut(auth);

            window.location.replace("admin-login.html");
            return;

        }

        // Only the verified CEO UID can have superAdmin access
        if (
            (data.role === "superAdmin" && user.uid !== CEO_UID) ||
            (user.uid === CEO_UID && data.role !== "superAdmin")
        ) {

            await signOut(auth);

            window.location.replace("admin-login.html");
            return;

        }

        // Display administrator information
        welcomeTitle.textContent =
            "Welcome, " + (data.name || "Administrator");

        adminRole.textContent =
            roleLabels[data.role];

        // Display tools based on administrator role
        showToolsForRole(data.role);

    } catch (error) {

        console.error(
            "Dashboard verification error:",
            error
        );

        await signOut(auth);

        window.location.replace("admin-login.html");

    }

});


// =====================================
// SIGN OUT
// =====================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        try {

            await signOut(auth);

            window.location.replace("admin-login.html");

        } catch (error) {

            console.error("Sign out error:", error);

            alert("Unable to sign out. Please try again.");

        }

    });

}
