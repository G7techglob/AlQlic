
import {
    ref,
    push,
    onValue,
    onDisconnect,
    set,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";

import {
    doc,
    updateDoc,
    serverTimestamp as firestoreServerTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


// ========================================
// ALQLIC USER PRESENCE
// ========================================

export function startPresence(user, db, rtdb) {

    if (!user || !db || !rtdb) {
        console.error("Presence: Missing Firebase services.");
        return;
    }

    const uid = user.uid;

    const connectionsRef = ref(
        rtdb,
        `status/${uid}/connections`
    );

    const connectedRef = ref(rtdb, ".info/connected");

    // Unique session for this browser tab
    const connectionRef = push(connectionsRef);

    let stopped = false;
    let lastActivityWrite = 0;

    let unsubscribeConnection = null;

    // ========================================
    // UPDATE LAST ACTIVE IN FIRESTORE
    // ========================================

    async function updateLastActive() {

        if (stopped || document.visibilityState === "hidden") {
            return;
        }

        const now = Date.now();

        // Avoid excessive Firestore writes
        if (now - lastActivityWrite < 60000) {
            return;
        }

        lastActivityWrite = now;

        try {

            await updateDoc(
                doc(db, "users", uid),
                {
                    lastActive: firestoreServerTimestamp()
                }
            );

        } catch (error) {

            console.error(
                "Presence: Could not update lastActive:",
                error
            );

        }
    }


    // ========================================
    // REALTIME DATABASE CONNECTION
    // ========================================

    unsubscribeConnection = onValue(
        connectedRef,
        async (snapshot) => {

            if (stopped || snapshot.val() !== true) {
                return;
            }

            try {

                // Automatically remove this session
                // when its database connection disconnects.

                await onDisconnect(connectionRef).remove();

                if (stopped) return;

                // Register this browser tab as online.

                await set(connectionRef, {
                    state: "online",
                    last_changed: serverTimestamp()
                });

                console.log(
                    "AlQlic presence: User online."
                );

            } catch (error) {

                console.error(
                    "Presence connection error:",
                    error
                );

            }

        }
    );


    // ========================================
    // USER ACTIVITY EVENTS
    // ========================================

    const activityEvents = [
        "click",
        "keydown",
        "pointerdown",
        "touchstart",
        "scroll"
    ];

    activityEvents.forEach((eventName) => {

        document.addEventListener(
            eventName,
            updateLastActive,
            { passive: true }
        );

    });


    // Update activity when user returns to the page.

    function handleVisibilityChange() {

        if (document.visibilityState === "visible") {
            updateLastActive();
        }

    }

    document.addEventListener(
        "visibilitychange",
        handleVisibilityChange
    );


    // Record activity when the session starts.

    updateLastActive();


    // ========================================
    // CLEANUP
    // ========================================

    return function stopPresence() {

        stopped = true;

        if (unsubscribeConnection) {
            unsubscribeConnection();
        }

        activityEvents.forEach((eventName) => {

            document.removeEventListener(
                eventName,
                updateLastActive
            );

        });

        document.removeEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        // The registered onDisconnect action
        // handles removal when the connection closes.

    };

}
