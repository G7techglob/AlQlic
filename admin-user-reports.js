
/* =====================================
   ALQLIC ADMIN USER REPORTS DASHBOARD
===================================== */

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot,
    doc,
    updateDoc,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ==========================================
// ADMIN CONFIGURATION
// ==========================================

const ADMIN_UID = "6YUXXXZSHLdZ1JCiYxvEmf2btg83";


// ==========================================
// PAGE ELEMENTS
// ==========================================

const reportsList = document.getElementById("reportsList");
const statusFilter = document.getElementById("statusFilter");

const totalReports = document.getElementById("totalReports");
const openReports = document.getElementById("openReports");
const reviewedReports = document.getElementById("reviewedReports");
const dismissedReports = document.getElementById("dismissedReports");
const actionTakenReports = document.getElementById("actionTakenReports");

const backBtn = document.getElementById("backBtn");

let allReports = [];

let reportsUnsubscribe = null;


// ==========================================
// BACK BUTTON
// ==========================================

if (backBtn) {
    backBtn.addEventListener("click", () => {
        window.history.back();
    });
}


// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

onAuthStateChanged(auth, (user) => {

    if (!user) {
        window.location.replace("admin-login.html");
        return;
    }

    if (user.uid !== ADMIN_UID) {
        alert("Access denied. Administrator permission required.");
        window.location.replace("index.html");
        return;
    }

    console.log("AlQlic administrator verified.");

    loadUserReports();

});


// ==========================================
// LOAD USER REPORTS
// ==========================================

function loadUserReports() {

    const reportsQuery = query(
        collection(db, "userReports"),
        orderBy("createdAt", "desc")
    );

    reportsUnsubscribe = onSnapshot(
        reportsQuery,

        (snapshot) => {

            allReports = snapshot.docs.map((reportDoc) => ({
                id: reportDoc.id,
                ...reportDoc.data()
            }));

            updateSummary();
            displayReports();

        },

        (error) => {

            console.error(
                "Error loading user reports:",
                error
            );

            reportsList.textContent =
                "Unable to load user reports. Check administrator permissions.";

        }
    );

}


// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {

    totalReports.textContent = allReports.length;

    openReports.textContent = allReports.filter(
        report => report.status === "open"
    ).length;

    reviewedReports.textContent = allReports.filter(
        report => report.status === "reviewed"
    ).length;

    dismissedReports.textContent = allReports.filter(
        report => report.status === "dismissed"
    ).length;

    actionTakenReports.textContent = allReports.filter(
        report => report.status === "action-taken"
    ).length;

}


// ==========================================
// DISPLAY USER REPORTS
// ==========================================

function displayReports() {

    const selectedStatus = statusFilter.value;

    const filteredReports = selectedStatus === "all"
        ? allReports
        : allReports.filter(
            report => report.status === selectedStatus
        );

    reportsList.replaceChildren();

    if (filteredReports.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent = "No user reports found.";

        reportsList.appendChild(empty);

        return;
    }

    filteredReports.forEach((report) => {

        const card = document.createElement("div");

        card.className = "user-report";


        // ==================================
        // REPORT HEADING
        // ==================================

        const heading = document.createElement("h3");

        heading.className = "report-heading";

        heading.textContent = "User Report";


        // ==================================
        // REPORTER UID
        // ==================================

        const reporter = document.createElement("p");

        reporter.className = "report-detail";

        reporter.textContent =
            "Reported By (Reporter UID): " +
            (report.reportedBy || "Unavailable");


        // ==================================
        // REPORTED USER UID
        // ==================================

        const reportedUser = document.createElement("p");

        reportedUser.className = "report-detail";

        reportedUser.textContent =
            "Reported User UID: " +
            (report.reportedUserId || "Unavailable");


        // ==================================
        // REPORT REASON
        // ==================================

        const reason = document.createElement("p");

        reason.className = "report-detail report-reason";

        reason.textContent =
            "Reason: " + (report.reason || "Not specified");


        // ==================================
        // REPORT DETAILS
        // ==================================

        const details = document.createElement("div");

        details.className = "report-description";

        details.textContent =
            report.details || "No additional details provided.";


        // ==================================
        // REPORT DATE
        // ==================================

        const date = document.createElement("p");

        date.className = "report-date";

        date.textContent =
            report.createdAt &&
            typeof report.createdAt.toDate === "function"
                ? "Submitted: " + report.createdAt.toDate().toLocaleString()
                : "Submission date unavailable";


        // ==================================
        // STATUS SELECT
        // ==================================

        const actions = document.createElement("div");

        actions.className = "report-actions";

        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        statusSelect.setAttribute(
            "aria-label",
            "Update report status"
        );

        const statuses = [
            ["open", "Open"],
            ["reviewed", "Reviewed"],
            ["dismissed", "Dismissed"],
            ["action-taken", "Action Taken"]
        ];

        statuses.forEach(([value, label]) => {

            const option = document.createElement("option");

            option.value = value;

            option.textContent = label;

            statusSelect.appendChild(option);

        });

        statusSelect.value = report.status || "open";


        // ==================================
        // UPDATE REPORT STATUS
        // ==================================

        statusSelect.addEventListener("change", async () => {

            const previousStatus = report.status || "open";

            const newStatus = statusSelect.value;

            statusSelect.disabled = true;

            try {

                await updateDoc(
                    doc(db, "userReports", report.id),
                    {
                        status: newStatus
                    }
                );

            } catch (error) {

                console.error(
                    "Error updating report status:",
                    error
                );

                alert("Unable to update report status. Please try again.");

                statusSelect.value = previousStatus;

            } finally {

                statusSelect.disabled = false;

            }

        });


        actions.appendChild(statusSelect);

        card.append(
            heading,
            reporter,
            reportedUser,
            reason,
            details,
            date,
            actions
        );

        reportsList.appendChild(card);

    });

}


// ==========================================
// FILTER REPORTS
// ==========================================

if (statusFilter) {

    statusFilter.addEventListener("change", () => {
        displayReports();
    });

}
