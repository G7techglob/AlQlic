
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc,
    deleteDoc,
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
    let isBlocked = false;
    let blockRef = null;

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
            statusMessage.textContent =
                "You must be logged in to block a user.";
            return;
        }

        if (user.uid === blockedUserId) {
            userInfo.textContent = "You cannot block yourself.";
            statusMessage.textContent = "This is your own profile.";
            return;
        }

        confirmBlockBtn.disabled = true;

        try {

            const userRef = doc(db, "users", blockedUserId);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                userInfo.textContent = "This user does not exist.";
                statusMessage.textContent =
                    "The profile could not be found.";
                return;
            }

            const profile = userSnap.data();

            const name = profile.name || profile.username || "AlQlic User";
            const username = profile.username || "";
            const photo = profile.photoURL || defaultPhoto;

            userInfo.innerHTML = "";

            const image = document.createElement("img");
            image.src = photo;
            image.alt = "Profile photo";
            image.onerror = () => {
                image.src = defaultPhoto;
            };

            const heading = document.createElement("h3");
            heading.textContent = name;

            const usernameText = document.createElement("p");
            usernameText.textContent = username ? "@" + username : "";

            userInfo.append(image, heading, usernameText);

            blockRef = doc(
                db,
                "blockedUsers",
                `${currentUser.uid}_${blockedUserId}`
            );

            const blockSnap = await getDoc(blockRef);

            isBlocked = blockSnap.exists();
            profileLoaded = true;

            if (isBlocked) {
                confirmBlockBtn.textContent = "Unblock User";
                statusMessage.textContent =
                    "You have already blocked this user.";
            } else {
                confirmBlockBtn.textContent = "Block User";
                statusMessage.textContent = "";
            }

            confirmBlockBtn.disabled = false;

        } catch (error) {

            console.error("Profile loading error:", error);

            userInfo.textContent = "Unable to load this profile.";
            statusMessage.textContent =
                "Please try again later.";

        }

    });


    confirmBlockBtn.addEventListener("click", async () => {

        if (!currentUser || !profileLoaded || !blockRef) {
            return;
        }

        confirmBlockBtn.disabled = true;

        try {

            if (isBlocked) {

                confirmBlockBtn.textContent = "Unblocking...";

                await deleteDoc(blockRef);

                isBlocked = false;

                confirmBlockBtn.textContent = "Block User";
                statusMessage.textContent =
                    "User unblocked successfully!";

            } else {

                confirmBlockBtn.textContent = "Blocking...";

                await setDoc(blockRef, {
                    blockedBy: currentUser.uid,
                    blockedUserId: blockedUserId,
                    createdAt: serverTimestamp()
                });

                isBlocked = true;

                confirmBlockBtn.textContent = "Unblock User";
                statusMessage.textContent =
                    "User blocked successfully!";

            }

        } catch (error) {

            console.error("Block/unblock error:", error);

            statusMessage.textContent =
                "Unable to complete this action. Please try again.";

            confirmBlockBtn.textContent =
                isBlocked ? "Unblock User" : "Block User";

        }

        confirmBlockBtn.disabled = false;

    });

});
