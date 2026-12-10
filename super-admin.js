
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Official AlQlic CEO UID
const CEO_UID = "6YUXXXZSHLdZ1JCiYxvEmf2btg83";

const message =
    document.getElementById("superAdminMessage");

const backButton =
    document.getElementById("backToDashboard");

// =====================================
// CEO ACCESS VERIFICATION
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("admin-login.html");
        return;

    }

    try {

        // Confirm the official CEO identity
        if (user.uid !== CEO_UID) {

            await signOut(auth);

            window.location.replace("admin-dashboard.html");
            return;

        }

        // Check CEO administrator record
        const ceoRef =
            doc(db, "admins", CEO_UID);

        const ceoSnapshot =
            await getDoc(ceoRef);

        if (!ceoSnapshot.exists()) {

            await signOut(auth);

            window.location.replace("admin-login.html");
            return;

        }

        const ceoData = ceoSnapshot.data();

        // Confirm CEO role and active status
        if (
            ceoData.role !== "superAdmin" ||
            ceoData.active !== true
        ) {

            await signOut(auth);

            window.location.replace("admin-login.html");
            return;

        }

        // CEO successfully verified
        document.body.style.display = "block";

        if (message) {

            message.textContent =
                "CEO identity verified. Welcome to the control centre.";

        }

    } catch (error) {

        console.error(
            "Super Admin verification error:",
            error
        );

        if (message) {

            message.textContent =
                "Unable to verify CEO access. Please try again.";

        }

    }

});

// =====================================
// BACK TO DASHBOARD
// =====================================

if (backButton) {

    backButton.addEventListener("click", () => {

        window.location.href =
            "admin-dashboard.html";

    });

}
