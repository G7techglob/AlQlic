
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";


document.addEventListener("DOMContentLoaded", () => {

    const userInfo = document.getElementById("userInfo");
    const confirmBlockBtn = document.getElementById("confirmBlockBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const backBtn = document.getElementById("backBtn");
    const statusMessage = document.getElementById("statusMessage");

    const params = new URLSearchParams(window.location.search);
    const blockedUserId = params.get("uid");

    let currentUser = null;
    let profileLoaded = false;

    const defaultPhoto = "images/default-avatar.png";

    function goBack() {
        window.history.back();
    }

    backBtn.addEventListener("click", goBack);
    cancelBtn.addEventListener("click", goBack);


    if (!blockedUserId) {
        userInfo.textContent = "User profile could not be identified.";
        statusMessage.textContent = "Please return to the profile.";
        return;
    }


    onAuthStateChanged(auth, async (user) => {

        currentUser = user;

        if (!user) {
            userInfo.textContent = "Please log in to continue.";
            statusMessage.textContent = "You must be logged in to block a user.";
            return;
        }

        if (user.uid === blockedUserId) {
            userInfo.textContent = "You cannot block yourself.";
            statusMessage.textContent = "This is your own profile.";
            return;
        }

        try {

            const userRef = doc(db, "users", blockedUserId);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                userInfo.textContent = "This user does not exist.";
                statusMessage.textContent = "The profile could not be found.";
                return;
            }

            const profile = userSnap.data();

            const name = profile.name || profile.username || "AlQlic User";
            const username = profile.username || "";
            const photo = profile.photoURL || defaultPhoto;

            userInfo.innerHTML = `
                <img src="${photo}" alt="Profile photo"
                     onerror="this.src='${defaultPhoto}'">
                <h3>${name}</h3>
                <p>${username ? "@" + username : ""}</p>
            `;

            profileLoaded = true;

            const blockId = `${currentUser.uid}_${blockedUserId}`;
            const blockRef = doc(db, "blockedUsers", blockId);
            const blockSnap = await getDoc(blockRef);

            if (blockSnap.exists()) {
                statusMessage.textContent = "You have already blocked this user.";
                confirmBlockBtn.disabled = true;
                return;
            }

            confirmBlockBtn.disabled = false;

        } catch (error) {

            console.error("Profile loading error:", error);

            userInfo.textContent = "Unable to load this profile.";
            statusMessage.textContent = "Please try again later.";

        }

    });


    confirmBlockBtn.addEventListener("click", async () => {

        if (!currentUser || !profileLoaded || !blockedUserId) {
            return;
        }

        confirmBlockBtn.disabled = true;
        confirmBlockBtn.textContent = "Blocking...";

        try {

            const blockId = `${currentUser.uid}_${blockedUserId}`;

            await setDoc(
                doc(db, "blockedUsers", blockId),
                {
                    blockedBy: currentUser.uid,
                    blockedUserId: blockedUserId,
                    createdAt: serverTimestamp()
                }
            );

            statusMessage.textContent = "User blocked successfully!";
            confirmBlockBtn.textContent = "Blocked";

        } catch (error) {

            console.error("Block user error:", error);

            statusMessage.textContent =
                "Unable to block this user. Please try again.";

            confirmBlockBtn.disabled = false;
            confirmBlockBtn.textContent = "Block User";

        }

    });

});
