
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// =====================================
// ALQLIC PLATFORM WALLET
// =====================================

// Page elements
const ceoWalletView =
    document.getElementById("ceoWalletView");

const managerWalletView =
    document.getElementById("managerWalletView");

const walletAccessDenied =
    document.getElementById("walletAccessDenied");

const walletMessage =
    document.getElementById("walletMessage");

const walletBackBtn =
    document.getElementById("walletBackBtn");

// CEO UID
const CEO_UID =
    "6YUXXXZSHLdZ1JCiYxvEmf2btg83";

// =====================================
// DISPLAY MESSAGE
// =====================================

function showWalletMessage(message) {

    if (!walletMessage) return;

    walletMessage.textContent = message;
    walletMessage.hidden = false;

}

// =====================================
// HIDE ALL WALLET VIEWS
// =====================================

function hideAllWalletViews() {

    if (ceoWalletView) {
        ceoWalletView.hidden = true;
    }

    if (managerWalletView) {
        managerWalletView.hidden = true;
    }

    if (walletAccessDenied) {
        walletAccessDenied.hidden = true;
    }

}

// =====================================
// BACK BUTTON
// =====================================

if (walletBackBtn) {

    walletBackBtn.addEventListener("click", () => {

        window.history.back();

    });

}

console.log("AlQlic Platform Wallet JS loaded.");


// =====================================
// VERIFY CEO WALLET ACCESS
// =====================================

onAuthStateChanged(auth, async (user) => {

    hideAllWalletViews();

    if (!user) {
        showWalletMessage("Please log in to access the platform wallet.");
        return;
    }

    try {

        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (
            user.uid === CEO_UID &&
            adminSnap.exists() &&
            adminSnap.data().role === "superAdmin" &&
            adminSnap.data().active === true
        ) {

            ceoWalletView.hidden = false;

            console.log("CEO wallet access granted.");

        } else {

            walletAccessDenied.hidden = false;

            console.log("Wallet access denied.");

        }

    } catch (error) {

        console.error("Wallet access error:", error);

        walletAccessDenied.hidden = false;

        showWalletMessage("Unable to verify wallet access. Please try again.");

    }

});



// =====================================
// CEO WALLET BUTTON CONTROLS
// =====================================

function showComingSoon(feature) {

    showWalletMessage(
        feature + " is not connected yet. We will implement it next."
    );

}

document.getElementById("loadMoneyBtn")?.addEventListener("click", () => {
    showComingSoon("Load Money");
});

document.getElementById("sendMoneyBtn")?.addEventListener("click", () => {
    showComingSoon("Send Money");
});

document.getElementById("withdrawMoneyBtn")?.addEventListener("click", () => {
    showComingSoon("Withdraw Money");
});

document.getElementById("refundMoneyBtn")?.addEventListener("click", () => {
    showComingSoon("Manage Refunds");
});

document.getElementById("viewTransactionsBtn")?.addEventListener("click", () => {
    showComingSoon("Transaction History");
});

document.getElementById("exportWalletReportBtn")?.addEventListener("click", () => {
    showComingSoon("Export Financial Report");
});


// =====================================
// DEPOSIT MONEY PANEL
// =====================================

const loadMoneyBtn =
    document.getElementById("loadMoneyBtn");

const loadMoneyPanel =
    document.getElementById("loadMoneyPanel");

const cancelDepositBtn =
    document.getElementById("cancelDepositBtn");

if (loadMoneyBtn && loadMoneyPanel) {

    loadMoneyBtn.addEventListener("click", () => {

        loadMoneyPanel.hidden = false;

        loadMoneyPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}

if (cancelDepositBtn && loadMoneyPanel) {

    cancelDepositBtn.addEventListener("click", () => {

        loadMoneyPanel.hidden = true;

    });

}


// =====================================
// SEND MONEY PANEL
// =====================================

const sendMoneyBtn =
    document.getElementById("sendMoneyBtn");

const sendMoneyPanel =
    document.getElementById("sendMoneyPanel");

const cancelSendMoneyBtn =
    document.getElementById("cancelSendMoneyBtn");

if (sendMoneyBtn && sendMoneyPanel) {

    sendMoneyBtn.addEventListener("click", () => {

        sendMoneyPanel.hidden = false;

        sendMoneyPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}

if (cancelSendMoneyBtn && sendMoneyPanel) {

    cancelSendMoneyBtn.addEventListener("click", () => {

        sendMoneyPanel.hidden = true;

    });

}


// =====================================
// WITHDRAW MONEY PANEL
// =====================================

const withdrawMoneyBtn =
    document.getElementById("withdrawMoneyBtn");

const withdrawMoneyPanel =
    document.getElementById("withdrawMoneyPanel");

const cancelWithdrawalBtn =
    document.getElementById("cancelWithdrawalBtn");

if (withdrawMoneyBtn && withdrawMoneyPanel) {

    withdrawMoneyBtn.addEventListener("click", () => {

        withdrawMoneyPanel.hidden = false;

        withdrawMoneyPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}

if (cancelWithdrawalBtn && withdrawMoneyPanel) {

    cancelWithdrawalBtn.addEventListener("click", () => {

        withdrawMoneyPanel.hidden = true;

    });

}



// =====================================
// REFUND MANAGEMENT PANEL
// =====================================

const refundMoneyBtn =
    document.getElementById("refundMoneyBtn");

const refundMoneyPanel =
    document.getElementById("refundMoneyPanel");

const cancelRefundBtn =
    document.getElementById("cancelRefundBtn");

if (refundMoneyBtn && refundMoneyPanel) {

    refundMoneyBtn.addEventListener("click", () => {

        refundMoneyPanel.hidden = false;

        refundMoneyPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}

if (cancelRefundBtn && refundMoneyPanel) {

    cancelRefundBtn.addEventListener("click", () => {

        refundMoneyPanel.hidden = true;

    });

}


// =====================================
// REFUND MANAGEMENT PANEL
// =====================================

const refundMoneyBtn =
    document.getElementById("refundMoneyBtn");

const refundMoneyPanel =
    document.getElementById("refundMoneyPanel");

const cancelRefundBtn =
    document.getElementById("cancelRefundBtn");

if (refundMoneyBtn && refundMoneyPanel) {

    refundMoneyBtn.addEventListener("click", () => {

        refundMoneyPanel.hidden = false;

        refundMoneyPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}

if (cancelRefundBtn && refundMoneyPanel) {

    cancelRefundBtn.addEventListener("click", () => {

        refundMoneyPanel.hidden = true;

    });

}


// =====================================
// TRANSACTION HISTORY
// =====================================

const viewTransactionsBtn =
    document.getElementById("viewTransactionsBtn");

const ceoTransactions =
    document.getElementById("ceoTransactions");

if (viewTransactionsBtn && ceoTransactions) {

    viewTransactionsBtn.addEventListener("click", () => {

        ceoTransactions.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        showWalletMessage(
            "Transaction history section opened."
        );

    });

}


// =====================================
// EXPORT FINANCIAL REPORT
// =====================================

const exportWalletReportBtn =
    document.getElementById("exportWalletReportBtn");

if (exportWalletReportBtn) {

    exportWalletReportBtn.addEventListener("click", () => {

        const reportData = [
            ["AlQlic Central Wallet Financial Report"],
            ["Generated", new Date().toLocaleString()],
            [],
            ["Financial Item", "Displayed Value"],
            ["Wallet Balance", document.getElementById("walletBalance")?.textContent || "Not loaded"],
            ["Total Received", document.getElementById("totalReceived")?.textContent || "Not loaded"],
            ["Total Sent", document.getElementById("totalSent")?.textContent || "Not loaded"],
            ["Pending Payments", document.getElementById("pendingPayments")?.textContent || "Not loaded"],
            ["Total Refunds", document.getElementById("totalRefunds")?.textContent || "Not loaded"]
        ];

        const csv = reportData.map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "AlQlic-Wallet-Report.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        showWalletMessage(
            "Financial report downloaded. Check your Downloads folder."
        );

    });

}



// =====================================
// EXPORT FINANCIAL REPORT
// =====================================

const exportWalletReportBtn =
    document.getElementById("exportWalletReportBtn");

if (exportWalletReportBtn) {

    exportWalletReportBtn.addEventListener("click", () => {

        const reportData = [
            ["AlQlic Central Wallet Financial Report"],
            ["Generated", new Date().toLocaleString()],
            [],
            ["Financial Item", "Displayed Value"],
            ["Wallet Balance", document.getElementById("walletBalance")?.textContent || "Not loaded"],
            ["Total Received", document.getElementById("totalReceived")?.textContent || "Not loaded"],
            ["Total Sent", document.getElementById("totalSent")?.textContent || "Not loaded"],
            ["Pending Payments", document.getElementById("pendingPayments")?.textContent || "Not loaded"],
            ["Total Refunds", document.getElementById("totalRefunds")?.textContent || "Not loaded"]
        ];

        const csv = reportData.map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "AlQlic-Wallet-Report.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        showWalletMessage(
            "Financial report downloaded. Check your Downloads folder."
        );

    });

}


// =====================================
// MANAGER PAYMENT RECORDS
// =====================================

const viewPaymentRecordsBtn =
    document.getElementById("viewPaymentRecordsBtn");

const managerTransactions =
    document.getElementById("managerTransactions");

if (viewPaymentRecordsBtn && managerTransactions) {

    viewPaymentRecordsBtn.addEventListener("click", () => {

        managerTransactions.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        showWalletMessage(
            "Manager payment records section opened."
        );

    });

}



// =====================================
// MANAGER SERVICE REQUESTS
// =====================================

const viewServiceRequestsBtn =
    document.getElementById("viewServiceRequestsBtn");

const managerServiceRequests =
    document.getElementById("managerServiceRequests");

if (viewServiceRequestsBtn && managerServiceRequests) {

    viewServiceRequestsBtn.addEventListener("click", () => {

        managerServiceRequests.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        showWalletMessage(
            "Manager service requests section opened."
        );

    });

}



