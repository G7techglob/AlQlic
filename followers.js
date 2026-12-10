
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

const container = document.getElementById("followersList");
const totalEl = document.getElementById("followersTotal");

const backBtn = document.getElementById("backBtn");
const searchToggleBtn = document.getElementById("searchToggleBtn");
const searchContainer = document.getElementById("searchContainer");
const searchInput = document.getElementById("followersSearch");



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

        // Fallback if the page was opened directly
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
            filterFollowers("");

        }

    });

}


/* =========================
   SEARCH FUNCTION
========================= */

function filterFollowers(searchText) {

    const searchValue = searchText.toLowerCase().trim();

    const followerCards =
        container.querySelectorAll(".follower-card");

    let visibleCount = 0;

    followerCards.forEach(card => {

        const followerName =
            card.dataset.search || "";

        const matches =
            followerName.includes(searchValue);

        card.style.display = matches ? "flex" : "none";

        if (matches) {
            visibleCount++;
        }

    });

    let emptySearchMessage =
        document.getElementById("emptySearchMessage");

    if (visibleCount === 0 && followerCards.length > 0) {

        if (!emptySearchMessage) {

            emptySearchMessage = document.createElement("p");

            emptySearchMessage.id = "emptySearchMessage";
            emptySearchMessage.className = "empty-followers";
            emptySearchMessage.textContent =
                "No matching followers found.";

            container.appendChild(emptySearchMessage);
        }

    } else if (emptySearchMessage) {

        emptySearchMessage.remove();

    }

}


if (searchInput) {

    searchInput.addEventListener("input", () => {
        filterFollowers(searchInput.value);
    });

}


/* =========================
   LOAD FOLLOWERS
========================= */

async function loadFollowers() {

    if (!uid) {

        container.innerHTML =
            '<p class="empty-followers">No profile selected.</p>';

        return;
    }

    container.innerHTML = "";
    totalEl.textContent = "0";

    try {

        const followersSnapshot = await getDocs(
            collection(db, "users", uid, "followers")
        );

        totalEl.textContent = followersSnapshot.size;

        if (followersSnapshot.empty) {

            container.innerHTML =
                '<p class="empty-followers">No followers yet.</p>';

            return;
        }

        for (const followerDoc of followersSnapshot.docs) {

            try {

                const followerId =
                    followerDoc.data().userId || followerDoc.id;

                const userSnap = await getDoc(
                    doc(db, "users", followerId)
                );

                if (!userSnap.exists()) {

                    console.log("User not found:", followerId);
                    continue;

                }

                const user = userSnap.data();

                /* CREATE FOLLOWER CARD */

                const card = document.createElement("div");
                card.className = "follower-card";

                const photo = document.createElement("img");

                photo.src =
                    user.photoURL || "images/default-avatar.png";

                photo.alt = "Profile photo";

                photo.onerror = () => {
                    photo.src = "images/default-avatar.png";
                };

                /* FOLLOWER INFORMATION */

                const info = document.createElement("div");
                info.className = "follower-info";

                const name = document.createElement("h3");
                name.textContent = user.name || "User";

                const username = document.createElement("p");
                username.textContent = user.username
                    ? `@${user.username.replace(/^@/, "")}`
                    : "";

                info.appendChild(name);
                info.appendChild(username);

                /* PROFILE LINK */

                const profileLink = document.createElement("a");

                profileLink.href =
                    `user.html?uid=${encodeURIComponent(followerId)}`;

                profileLink.textContent = "View profile";

                info.appendChild(profileLink);

                /* SEARCH DATA */

                card.dataset.search = [
                    user.name || "",
                    user.username || ""
                ].join(" ").toLowerCase();

                card.appendChild(photo);
                card.appendChild(info);

                container.appendChild(card);

            } catch (err) {

                console.error("Error loading follower:", err);

            }

        }

        if (container.children.length === 0) {

            container.innerHTML =
                '<p class="empty-followers">No follower profiles could be loaded.</p>';

        }

    } catch (err) {

        console.error("Followers error:", err);

        container.innerHTML =
            '<p class="empty-followers">Unable to load followers. Please try again.</p>';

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

    await loadFollowers();

});
