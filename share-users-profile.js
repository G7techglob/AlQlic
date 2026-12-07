
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";


document.addEventListener("DOMContentLoaded", () => {

    const userInfo = document.getElementById("userInfo");
    const profileLink = document.getElementById("profileLink");
    const copyLinkBtn = document.getElementById("copyLinkBtn");
    const shareBtn = document.getElementById("shareBtn");
    const backBtn = document.getElementById("backBtn");
    const statusMessage = document.getElementById("statusMessage");

    const params = new URLSearchParams(window.location.search);
    const userId = params.get("uid");

    const defaultPhoto = "images/default-avatar.png";

    let loadedProfileLink = "";

    backBtn.addEventListener("click", () => {
        window.history.back();
    });


    if (!userId) {
        userInfo.textContent = "Unable to identify this profile.";
        statusMessage.textContent = "Please return to the previous page.";
        return;
    }


    onAuthStateChanged(auth, async (user) => {

        if (!user) {
            userInfo.textContent = "Please log in to continue.";
            statusMessage.textContent = "You must be logged in to share a profile.";
            return;
        }

        try {

            const userRef = doc(db, "users", userId);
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


            loadedProfileLink =
                `${window.location.origin}/AlQlic/profile.html?uid=${encodeURIComponent(userId)}`;

            profileLink.value = loadedProfileLink;

            copyLinkBtn.disabled = false;
            shareBtn.disabled = false;

            statusMessage.textContent = "";


        } catch (error) {

            console.error("Share profile loading error:", error);

            userInfo.textContent = "Unable to load this profile.";
            statusMessage.textContent = "Please try again later.";

        }

    });


    // COPY PROFILE LINK
    copyLinkBtn.addEventListener("click", async () => {

        if (!loadedProfileLink) return;

        try {

            await navigator.clipboard.writeText(loadedProfileLink);

            statusMessage.textContent = "Profile link copied successfully!";

        } catch (error) {

            console.error("Copy link error:", error);

            profileLink.focus();
            profileLink.select();

            statusMessage.textContent =
                "Select and copy the profile link above.";

        }

    });


    // SHARE PROFILE
    shareBtn.addEventListener("click", async () => {

        if (!loadedProfileLink) return;

        try {

            if (navigator.share) {

                await navigator.share({
                    title: "Join me on AlQlic",
                    text: "Check out this profile on AlQlic!",
                    url: loadedProfileLink
                });

            } else {

                await navigator.clipboard.writeText(loadedProfileLink);

                statusMessage.textContent =
                    "Profile link copied successfully!";

            }

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error("Share error:", error);

                statusMessage.textContent =
                    "Unable to share this profile. Please copy the link instead.";

            }

        }

    });

});
