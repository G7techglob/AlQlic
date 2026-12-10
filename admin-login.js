
import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Official CEO identity
const CEO_UID = "6YUXXXZSHLdZ1JCiYxvEmf2btg83";

// Allowed administrator roles
const ALLOWED_ROLES = [
    "superAdmin",
    "generalManager",
    "manager",
    "admin"
];

const adminLoginForm =
    document.getElementById("adminLoginForm");

const loginMessage =
    document.getElementById("loginMessage");

let loginInProgress = false;

// =====================================
// VERIFY ADMINISTRATOR
// =====================================

async function verifyAdministrator(user) {

    if (!user) {
        return null;
    }

    const adminRef = doc(db, "admins", user.uid);

    const adminSnapshot = await getDoc(adminRef);

    if (!adminSnapshot.exists()) {
        return null;
    }

    const adminData = adminSnapshot.data();

    if (adminData.active !== true) {
        return null;
    }

    if (!ALLOWED_ROLES.includes(adminData.role)) {
        return null;
    }

    // Only the official CEO UID can be Super Admin
    if (
        adminData.role === "superAdmin" &&
        user.uid !== CEO_UID
    ) {
        return null;
    }

    // The official CEO must have the Super Admin role
    if (
        user.uid === CEO_UID &&
        adminData.role !== "superAdmin"
    ) {
        return null;
    }

    return adminData;
}

// =====================================
// CHECK EXISTING LOGIN
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (!user || loginInProgress) {
        return;
    }

    try {

        const adminData =
            await verifyAdministrator(user);

        if (adminData) {

            window.location.href =
                "admin-dashboard.html";

        } else {

            await signOut(auth);

        }

    } catch (error) {

        console.error(
            "Administrator verification error:",
            error
        );

        await signOut(auth);

    }

});

// =====================================
// HANDLE LOGIN
// =====================================

if (adminLoginForm) {

    adminLoginForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const email =
                document.getElementById("adminEmail")
                    .value.trim();

            const password =
                document.getElementById("adminPassword")
                    .value;

            loginInProgress = true;

            loginMessage.textContent =
                "Verifying administrator account...";

            try {

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        email,
                        password
                    );

                const user = userCredential.user;

                const adminData =
                    await verifyAdministrator(user);

                if (!adminData) {

                    await signOut(auth);

                    loginMessage.textContent =
                        "Access denied. You are not an active AlQlic administrator.";

                    loginInProgress = false;

                    return;
                }

                loginMessage.textContent =
                    "Login successful. Opening dashboard...";

                window.location.href =
                    "admin-dashboard.html";

            } catch (error) {

                console.error(
                    "Administrator login error:",
                    error
                );

                loginMessage.textContent =
                    "Unable to sign in. Check your login details.";

            }

            loginInProgress = false;

        }
    );

}
