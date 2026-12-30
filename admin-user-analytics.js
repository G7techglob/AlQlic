```javascript
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const analyticsMessage = document.getElementById("analyticsMessage");
const analyticsContent = document.getElementById("analyticsContent");

const totalUsersElement = document.getElementById("totalUsers");
const onlineUsersElement = document.getElementById("onlineUsers");
const activeUsersElement = document.getElementById("activeUsers");
const inactiveUsersElement = document.getElementById("inactiveUsers");

const refreshButton = document.getElementById("refreshAnalytics");
const lastUpdatedElement = document.getElementById("lastUpdated");
const trackingNotice = document.getElementById("trackingNotice");

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;


// Convert Firestore timestamps, dates, or numbers into milliseconds.
function getTimeValue(value) {

    if (!value) return null;

    if (typeof value.toDate === "function") {
        return value.toDate().getTime();
    }

    if (value instanceof Date) {
        return value.getTime();
    }

    if (typeof value === "number") {

        // Support both seconds and milliseconds.
        return value < 100000000000
            ? value * 1000
            : value;
    }

    if (typeof value === "string") {

        const parsed = Date.parse(value);

        return Number.isNaN(parsed)
            ? null
            : parsed;
    }

    return null;
}


// Find the first usable date field in a user document.
function getUserActivityTime(user) {

    const possibleFields = [
        "lastActive",
        "lastActivity",
        "lastSeen",
        "lastLogin",
        "updatedAt"
    ];

    for (const field of possibleFields) {

        const time = getTimeValue(user[field]);

        if (time !== null) {
            return time;
        }
    }

    return null;
}


// Find a user's registration date.
function getRegistrationTime(user) {

    const possibleFields = [
        "createdAt",
        "created_at",
        "registeredAt",
        "registrationDate",
        "dateCreated"
    ];

    for (const field of possibleFields) {

        const time = getTimeValue(user[field]);

        if (time !== null) {
            return time;
        }
    }

    return null;
}


// Check common online-presence fields.
function isUserOnline(user) {

    if (user.isOnline === true) return true;
    if (user.online === true) return true;

    if (
        typeof user.status === "string" &&
        user.status.toLowerCase() === "online"
    ) {
        return true;
    }

    return false;
}


// Format a month label.
function getMonthLabel(date) {

    return date.toLocaleDateString("en", {
        month: "short",
        year: "2-digit"
    });
}


// Build the last 12 months of registration statistics.
function buildMonthlyRegistrations(users) {

    const now = new Date();

    const months = [];

    for (let i = 11; i >= 0; i--) {

        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        months.push({
            year: date.getFullYear(),
            month: date.getMonth(),
            label: getMonthLabel(date),
            count: 0
        });
    }

    users.forEach(user => {

        const registrationTime = getRegistrationTime(user);

        if (registrationTime === null) return;

        const date = new Date(registrationTime);

        const matchingMonth = months.find(item =>
            item.year === date.getFullYear() &&
            item.month === date.getMonth()
        );

        if (matchingMonth) {
            matchingMonth.count++;
        }
    });

    return months;
}


// Draw the registration chart without an external chart library.
function drawRegistrationChart(months) {

    const canvas = document.getElementById("registrationChart");
    const message = document.getElementById("chartMessage");

    const context = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    context.clearRect(0, 0, width, height);

    const padding = {
        top: 20,
        right: 20,
        bottom: 45,
        left: 35
    };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const highestValue = Math.max(
        1,
        ...months.map(item => item.count)
    );

    const maxValue = Math.ceil(highestValue * 1.2);

    // Horizontal grid lines and number labels.
    context.font = "11px Arial";
    context.textAlign = "right";
    context.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {

        const value = Math.round(maxValue - (maxValue * i / 4));

        const y = padding.top + (chartHeight * i / 4);

        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(width - padding.right, y);

        context.strokeStyle = getComputedStyle(document.body)
            .getPropertyValue("--border-color")
            .trim() || "#ddd";

        context.stroke();

        context.fillStyle = getComputedStyle(document.body)
            .getPropertyValue("--secondary-text")
            .trim() || "#777";

        context.fillText(value, padding.left - 8, y);
    }

    const step = chartWidth / months.length;
    const barWidth = Math.min(25, step * 0.55);

    months.forEach((item, index) => {

        const barHeight = (item.count / maxValue) * chartHeight;

        const x = padding.left + index * step + (step - barWidth) / 2;

        const y = padding.top + chartHeight - barHeight;

        context.fillStyle = getComputedStyle(document.body)
            .getPropertyValue("--primary-color")
            .trim() || "#ff4d6d";

        context.fillRect(
            x,
            y,
            barWidth,
            Math.max(item.count > 0 ? 3 : 0, barHeight)
        );

        context.fillStyle = getComputedStyle(document.body)
            .getPropertyValue("--secondary-text")
            .trim() || "#777";

        context.font = "10px Arial";
        context.textAlign = "center";
        context.textBaseline = "top";

        context.fillText(
            item.label,
            x + barWidth / 2,
            padding.top + chartHeight + 12
        );
    });

    const hasRegistrationDates = months.some(item => item.count > 0);

    message.textContent = hasRegistrationDates
        ? "Registration counts are based on the available registration dates in user documents."
        : "No registration dates were found for these months. Check the registration date field used by your app.";
}


// Main analytics loader.
async function loadAnalytics() {

    refreshButton.disabled = true;
    refreshButton.textContent = "Loading...";

    try {

        const usersSnapshot = await getDocs(
            collection(db, "users")
        );

        const users = usersSnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        const now = Date.now();

        let onlineCount = 0;
        let activeCount = 0;
        let inactiveCount = 0;

        users.forEach(user => {

            const online = isUserOnline(user);

            const activityTime = getUserActivityTime(user);

            const activeWithin24Hours =
                activityTime !== null &&
                now - activityTime <= TWENTY_FOUR_HOURS &&
                now >= activityTime;

            if (online) {
                onlineCount++;
            }

            if (activeWithin24Hours) {
                activeCount++;
            } else {
                inactiveCount++;
            }
        });

        totalUsersElement.textContent =
            users.length.toLocaleString();

        onlineUsersElement.textContent =
            onlineCount.toLocaleString();

        activeUsersElement.textContent =
            activeCount.toLocaleString();

        inactiveUsersElement.textContent =
            inactiveCount.toLocaleString();

        const monthlyData = buildMonthlyRegistrations(users);

        drawRegistrationChart(monthlyData);

        const hasOnlineField = users.some(user =>
            Object.prototype.hasOwnProperty.call(user, "isOnline") ||
            Object.prototype.hasOwnProperty.call(user, "online") ||
            Object.prototype.hasOwnProperty.call(user, "status")
        );

        const hasActivityField = users.some(user =>
            [
                "lastActive",
                "lastActivity",
                "lastSeen",
                "lastLogin",
                "updatedAt"
            ].some(field =>
                Object.prototype.hasOwnProperty.call(user, field)
            )
        );

        if (!hasOnlineField || !hasActivityField) {

            trackingNotice.hidden = false;

            trackingNotice.textContent =
                "Activity tracking notice: " +
                (!hasOnlineField
                    ? "No recognized online-status field was found. "
                    : "") +
                (!hasActivityField
                    ? "No recognized last-activity field was found. "
                    : "") +
                "The online and active-user figures may be incomplete until we connect this page to your app's actual activity tracking fields.";
        } else {

            trackingNotice.hidden = true;
        }

        lastUpdatedElement.textContent =
            "Last updated: " + new Date().toLocaleString();

        analyticsMessage.hidden = true;
        analyticsContent.hidden = false;

    } catch (error) {

        console.error("AlQlic analytics error:", error);

        analyticsMessage.hidden = false;
        analyticsMessage.classList.add("error");

        analyticsMessage.textContent =
            "Unable to load analytics. Check your internet connection and Firestore security rules. " +
            (error.code || error.message || "");

    } finally {

        refreshButton.disabled = false;
        refreshButton.textContent = "Refresh";
    }
}


// Check admin authorization before loading analytics.
onAuthStateChanged(auth, async user => {

    if (!user) {

        analyticsMessage.textContent =
            "Access denied. Please sign in with an administrator account.";

        analyticsMessage.classList.add("error");

        return;
    }

    try {

        const adminReference = doc(db, "admins", user.uid);

        const adminSnapshot = await getDoc(adminReference);

        if (!adminSnapshot.exists()) {

            analyticsMessage.textContent =
                "Access denied. Your account is not registered as an administrator.";

            analyticsMessage.classList.add("error");

            return;
        }

        const adminData = adminSnapshot.data();

        if (
            adminData.active !== true ||
            !["superAdmin", "generalManager", "manager", "admin"].includes(
                adminData.role
            )
        ) {

            analyticsMessage.textContent =
                "Access denied. Your administrator account is inactive or does not have permission.";

            analyticsMessage.classList.add("error");

            return;
        }

        await loadAnalytics();

    } catch (error) {

        console.error("Admin authorization error:", error);

        analyticsMessage.textContent =
            "Unable to verify administrator access. Check your Firestore security rules.";

        analyticsMessage.classList.add("error");
    }
});


refreshButton.addEventListener("click", loadAnalytics);


// Redraw chart when the browser window changes size.
window.addEventListener("resize", () => {

    if (!analyticsContent.hidden) {
        loadAnalytics();
    }
});
```
