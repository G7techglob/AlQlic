import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
  increment,
  deleteDoc,
  setDoc,
  query,
  where,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


// ==================== UTILITY FUNCTIONS ====================

/**
 * Sanitize text to prevent XSS attacks
 * @param {string} text - Raw text to sanitize
 * @returns {string} - Escaped text safe for innerHTML
 */
function sanitizeText(text = "") {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

/**
 * Show notification with optional error styling
 * @param {string} message - Message to display
 * @param {boolean} isError - Whether to show as error
 */
function showNotification(message, isError = false) {
  const notif = document.createElement("div");
  notif.textContent = message;
  notif.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 10000;
    font-weight: 500;
    animation: slideIn 0.3s ease;
    background-color: ${isError ? "#ff6b6b" : "#51cf66"};
    color: white;
  `;
  document.body.appendChild(notif);
  setTimeout(() => notif.remove(), 3000);
}

function safeImageUrl(url, fallback = "images/default-avatar.png") {
  if (!url || typeof url !== "string") return fallback;

  const trimmed = url.trim();
  if (!trimmed) return fallback;

  try {
    const parsed = new URL(trimmed, window.location.origin);
    const allowedProtocols = ["http:", "https:"];
    return allowedProtocols.includes(parsed.protocol) ? parsed.href : fallback;
  } catch {
    return fallback;
  }
}


  // ==================== INITIALIZE PROFILE ====================

let displayedProfileUid = null;
let viewingOwnProfile = true;

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const requestedUid = params.get("uid");

    displayedProfileUid = requestedUid || user.uid;
    viewingOwnProfile = displayedProfileUid === user.uid;

    // Hide editing and post creation when viewing another profile
const editProfileBtn = document.querySelector(".edit-profile-btn");
const createPostContainer = document.getElementById("create-post-container");

if (editProfileBtn) {
  editProfileBtn.style.display = viewingOwnProfile ? "" : "none";
}

if (createPostContainer && !viewingOwnProfile) {
  createPostContainer.style.display = "none";
}

    const userRef = doc(db, "users", displayedProfileUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      showNotification("User profile not found", true);
      return;
    }

    const data = userSnap.data();

  const followersSnap = await getDocs(collection(db, "users", displayedProfileUid, "followers"));
const followingSnap = await getDocs(collection(db, "users", displayedProfileUid, "following"));
    
    const followersCount = document.getElementById("followersCount");
    const followingCount = document.getElementById("followingCount");

    if (followersCount) followersCount.textContent = String(followersSnap.size);
    if (followingCount) followingCount.textContent = String(followingSnap.size);

    const followersLink = document.getElementById("followersLink");
    const followingLink = document.getElementById("followingLink");

  if (followersLink) followersLink.href = `followers.html?uid=${displayedProfileUid}`;
if (followingLink) followingLink.href = `following.html?uid=${displayedProfileUid}`;
    
    // Use textContent instead of innerHTML to prevent XSS
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileBio = document.getElementById("profileBio");
    const profilePhoto = document.getElementById("profilePhoto");
    const editName = document.getElementById("editName");
    const editBio = document.getElementById("editBio");
    const photoURLInput = document.getElementById("photoURLInput");

    if (profileName) profileName.textContent = data.name || "No Name";
    if (profileEmail) profileEmail.textContent = data.email || user.email || "No Email";
    if (profileBio) profileBio.textContent = data.bio || "No bio yet";
    const profilePhone = document.getElementById("profilePhone");
const profileCountry = document.getElementById("profileCountry");
const profileCity = document.getElementById("profileCity");
if (profilePhone) {
    profilePhone.textContent = viewingOwnProfile && data.phone
        ? "Phone: " + data.phone : "";
}

if (profileCountry) {
    profileCountry.textContent = viewingOwnProfile && data.country
        ? "Country: " + data.country : "";
}

if (profileCity) {
    profileCity.textContent = viewingOwnProfile && data.city
        ? "City: " + data.city : "";
}    if (profilePhoto) profilePhoto.src = safeImageUrl(data.photoURL);
    if (editName) editName.value = data.name || "";
    if (editBio) editBio.value = data.bio || "";
    if (photoURLInput) photoURLInput.value = data.photoURL || "";

console.log("Loading post count...");
await loadPostCount({ uid: displayedProfileUid });
console.log("Loading my posts...");
await loadMyPosts({ uid: displayedProfileUid });


console.log("Finished loading posts.");
    
    const viewMedia = document.getElementById("viewMedia");
    if (viewMedia) {
      viewMedia.onclick = () => {
        location.href = `media.html?uid=${displayedProfileUid}`;
      };
    }

const photosTab = document.getElementById("photosTab");
const reelsTab = document.getElementById("reelsTab");
const postsTab = document.getElementById("postsTab");

const profileTabs = [
  { button: postsTab, type: "all" },
  { button: photosTab, type: "photos" },
  { button: reelsTab, type: "reels" }
];

function showProfileTab(type) {
  const postsEl = document.getElementById("myPosts");
  const mediaContainer = document.getElementById("mediaContainer");

  if (!postsEl) return;

  if (mediaContainer) {
    mediaContainer.innerHTML = "";
  }

  postsEl.style.display = "block";

  profileTabs.forEach(({ button, type: tabType }) => {
    if (!button) return;

    const active = tabType === type;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  const posts = postsEl.querySelectorAll(".post-container");
  let visibleCount = 0;

  posts.forEach(post => {
    const hasPhoto = !!post.querySelector(".post-image");
    const hasVideo = !!post.querySelector(
      ".post-video, video"
    );

    const visible =
      type === "all" ||
      (type === "photos" && hasPhoto) ||
      (type === "reels" && hasVideo);

    post.style.display = visible ? "" : "none";

    if (visible) visibleCount++;
  });

  let emptyMessage = postsEl.querySelector(".tab-empty-message");

  if (!emptyMessage) {
    emptyMessage = document.createElement("p");
    emptyMessage.className = "tab-empty-message";
    postsEl.appendChild(emptyMessage);
  }

  const oldEmptyMessage = postsEl.querySelector(".no-posts");
  if (oldEmptyMessage) {
    oldEmptyMessage.style.display = "none";
  }

  if (visibleCount === 0) {
    emptyMessage.textContent =
      type === "photos"
        ? "You haven't posted any photos yet."
        : type === "reels"
        ? "You haven't posted any reels yet."
        : "You haven't posted anything yet.";

    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }
}

profileTabs.forEach(({ button, type }) => {
  if (button) {
    button.onclick = () => showProfileTab(type);
  }
});

showProfileTab("all");
    
  } catch (error) {
    console.error("Error loading profile:", error);
    showNotification("Error loading profile: " + error.message, true);
  }
});

// ==================== PROFILE SAVE HANDLER ====================

const saveBtn = document.getElementById("saveProfileBtn");
if (saveBtn) {
  saveBtn.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;

    const name = document.getElementById("editName")?.value.trim() || "";
    const bio = document.getElementById("editBio")?.value.trim() || "";
    const photoURL = document.getElementById("photoURLInput")?.value.trim() || "";

    try {
      await updateDoc(doc(db, "users", user.uid), {
        name,
        bio,
        photoURL
      });

      showNotification("Profile updated successfully!");
      setTimeout(() => location.reload(), 1500);
    } catch (error) {
      console.error("Error updating profile:", error);
      showNotification("Error updating profile: " + error.message, true);
    }
  });
}

// ==================== LOAD POST COUNT ====================
async function loadPostCount(user) {
  const postCount = document.getElementById("postCount");

  if (!postCount) {
    console.log("postCount element NOT FOUND");
    return;
  }

  try {
    const postsQuery = query(
      collection(db, "posts"),
      where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(postsQuery);

    postCount.textContent = String(snapshot.size);

    console.log("My post count:", snapshot.size);

  } catch (error) {
    console.error("Error loading post count:", error);
    postCount.textContent = "0";
  }
}

/* ==================== LOAD POSTS ==================== */
async function loadMyPosts(user) {
  console.log("STEP 1: loadMyPosts started");

  const myPosts = document.getElementById("myPosts");

  if (!myPosts) return;

  myPosts.innerHTML = "";

  try {
    const postsQuery = query(
      collection(db, "posts"),
      where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(postsQuery);

    if (snapshot.empty) {
      myPosts.innerHTML = `
        <p class="no-posts">You haven't posted anything yet.</p>
      `;
      return;
    }

  const sortedPosts = snapshot.docs.sort((a, b) => {
  const getTime = (postDoc) => {
    const timestamp = postDoc.data().createdAt;

    if (!timestamp) return 0;

    if (typeof timestamp.toMillis === "function") {
      return timestamp.toMillis();
    }

    if (typeof timestamp.seconds === "number") {
      return timestamp.seconds * 1000;
    }

    return 0;
  };

  return getTime(b) - getTime(a);
});

    // Display the newest post first.
    for (const postDoc of sortedPosts) {
      await renderPost(postDoc);
    }

    console.log("Posts displayed newest first.");

  } catch (error) {
    console.error("Error loading posts:", error);
    showNotification("Unable to load posts. Please refresh.", true);
  }
}


/**
 * Render a single post
 */
async function renderPost(postDoc) {

  const myPosts = document.getElementById("myPosts");

  if (!myPosts) return;

  const post = postDoc.data();

 // Only display posts belonging to the profile being viewed
if (post.userId !== displayedProfileUid) return;
  const div = document.createElement("div");

  div.className = "post-container";
  div.setAttribute("data-post-id", postDoc.id);

  const sanitizedUsername =
    sanitizeText(post.username || "User");

  const sanitizedContent =
    sanitizeText(post.content || "");

  const photoURL =
    safeImageUrl(post.photoURL);

  div.innerHTML = `

    <!-- =========================
         POST HEADER
    ========================== -->

    <div class="post-header">

      <img
        src="${photoURL}"
        class="post-avatar"
        width="40"
        height="40"
        alt="User avatar"
        onerror="this.src='images/default-avatar.png'"
      >

      <div class="post-user-info">

        <strong class="post-user">
          ${sanitizedUsername}
        </strong>

        <small class="post-time">
          ${
            post.createdAt?.seconds
              ? new Date(
                  post.createdAt.seconds * 1000
                ).toLocaleString()
              : ""
          }
        </small>

      </div>

      <!-- THREE DOT POST OPTIONS -->

      <button
        class="post-options-btn"
        data-id="${postDoc.id}"
        title="Post options"
        aria-label="Post options"
      >
        ⋮
      </button>

    </div>


    <!-- =========================
         POST CONTENT
    ========================== -->

    <p class="post-content">
      ${sanitizedContent}
    </p>


    <!-- =========================
         POST IMAGE
    ========================== -->

    ${
      post.imageURL
        ? `
          <img
            src="${safeImageUrl(post.imageURL)}"
            class="post-image"
            alt="Post image"
          >
        `
        : ""
    }


    <!-- =========================
         POST ACTIONS
    ========================== -->

    <div class="post-actions">

      <button
  type="button"
  class="like-btn"
  data-id="${postDoc.id}"
>
        ❤️
        <span class="like-count">
          ${post.likes || 0}
        </span>
      </button>

      <button
        class="comment-btn"
        data-id="${postDoc.id}"
      >
        💬
        <span class="comment-count">
          ${post.comments || 0}
        </span>
      </button>

      <button
        class="share-btn"
        data-id="${postDoc.id}"
        title="Share"
      >
        🔄
      </button>

    </div>

  `;

  myPosts.appendChild(div);
}
// ==================== EVENT DELEGATOR ====================

document.addEventListener("click", async (e) => {

  const target = e.target.closest("button");

  if (!target) return;

  const postId = target.dataset.id;

  if (!postId) return;

// ====================
  // OPEN POST OPTIONS
  // ====================

  if (target.classList.contains("post-options-btn")) {

    window.location.href =
  `post-options.html?id=${encodeURIComponent(postId)}`;
    return;
  }
  // ====================
  // OPEN COMMENTS PAGE
  // ====================

  if (target.classList.contains("comment-btn")) {

    window.location.href =
      `comments.html?postId=${postId}`;

    return;
  }

  // ====================
  // SHARE POST
  // ====================

  if (target.classList.contains("share-btn")) {

    handleSharePost(postId);

    return;
  }


  // ====================
  // LIKE POST
  // ====================

  if (target.classList.contains("like-btn")) {

    await handleLikePost(postId);

    return;
  }

});

// ==================== POST ACTIONS ====================


/**
 * Handle Share Post
 */
function handleSharePost(postId) {

  if (!postId) {
    console.error("No post ID found for sharing");
    return;
  }

  // Open the alqlic Share Post page
  window.location.href =
    `share-post.html?id=${encodeURIComponent(postId)}`;

}

/**
 * Handle like post action
 */
async function handleLikePost(postId) {

  const user = auth.currentUser;

  if (!user) {
    showNotification("Please login", true);
    return;
  }

  const likeRef = doc(
    db,
    "posts",
    postId,
    "likes",
    user.uid
  );

  const postRef = doc(
    db,
    "posts",
    postId
  );

  const postElement = document.querySelector(
    `.post-container[data-post-id="${postId}"]`
  );

  const likeButton =
    postElement?.querySelector(".like-btn");

  if (likeButton?.disabled) {
    return;
  }

  if (likeButton) {
    likeButton.disabled = true;
  }

  try {

    const result = await runTransaction(
      db,
      async (transaction) => {

        const likeSnap =
          await transaction.get(likeRef);

        const postSnap =
          await transaction.get(postRef);

        if (!postSnap.exists()) {
          throw new Error("Post does not exist.");
        }

        const postData = postSnap.data();

        const currentLikes = Math.max(
          0,
          Number(postData.likes || 0)
        );

        let newLikes;
        let liked;

        if (likeSnap.exists()) {

          transaction.delete(likeRef);

          newLikes = Math.max(
            0,
            currentLikes - 1
          );

          liked = false;

        } else {

          transaction.set(likeRef, {
            userId: user.uid,
            createdAt: Date.now()
          });

          newLikes = currentLikes + 1;

          liked = true;

        }

        transaction.update(postRef, {
          likes: newLikes
        });

        return {
          liked,
          newLikes,
          postOwner: postData.userId
        };

      }
    );

    const countElement =
      likeButton?.querySelector(".like-count");

    if (countElement) {
      countElement.textContent =
        String(result.newLikes);
    }

    if (
      result.liked &&
      result.postOwner !== user.uid
    ) {

      await addDoc(
        collection(db, "notifications"),
        {
          userId: result.postOwner,
          senderId: user.uid,
          type: "like",
          postId: postId,
          createdAt: serverTimestamp(),
          read: false
        }
      );

    }

  } catch (error) {

    console.error(
      "Error toggling like:",
      error
    );

    showNotification(
      "Error toggling like: " + error.message,
      true
    );

  } finally {

    if (likeButton) {
      likeButton.disabled = false;
    }

  }

}


document.addEventListener("DOMContentLoaded", () => {
  const settingsBtn = document.getElementById("settingsBtn");

  if (settingsBtn) {
    settingsBtn.addEventListener("click", () => {
      window.location.href = "settings.html";
    });
  }
});

const menuBtn = document.getElementById("menuBtn");
const profileMenu = document.getElementById("profileMenu");

// OPEN / CLOSE MENU
if (menuBtn && profileMenu) {
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle("show");
  });
}

// CLOSE WHEN CLICKING OUTSIDE
document.addEventListener("click", (e) => {
  if (
    profileMenu &&
    menuBtn &&
    !profileMenu.contains(e.target) &&
    !menuBtn.contains(e.target)
  ) {
    profileMenu.classList.remove("show");
  }
});

// ===============================
// LOAD CREATE POST SECTION
// ===============================

const createPostContainer =
    document.getElementById("create-post-container");

if (createPostContainer) {

    fetch("create-post.html")
        .then(response => {

            if (!response.ok) {
                throw new Error("Failed to load create-post.html");
            }

            return response.text();
        })

        .then(html => {

            // Display create-post.html
            createPostContainer.innerHTML = html;

            // Load Create Post CSS
            if (!document.querySelector('link[href="create-post.css"]')) {

                const style = document.createElement("link");

                style.rel = "stylesheet";
                style.href = "create-post.css";

                document.head.appendChild(style);
            }

            // Load Create Post JavaScript
            import("./create-post.js");

        })

        .catch(error => {

            console.error(
                "Create Post loading error:",
                error
            );

        });

      }
