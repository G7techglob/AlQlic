
import { auth, db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


document.addEventListener("DOMContentLoaded", async () => {

    const form = document.getElementById("reportUserForm");
    const reasonInput = document.getElementById("reportReason");
    const detailsInput = document.getElementById("reportDetails");
    const submitBtn = document.getElementById("submitReportBtn");
    const message = document.getElementById("reportMessage");

    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const reportedUserId = params.get("uid");

    if (!reportedUserId) {
        message.textContent = "Unable to identify the user being reported.";
        submitBtn.disabled = true;
        return;
    }

    await auth.authStateReady();

    const currentUser = auth.currentUser;

    if (!currentUser) {
        message.textContent = "Please log in before reporting a user.";
        submitBtn.disabled = true;
        return;
    }

    if (currentUser.uid === reportedUserId) {
        message.textContent = "You cannot report your own account.";
        submitBtn.disabled = true;
        return;
    }

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const reason = reasonInput.value;
        const details = detailsInput.value.trim();

        if (!reason) {
            message.textContent = "Please select a reason for your report.";
            return;
        }

        if (details.length > 1000) {
            message.textContent = "Details cannot exceed 1000 characters.";
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        try {

            await addDoc(collection(db, "userReports"), {

                reportedBy: currentUser.uid,
                reportedUserId: reportedUserId,
                reason: reason,
                details: details,
                status: "open",
                createdAt: serverTimestamp()

            });

            message.textContent =
                "Thank you. Your report has been submitted successfully.";

            message.style.color = "green";

            form.reset();

        } catch (error) {

            console.error("Report submission error:", error);

            message.textContent =
                "Unable to submit your report. Please try again.";

            message.style.color = "red";

        } finally {

            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Report";

        }

    });

});
