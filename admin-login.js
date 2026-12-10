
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

// =====================================
// OFFICIAL ALQLIC CEO ACCOUNT
// =====================================

const CEO_EMAIL = "matchconnect9@gmail.com";

const CEO_UID = "6YUXXXZSHLdZ1JCiYxvEmf2btg83";

// =====================================
// PAGE ELEMENTS
// =====================================

const adminLoginForm =
    document.getElementById("adminLoginForm");

const loginMessage =
    document.getElementById("loginMessage");

// =====================================
// VERIFY CEO ACCOUNT
// =====================================

async function verifyCEO(user) {

    if (!user) {
        return false;
    }

    // Check CEO email
    if (user.email !== CEO_EMAIL) {
        return false;
    }

    // Check official CEO UID
    if (user.uid !== CEO_UID) {
        return false;
    }

    // Check CEO administrator record
    const adminRef = doc(db, "admins", CEO_UID);

    const adminSnapshot = await getDoc(adminRef);

    if (!adminSnapshot.exists()) {
        return false;
    }

    const adminData = adminSnapshot.data();

    // Check CEO role and account status
    if (
        adminData.role !== "superAdmin" ||
        adminData.active !== true
    ) {
        return false;
    }

    return true;
}

// =====================================
// CHECK EXISTING LOGIN
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        return;
    }

    try {

        const isCEO = await verifyCEO(user);

        if (isCEO) {

            window.location.href =
                "admin-creators.html";

        } else {

            await signOut(auth);

        }

    } catch (error) {

        console.error("CEO verification error:", error);

        await signOut(auth);

    }

});

// =====================================
// CEO LOGIN
// =====================================

if (adminLoginForm) {

    adminLoginForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const email =
                document.getElementById("adminEmail").value.trim();

            const password =
                document.getElementById("adminPassword").value;

            loginMessage.textContent =
                "Verifying CEO account...";

            try {

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        email,
                        password
                    );

                const user = userCredential.user;

                const isCEO = await verifyCEO(user);

                if (!isCEO) {

                    await signOut(auth);

                    loginMessage.textContent =
                        "Access denied. This account is not the official AlQlic CEO.";

                    return;
                }

                loginMessage.textContent =
                    "CEO verified. Opening dashboard...";

                window.location.href =
                    "admin-creators.html";

            } catch (error) {

                console.error("CEO login error:", error);

                loginMessage.textContent =
                    "Unable to verify CEO account. Check your login details and try again.";

            }

        }
    );

}
