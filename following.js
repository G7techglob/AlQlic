
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


/* =========================
   FIREBASE CONFIGURATION
========================= */

const firebaseConfig = {
    apiKey: "AIzaSyCVdy9nJLp3YDV9PNB9kfR3HiQCdFdvGmg",
    authDomain: "matchconnect-44a3e.firebaseapp.com",
    projectId: "matchconnect-44a3e",
    storageBucket: "matchconnect-44a3e.firebasestorage.app",
    messagingSenderId: "283382943870",
    appId: "1:283382943870:web:ee1d08c65bcbac400cc82f"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);


/* =========================
   PAGE ELEMENTS
========================= */

const params = new URLSearchParams(window.location.search);
const uid = params.get("uid");

const container = document.getElementById("followingList");
const totalEl = document.getElementById("followingTotal");

const backBtn = document.getElementById("backBtn");
const searchToggleBtn = document.getElementById("searchToggleBtn");
const searchContainer = document.getElementById("searchContainer");
const searchInput = document.getElementById("followingSearch");


/* =========================
   BACK BUTTON
========================= */

if (backBtn) {
    backBtn.addEventListener("click", () => {

        const previousPage = document.referrer;

        if (previousPage) {
            const previousURL = new URL(previousPage);

            if (
                previousURL.origin === window.location.origin &&
                !previousURL.pathname.endsWith("/login.html")
            ) {
                window.location.href = previousPage;
                return;
            }
        }

        // Fallback if there is no valid previous page
        window.location.href =
            `profile.html?uid=${encodeURIComponent(uid)}`;

    });
}


/* =========================
   SEARCH BUTTON
========================= */

if (searchToggleBtn && searchContainer) {

    searchToggleBtn.addEventListener("click", () => {

        searchContainer.classList.toggle("show");

        if (searchContainer.classList.contains("show")) {

            searchInput.focus();

        } else {

            searchInput.value = "";
            filterFollowing("");

        }

    });

}


/* =========================
   SEARCH FUNCTION
========================= */

function filterFollowing(searchText) {

    const searchValue = searchText.toLowerCase().trim();

    const cards = container.querySelectorAll(".following-card");

    let visibleCount = 0;

    cards.forEach(card => {

        const searchData = card.dataset.search || "";

        const matches = searchData.includes(searchValue);

        card.style.display = matches ? "flex" : "none";

        if (matches) {
            visibleCount++;
        }

    });

    let emptyMessage =
        document.getElementById("emptyFollowingSearch");

    if (visibleCount === 0 && cards.length > 0) {

        if (!emptyMessage) {

            emptyMessage = document.createElement("p");
            emptyMessage.id = "emptyFollowingSearch";
            emptyMessage.className = "empty-following";
            emptyMessage.textContent =
                "No matching users found.";

            container.appendChild(emptyMessage);

        }

    } else if (emptyMessage) {

        emptyMessage.remove();

    }

}


if (searchInput) {

    searchInput.addEventListener("input", () => {
        filterFollowing(searchInput.value);
    });

}


/* =========================
   LOAD FOLLOWING
========================= */

async function loadFollowing() {

    if (!uid) {

        container.innerHTML =
            '<p class="empty-following">No profile selected.</p>';

        return;
    }

    container.innerHTML = "";
    totalEl.textContent = "0";

    try {

        const followingSnapshot = await getDocs(
            collection(db, "users", uid, "following")
        );

        totalEl.textContent = followingSnapshot.size;

        if (followingSnapshot.empty) {

            container.innerHTML =
                '<p class="empty-following">Not following anyone yet.</p>';

            return;
        }

        for (const followingDoc of followingSnapshot.docs) {

            try {

                const followingId =
                    followingDoc.data().userId || followingDoc.id;

                const userSnap = await getDoc(
                    doc(db, "users", followingId)
                );

                if (!userSnap.exists()) {

                    console.log("User not found:", followingId);
                    continue;

                }

                const userData = userSnap.data();

                /* CREATE FOLLOWING CARD */

                const card = document.createElement("div");
                card.className = "following-card";

                /* PROFILE IMAGE */

                const photo = document.createElement("img");

                photo.src =
                    userData.photoURL || "images/default-avatar.png";

                photo.alt = "Profile photo";

                photo.onerror = () => {
                    photo.src = "images/default-avatar.png";
                };

                /* USER INFORMATION */

                const info = document.createElement("div");
                info.className = "following-info";

                const name = document.createElement("h3");
                name.textContent = userData.name || "User";

                const username = document.createElement("p");

                username.textContent = userData.username
                    ? `@${userData.username.replace(/^@/, "")}`
                    : "";

                info.appendChild(name);
                info.appendChild(username);

                /* PROFILE LINK */

                const profileLink = document.createElement("a");

                profileLink.href =
                    `user.html?uid=${encodeURIComponent(followingId)}`;

                profileLink.textContent = "View profile";

                info.appendChild(profileLink);

                /* SEARCH DATA */

                card.dataset.search = [
                    userData.name || "",
                    userData.username || ""
                ].join(" ").toLowerCase();

                card.appendChild(photo);
                card.appendChild(info);

                container.appendChild(card);

            } catch (err) {

                console.error("Error loading following user:", err);

            }

        }

        if (container.children.length === 0) {

            container.innerHTML =
                '<p class="empty-following">No following profiles could be loaded.</p>';

        }

    } catch (error) {

        console.error("Following error:", error);

        container.innerHTML =
            '<p class="empty-following">Unable to load following list. Please try again.</p>';

    }

}


/* =========================
   AUTHENTICATION
========================= */

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;

    }

    await loadFollowing();

});
