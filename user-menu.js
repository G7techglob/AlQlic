
import { auth, db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";


document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("userMenuContainer");

    if (!container) return;

    const response = await fetch("user-menu.html");
    container.innerHTML = await response.text();

    const menuBtn = document.getElementById("menuBtn");
    const profileMenu = document.getElementById("profileMenu");
    const reportBtn = document.getElementById("reportUser");

    // Open and close menu
    if (menuBtn && profileMenu) {

        menuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            profileMenu.classList.toggle("show");
        });

        document.addEventListener("click", (e) => {

            if (
                !profileMenu.contains(e.target) &&
                !menuBtn.contains(e.target)
            ) {
                profileMenu.classList.remove("show");
            }

        });

    }

    // REPORT USER
    if (reportBtn) {

        reportBtn.addEventListener("click", async () => {

            const params = new URLSearchParams(window.location.search);
            const reportedUserId = params.get("uid");

            if (!reportedUserId) {
                alert("Unable to identify this user.");
                return;
            }

            // Wait for Firebase authentication
            const currentUser = await new Promise((resolve) => {

                const unsubscribe = onAuthStateChanged(auth, (user) => {
                    unsubscribe();
                    resolve(user);
                });

            });

            if (!currentUser) {
                alert("Please log in before reporting a user.");
                return;
            }

            if (currentUser.uid === reportedUserId) {
                alert("You cannot report your own account.");
                return;
            }

            const reason = prompt(
                "Why are you reporting this user?\n\n" +
                "1. Harassment or bullying\n" +
                "2. Fake account\n" +
                "3. Scam or fraud\n" +
                "4. Inappropriate content\n" +
                "5. Hate speech\n" +
                "6. Impersonation\n" +
                "7. Other\n\n" +
                "Enter a number from 1 to 7:"
            );

            if (reason === null) return;

            const reasons = [
                "Harassment or bullying",
                "Fake account",
                "Scam or fraud",
                "Inappropriate content",
                "Hate speech",
                "Impersonation",
                "Other"
            ];

            const selectedReason = reasons[Number(reason) - 1];

            if (!selectedReason) {
                alert("Please enter a valid number from 1 to 7.");
                return;
            }

            const details = prompt(
                "Would you like to provide more details? (Optional)"
            );

            if (details === null) return;

            if (details.length > 1000) {
                alert("Your details must not exceed 1000 characters.");
                return;
            }

            try {

                await addDoc(collection(db, "userReports"), {

                    reportedBy: currentUser.uid,
                    reportedUserId: reportedUserId,
                    reason: selectedReason,
                    details: details.trim(),
                    status: "open",
                    createdAt: serverTimestamp()

                });

                profileMenu.classList.remove("show");

                alert("Thank you. Your report has been submitted.");

            } catch (error) {

                console.error("User report error:", error);

                alert("Unable to submit your report. Please try again.");

            }

        });

    }

});
