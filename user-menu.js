
import { auth, db } from "./firebase.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("userMenuContainer");

    if (!container) return;

    try {
        const response = await fetch("user-menu.html");

        if (!response.ok) {
            throw new Error("Unable to load user menu.");
        }

        container.innerHTML = await response.text();

    } catch (error) {
        console.error("User menu loading error:", error);
        return;
    }


    const menuBtn = document.getElementById("menuBtn");
    const profileMenu = document.getElementById("profileMenu");

    const reportBtn = document.getElementById("reportUser");
    const shareBtn = document.getElementById("shareProfile");
    const blockBtn = document.getElementById("blockUser");


    // GET VIEWED USER ID
    function getViewedUserId() {
        const params = new URLSearchParams(window.location.search);
        return params.get("uid");
    }


    // OPEN AND CLOSE MENU
    if (menuBtn && profileMenu) {

        menuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            profileMenu.classList.toggle("show");
        });

        profileMenu.addEventListener("click", (e) => {
            e.stopPropagation();
        });

        document.addEventListener("click", () => {
            profileMenu.classList.remove("show");
        });
    }


   // SHARE PROFILE
if (shareBtn) {

    shareBtn.addEventListener("click", () => {

        const userId = getViewedUserId();

        if (!userId) {
            alert("Unable to identify this profile.");
            return;
        }

        window.location.href =
            `share-users-profile.html?uid=${encodeURIComponent(userId)}`;

    });

}

   // BLOCK USER
if (blockBtn) {

    blockBtn.addEventListener("click", () => {

        const blockedUserId = getViewedUserId();

        if (!auth.currentUser) {
            alert("Please log in to block a user.");
            return;
        }

        if (!blockedUserId) {
            alert("Unable to identify this user.");
            return;
        }

        if (auth.currentUser.uid === blockedUserId) {
            alert("You cannot block yourself.");
            return;
        }

        window.location.href =
            `block-user.html?uid=${encodeURIComponent(blockedUserId)}`;

    });
}

    // REPORT USER
    if (reportBtn) {

        reportBtn.addEventListener("click", () => {

            const reportedUserId = getViewedUserId();

            if (!reportedUserId) {
                alert("Unable to identify this user.");
                return;
            }

            window.location.href =
                `report-user.html?uid=${encodeURIComponent(reportedUserId)}`;

        });
    }

});
