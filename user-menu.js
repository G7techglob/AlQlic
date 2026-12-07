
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

        shareBtn.addEventListener("click", async () => {

            const userId = getViewedUserId();

            if (!userId) {
                alert("Unable to identify this profile.");
                return;
            }

            const profileLink =
                `${window.location.origin}${window.location.pathname}?uid=${encodeURIComponent(userId)}`;

            try {

                if (navigator.share) {

                    await navigator.share({
                        title: "Join me on AlQlic",
                        text: "Check out this profile on AlQlic!",
                        url: profileLink
                    });

                } else if (navigator.clipboard && window.isSecureContext) {

                    await navigator.clipboard.writeText(profileLink);

                    alert("Profile link copied successfully!");

                } else {

                    window.prompt("Copy this profile link:", profileLink);

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    console.error("Share error:", error);
                    window.prompt("Copy this profile link:", profileLink);
                }
            }

            profileMenu.classList.remove("show");

        });
    }


    // BLOCK USER
    if (blockBtn) {

        blockBtn.addEventListener("click", async () => {

            const currentUser = auth.currentUser;
            const blockedUserId = getViewedUserId();

            if (!currentUser) {
                alert("Please log in to block a user.");
                return;
            }

            if (!blockedUserId) {
                alert("Unable to identify this user.");
                return;
            }

            if (currentUser.uid === blockedUserId) {
                alert("You cannot block yourself.");
                return;
            }

            const confirmed = confirm(
                "Are you sure you want to block this user?"
            );

            if (!confirmed) return;

            try {

                const blockId =
                    `${currentUser.uid}_${blockedUserId}`;

                await setDoc(
                    doc(db, "blockedUsers", blockId),
                    {
                        blockedBy: currentUser.uid,
                        blockedUserId: blockedUserId,
                        createdAt: serverTimestamp()
                    }
                );

                alert("User blocked successfully!");

                profileMenu.classList.remove("show");

            } catch (error) {

                console.error("Block user error:", error);

                alert("Unable to block this user. Please try again.");

            }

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
