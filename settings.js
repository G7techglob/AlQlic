console.log("Settings page loaded");

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut,
    deleteUser
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc,
    deleteDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const profileImage = document.getElementById("profileImage");
const displayName = document.getElementById("displayName");
const email = document.getElementById("email");

const logoutBtn = document.getElementById("logoutBtn");
const backBtn = document.getElementById("backBtn");



/* -----------------------------
   LOAD USER
-------------------------------- */

onAuthStateChanged(auth, async (user)=>{

    if(!user){

        window.location.href="login.html";
        return;

    }

    try{

        const docRef = doc(db,"users",user.uid);

        const docSnap = await getDoc(docRef);

        if(docSnap.exists()){

            const data = docSnap.data();

            displayName.textContent =
                data.username || "Unknown User";

            email.textContent =
                data.email || user.email;

            if(data.photoURL){

                profileImage.src =
                    data.photoURL;

            }

        }

    }catch(error){

        console.error(error);

    }

});


/* -----------------------------
   BACK BUTTON
-------------------------------- */

backBtn.addEventListener("click",()=>{

    window.location.href = "index.html";

});

/* -----------------------------
   LOGOUT
-------------------------------- */

logoutBtn.addEventListener("click",async()=>{

    const confirmLogout =
        confirm("Do you want to log out?");

    if(!confirmLogout) return;

    try{

        await signOut(auth);

        window.location.href="login.html";

    }

    catch(error){

        alert(error.message);

    }

});

const chatSettings = document.getElementById("chatSettings");

if (chatSettings) {
    chatSettings.addEventListener("click", () => {
        window.location.href = "./chat-settings.html";
    });
}

const privacySettings = document.querySelector(".settings-group:nth-of-type(2) .setting-item");

if (privacySettings) {
    privacySettings.addEventListener("click", () => {
        window.location.href = "./privacy-settings.html";
    });
}
const communityGuidelines = document.getElementById("communityGuidelines");

if (communityGuidelines) {
    communityGuidelines.addEventListener("click", () => {
        window.location.href = "./community.html";
    });
}

const privacyPolicy = document.getElementById("privacyPolicy");

if (privacyPolicy) {
    privacyPolicy.addEventListener("click", () => {
        window.location.href = "./privacy.html";
    });
}

const termsOfService = document.getElementById("termsOfService");

if (termsOfService) {
    termsOfService.addEventListener("click", () => {
        window.location.href = "./terms.html";
    });
}

const deleteAccount = document.getElementById("deleteAccount");

if (deleteAccount) {

    deleteAccount.addEventListener("click", async () => {

        const confirmDelete = confirm(
            "Are you sure you want to permanently delete your account?"
        );

        if (!confirmDelete) return;

        const user = auth.currentUser;

        if (!user) {
            alert("No user is logged in.");
            return;
        }

        try {

    await deleteDoc(doc(db, "users", user.uid));

    alert("Your profile data has been deleted.");

    window.location.href = "register.html";

} catch (error) {

    console.error(error);

    alert(
        "Unable to delete account. Please log out and log in again, then try again."
    );

        }

    });

}

const contactSupport = document.getElementById("contactSupport");

if (contactSupport) {
    contactSupport.addEventListener("click", () => {
        window.location.href = "./contact.html";
    });
}


const changePassword = document.getElementById("changePassword");

if (changePassword) {

    changePassword.addEventListener("click", () => {

        window.location.href = "./change-password.html";

    });

}

const blockedUsers = document.querySelectorAll(".settings-group")[1].querySelectorAll(".setting-item")[1];

if (blockedUsers) {

    blockedUsers.addEventListener("click", () => {

        window.location.href = "./blocked-users.html";

    });

}

const notificationSettings = document.querySelectorAll(".settings-group")[3].querySelector(".setting-item");

if (notificationSettings) {

    notificationSettings.addEventListener("click", () => {

        window.location.href = "./notification-settings.html";

    });

}

// -----------------------------
// DARK MODE
// -----------------------------

const darkModeToggle =
document.getElementById("darkModeToggle");


// Load saved mode

if(localStorage.getItem("darkMode") === "enabled"){

    document.body.classList.add("dark-mode");

    if(darkModeToggle){
        darkModeToggle.checked = true;
    }

}



// Toggle dark mode

if(darkModeToggle){

    darkModeToggle.addEventListener("change",()=>{


        if(darkModeToggle.checked){


            document.body.classList.add("dark-mode");


            localStorage.setItem(
                "darkMode",
                "enabled"
            );


        }else{


            document.body.classList.remove("dark-mode");


            localStorage.setItem(
                "darkMode",
                "disabled"
            );


        }


    });

}

const switchAccount = document.getElementById("switchAccount");

if(switchAccount){

    switchAccount.addEventListener("click",()=>{

        window.location.href="./switch-account.html";

    });

}


const userCard = document.getElementById("userCard");

if (userCard) {
    userCard.addEventListener("click", () => {
        window.location.href = "profile.html";
    });
}

const aboutApp = document.getElementById("aboutApp");

if (aboutApp) {
    aboutApp.addEventListener("click", () => {
        window.location.href = "about.html";
    });
}

// Open alqclic Version page

const appVersion = document.getElementById("appVersion");

if(appVersion){

    appVersion.addEventListener("click", () => {

        window.location.href = "version.html";

    });

}

// -----------------------------
// TWO STEP VERIFICATION PAGE
// -----------------------------

const twoFactor = document.getElementById("twoFactor");


if(twoFactor){

    twoFactor.addEventListener("click",()=>{

        window.location.href = "two-factor.html";

    });

}

// -----------------------------
// EMAIL VERIFICATION PAGE
// -----------------------------

const emailVerification = document.getElementById("emailVerification");

if (emailVerification) {

    emailVerification.addEventListener("click", () => {

        window.location.href = "verify-email.html";

    });

}
// -----------------------------
// SETTINGS SEARCH BUTTON
// -----------------------------
// -----------------------------
// SETTINGS HEADER SEARCH
// -----------------------------

const settingsSearchBtn = document.getElementById("settingsSearchBtn");
const settingsSearchBox = document.getElementById("settingsSearchBox");
const settingsSearchInput = document.getElementById("settingsSearchInput");
const closeSettingsSearch = document.getElementById("closeSettingsSearch");

const settingsGroups = document.querySelectorAll(".settings-group");

// OPEN SEARCH
settingsSearchBtn.addEventListener("click", () => {
    settingsSearchBox.classList.add("active");
    settingsSearchBtn.style.display = "none";
    closeSettingsSearch.style.display = "flex";
    settingsSearchInput.focus();
});

// FILTER SETTINGS
settingsSearchInput.addEventListener("input", () => {
    const searchText = settingsSearchInput.value.toLowerCase().trim();

    settingsGroups.forEach(group => {
        let hasMatch = false;

        group.querySelectorAll(".setting-item").forEach(item => {
            const matches = item.textContent.toLowerCase().includes(searchText);

            item.style.display = matches ? "flex" : "none";

            if (matches) hasMatch = true;
        });

        group.style.display = hasMatch ? "block" : "none";
    });
});

// CLOSE SEARCH
closeSettingsSearch.addEventListener("click", () => {
    settingsSearchInput.value = "";

    settingsGroups.forEach(group => {
        group.style.display = "";
        group.querySelectorAll(".setting-item").forEach(item => {
            item.style.display = "";
        });
    });

    settingsSearchBox.classList.remove("active");
    closeSettingsSearch.style.display = "none";
    settingsSearchBtn.style.display = "flex";
});

// ===============================
// CREATOR MONETIZATION
// ===============================

const creatorMonetization = document.getElementById(
    "creatorMonetization"
);

if (creatorMonetization) {
    creatorMonetization.addEventListener("click", () => {
        window.location.href = "creators.html";
    });
}


// GET ALQLIC VERIFIED
const getAlQlicVerified =
    document.getElementById("getAlQlicVerified");

if (getAlQlicVerified) {
    getAlQlicVerified.addEventListener("click", () => {
        window.location.href = "get-verified.html";
    });
}
