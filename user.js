import { auth, db, rtdb } from "./firebase.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";

import { 
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  increment,
  setDoc,
  deleteDoc,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);
const uid = params.get("uid");

// ========================================
// PROFILE OWNER ONLINE / LAST SEEN STATUS
// ========================================

const onlineIndicator = document.getElementById(
  "userOnlineIndicator"
);

const userLastSeen = document.getElementById(
  "userLastSeen"
);

let statusCheckNumber = 0;

function formatLastSeen(timestamp) {

  if (!timestamp) return "Unavailable";

  let lastActiveDate;

  if (typeof timestamp.toDate === "function") {
    lastActiveDate = timestamp.toDate();

  } else if (timestamp instanceof Date) {
    lastActiveDate = timestamp;

  } else if (typeof timestamp === "number") {
    lastActiveDate = new Date(
      timestamp < 1000000000000
        ? timestamp * 1000
        : timestamp
    );

  } else {
    return "Unavailable";
  }

  if (isNaN(lastActiveDate.getTime())) {
    return "Unavailable";
  }

  const difference = Math.max(
    0,
    Date.now() - lastActiveDate.getTime()
  );

  const seconds = Math.floor(difference / 1000);

  if (seconds < 60) {
    return seconds === 0
      ? "Just now"
      : `${seconds} sec ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  const weeks = Math.floor(days / 7);

  if (weeks < 5) {
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} month${months === 1 ? "" : "s"} ago`;
  }

  const years = Math.floor(days / 365);

  return `${years} year${years === 1 ? "" : "s"} ago`;
}

if (uid && onlineIndicator) {

  
let lastSeenTimestamp = null;
let lastSeenTimer = null;

function updateLastSeenDisplay() {
  if (!userLastSeen || !lastSeenTimestamp) return;

  userLastSeen.textContent =
    formatLastSeen(lastSeenTimestamp);
}

function startLastSeenTimer(timestamp) {

  if (lastSeenTimer) {
    clearInterval(lastSeenTimer);
    lastSeenTimer = null;
  }

  if (!timestamp) {
    lastSeenTimestamp = null;

    if (userLastSeen) {
      userLastSeen.textContent =
        "Last seen unavailable";
    }

    return;
  }

  lastSeenTimestamp = timestamp;

  updateLastSeenDisplay();

lastSeenTimer = setInterval(() => {
    updateLastSeenDisplay();
  }, 1000);
}

  const profileConnectionsRef = ref(
    rtdb,
    `status/${uid}/connections`
  );


onValue(
  profileConnectionsRef,
  async (snapshot) => {

    const checkNumber = ++statusCheckNumber;

    const connections = snapshot.val();

    const isOnline =
      connections &&
      Object.values(connections).some(
        connection => connection?.state === "online"
      );

    // USER IS ONLINE
    if (isOnline) {

      onlineIndicator.style.display = "block";

      if (lastSeenTimer) {
        clearInterval(lastSeenTimer);
        lastSeenTimer = null;
      }

      lastSeenTimestamp = null;

      if (userLastSeen) {
        userLastSeen.style.display = "none";
      }

      return;
    }

    // USER IS OFFLINE
    onlineIndicator.style.display = "none";

    if (userLastSeen) {
      userLastSeen.style.display = "block";
      userLastSeen.textContent = "Checking last seen...";
    }

    try {

      const profileDoc = await getDoc(
        doc(db, "users", uid)
      );

      if (checkNumber !== statusCheckNumber) return;

      if (!profileDoc.exists()) {

        if (userLastSeen) {
          userLastSeen.textContent = "Last seen unavailable";
        }

        return;
      }

      const profileData = profileDoc.data();

      if (userLastSeen) {
        startLastSeenTimer(profileData.lastActive);
      }

    } catch (error) {

      console.error("Could not load last seen:", error);

      if (checkNumber === statusCheckNumber && userLastSeen) {
        userLastSeen.textContent = "Last seen unavailable";
      }

    }

  },

  (error) => {

    console.error(
      "Could not check profile online status:",
      error
    );

    onlineIndicator.style.display = "none";

    if (userLastSeen) {
      userLastSeen.style.display = "block";
      userLastSeen.textContent = "Status unavailable";
    }

  }
);
}
// ===============================
// SHOW ERROR
// ===============================

function showError(message) {
  const userName = document.getElementById("userName");
  const userBio = document.getElementById("userBio");
  const userPhoto = document.getElementById("userPhoto");

  if (userName) {
    userName.textContent = message;
  }

  if (userBio) {
    userBio.textContent =
      "User not found or no longer available";
  }

  if (userPhoto) {
    userPhoto.src = "images/default-avatar.png";
  }
}

// ===============================
// LOAD USER PROFILE
// ===============================

if (!uid) {

  showError("No user specified");

} else {

  try {

    // Wait for Firebase authentication
    const currentUser = await new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        unsubscribe();
        resolve(user);
      });
    });

    const userDoc = await getDoc(
      doc(db, "users", uid)
    );

    if (!userDoc.exists()) {

      showError("User not found");

    } else {

      const data = userDoc.data();

// ===============================
// PRIVATE POSTS CHECK
// ===============================

const isProfileOwner =
  currentUser && currentUser.uid === uid;

const isPrivate =
  !isProfileOwner &&
  data.privacy?.profileVisibility === false;

if (isPrivate) {

  const postsContainer =
    document.getElementById("userPosts");

  if (postsContainer) {
   postsContainer.innerHTML = `
  <div class="private-profile-message">
    <h2><i class="fas fa-lock"></i> This user's Account Is Private</h2>
  </div>
`;
  }

  const postCount =
    document.getElementById("postCount");

  if (postCount) {
    postCount.textContent = "Private";
  }

  [
    "userPostsTab",
    "userPhotosTab",
    "userReelsTab"
  ].forEach(id => {
    const tab = document.getElementById(id);
    if (tab) tab.style.display = "none";
  });
}

      // ===============================
      // BASIC PROFILE INFORMATION
      // ===============================

      const userPhoto =
        document.getElementById("userPhoto");

      const userName =
        document.getElementById("userName");

      const userBio =
        document.getElementById("userBio");

      if (userPhoto) {
        userPhoto.src =
          data.photoURL ||
          "images/default-avatar.png";
      }

      if (userName) {
        userName.textContent =
          data.name || "No Name";
      }


// ===============================
// PUBLIC PROFILE DETAILS
// ===============================

// BIO
if (userBio) {
  userBio.textContent =
    "bio: " + (data.bio || "No bio yet");
}

// EMAIL
const userEmail =
  document.getElementById("userEmail");

if (userEmail) {
  userEmail.textContent =
    "Email: " + (data.email || "");
}

// PHONE
const userPhone =
  document.getElementById("userPhone");

if (userPhone) {
  userPhone.textContent =
    "Phone: " + (data.phone || "");
}

// COUNTRY
const userCountry =
  document.getElementById("userCountry");

if (userCountry) {
  userCountry.textContent =
    "Country: " + (data.country || "");
}

// CITY
const userCity =
  document.getElementById("userCity");

if (userCity) {
  userCity.textContent =
    "City: " + (data.city || "");
}

      // ===============================
      // JOIN DATE
      // ===============================

      const joinDate =
        document.getElementById("joinDate");

      if (joinDate && data.createdAt) {

        const date =
          data.createdAt.toDate
            ? data.createdAt.toDate()
            : new Date(data.createdAt);

        joinDate.textContent =
          "Member since: " +
          date.toLocaleDateString();
      }

      
      // ===============================
      // FOLLOW SYSTEM
      // ===============================

      const followBtn =
        document.getElementById("followBtn");

      if (
        followBtn &&
        currentUser &&
        currentUser.uid !== uid
      ) {

        const followRef = doc(
          db,
          "users",
          uid,
          "followers",
          currentUser.uid
        );

        const existingFollow =
          await getDoc(followRef);

        if (existingFollow.exists()) {
          followBtn.textContent = "Following";
        } else {
          followBtn.textContent = "Follow";
        }

        followBtn.addEventListener(
          "click",
          async () => {

            try {

              const existing =
                await getDoc(followRef);

              if (existing.exists()) {

                // UNFOLLOW

                await deleteDoc(followRef);

                const followingRef = doc(
                  db,
                  "users",
                  currentUser.uid,
                  "following",
                  uid
                );

                await deleteDoc(followingRef);

                followBtn.textContent = "Follow";

              } else {

                // FOLLOW

                await setDoc(
                  followRef,
                  {
                    userId: currentUser.uid
                  }
                );

                const followingRef = doc(
                  db,
                  "users",
                  currentUser.uid,
                  "following",
                  uid
                );

                await setDoc(
                  followingRef,
                  {
                    userId: uid
                  }
                );

                await addDoc(
                  collection(db, "notifications"),
                  {
                    userId: uid,
                    senderId: currentUser.uid,
                    type: "follow",
                    createdAt: serverTimestamp(),
                    read: false
                  }
                );

                followBtn.textContent =
                  "Following";
              }

              // Refresh follower count
              const followersSnapshot =
                await getDocs(
                  collection(
                    db,
                    "users",
                    uid,
                    "followers"
                  )
                );

              const followersCount =
                document.getElementById(
                  "followersCount"
                );

              if (followersCount) {
                followersCount.textContent =
                  followersSnapshot.size;
              }

            } catch (error) {

              console.error(
                "Follow error:",
                error
              );

              alert(
                "Unable to update follow status."
              );
            }

          }
        );
      }

      // ===============================
      // FOLLOWERS / FOLLOWING COUNTS
      // ===============================

      const followersSnapshot =
        await getDocs(
          collection(
            db,
            "users",
            uid,
            "followers"
          )
        );

      const followingSnapshot =
        await getDocs(
          collection(
            db,
            "users",
            uid,
            "following"
          )
        );

      const followersCount =
        document.getElementById(
          "followersCount"
        );

      const followingCount =
        document.getElementById(
          "followingCount"
        );

      if (followersCount) {
        followersCount.textContent =
          followersSnapshot.size;
      }

      if (followingCount) {
        followingCount.textContent =
          followingSnapshot.size;
      }

      // ===============================
      // FOLLOWERS / FOLLOWING LINKS
      // ===============================

      const followersLink =
        document.getElementById(
          "followersLink"
        );

      const followingLink =
        document.getElementById(
          "followingLink"
        );

      if (followersLink) {
        followersLink.href =
          `followers.html?uid=${uid}`;
      }

      if (followingLink) {
        followingLink.href =
          `following.html?uid=${uid}`;
      }

// ===============================
// LOAD USER POSTS
// ===============================

if (!isPrivate) {

  const postsQuery = query(
    collection(db, "posts"),
    where("userId", "==", uid)
  );

  const postsSnapshot =
    await getDocs(postsQuery);

      // ===============================
      // POST COUNT
      // ===============================

      const postCount =
        document.getElementById("postCount");

      if (postCount) {
        postCount.textContent =
          postsSnapshot.size;
      }

      // ===============================
// POSTS CONTAINER
// ===============================

const postsContainer =
  document.getElementById("userPosts");

if (postsContainer) {

  postsContainer.innerHTML = "";

  if (postsSnapshot.empty) {

    postsContainer.innerHTML =
      `<p class="no-posts">No posts yet.</p>`;

  } else {

    for (const postDoc of postsSnapshot.docs) {

      const post = postDoc.data();

      const div =
        document.createElement("div");

      // Use the same post container
      // structure as the main profile posts
      div.className = "post-container";

      div.setAttribute(
        "data-post-id",
        postDoc.id
      );

      const photoURL =
        post.photoURL ||
        "images/default-avatar.png";

      const username =
        post.username || "User";

      const content =
        post.content || "";

      const createdAt =
        post.createdAt?.seconds
          ? new Date(
              post.createdAt.seconds * 1000
            ).toLocaleString()
          : "";

      div.innerHTML = `

        <div class="post-header">

  <img
    src="${photoURL}"
    class="post-avatar view-profile"
    data-uid="${post.userId}"
    width="40"
    alt="User avatar"
    onerror="this.src='images/default-avatar.png'"
  >

  <div class="post-user-info">

    <strong
      class="post-user view-profile"
      data-uid="${post.userId}"
    >
      ${username}
    </strong>

    <br>

    <small>
      ${createdAt}
    </small>

  </div>

  <button
    class="post-options-btn"
    data-id="${postDoc.id}"
    title="Post options"
    aria-label="Post options"
  >
    ⋮
  </button>

</div>

        <p class="post-content">
          ${content}
        </p>

        ${
          post.imageURL
            ? `
              <img
                src="${post.imageURL}"
                class="post-image"
                alt="Post image"
              >
            `
            : ""
        }

        <div class="post-actions">

          <button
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
postsContainer.appendChild(div);
    }
  }
}
    }
  } // CLOSES if (!isPrivate)

 } catch (error) {
    
    if (error.message !== "__PRIVATE_PROFILE__") {

        console.error(
            "Error loading user profile:",
            error
        );

        showError(
            "Error loading user profile"
        );
    }
}
    }
// ===============================
// POST OPTIONS
// ===============================

document.addEventListener("click", (e) => {

  const optionsBtn =
    e.target.closest(".post-options-btn");

  if (!optionsBtn) return;

  const postId =
    optionsBtn.dataset.id;

  if (!postId) return;

  window.location.href =
    `post-options.html?id=${encodeURIComponent(postId)}`;

});
// ===============================
// LIKE POST
// ===============================

document.addEventListener(
  "click",
  async (e) => {

    const likeBtn =
      e.target.closest(".like-btn");

    if (!likeBtn) return;

    const user =
      auth.currentUser;

    if (!user) {
      alert("Please login first");
      return;
    }

    const postId =
      likeBtn.dataset.id;

    if (!postId) return;

    const likeRef = doc(
      db,
      "posts",
      postId,
      "likes",
      user.uid
    );

    try {

      const existingLike =
        await getDoc(likeRef);

      if (existingLike.exists()) {

        await deleteDoc(likeRef);

        await updateDoc(
          doc(db, "posts", postId),
          {
            likes: increment(-1)
          }
        );

      } else {

        await setDoc(
          likeRef,
          {
            userId: user.uid
          }
        );

        await updateDoc(
          doc(db, "posts", postId),
          {
            likes: increment(1)
          }
        );
      }

     const postContainer = likeBtn.closest(".post-container");
const likeCount = postContainer?.querySelector(".like-count");

if (likeCount) {
    const currentCount = Number(likeCount.textContent) || 0;

    if (existingLike.exists()) {
        likeCount.textContent = Math.max(0, currentCount - 1);
    } else {
        likeCount.textContent = currentCount + 1;
    }
}

    } catch (error) {

      console.error(
        "Like error:",
        error
      );
    }
  }
);

// ===============================
// OPEN COMMENTS PAGE
// ===============================

document.addEventListener(
  "click",
  (e) => {

    const commentBtn =
      e.target.closest(".comment-btn");

    if (!commentBtn) return;

    const postId =
      commentBtn.dataset.id;

    if (!postId) return;

    window.location.href =
      `comments.html?postId=${postId}`;
  }
);



// ===============================
// SHARE POST
// ===============================

document.addEventListener(
  "click",
  (e) => {

    const shareBtn =
      e.target.closest(".share-btn");

    if (!shareBtn) return;

    const postId =
      shareBtn.dataset.id;

    if (!postId) {

      console.error(
        "No post ID found for share button"
      );

      return;
    }

    // Open the SAME share page
    // used by post.html

    window.location.href =
      `share-post.html?id=${encodeURIComponent(
        postId
      )}`;

  }
);

// ===============================
// MESSAGE BUTTON
// ===============================

const messageBtn =
  document.getElementById(
    "messageBtn"
  );

if (messageBtn && uid) {

  messageBtn.addEventListener(
    "click",
    () => {

      window.location.href =
        `chat.html?uid=${uid}`;
    }
  );
}


/* ===============================
   USER PROFILE TABS
================================ */

const userPhotosTab = document.getElementById("userPhotosTab");
const userReelsTab = document.getElementById("userReelsTab");
const userPostsTab = document.getElementById("userPostsTab");

const userProfileTabs = [
  { button: userPostsTab, type: "all" },
  { button: userPhotosTab, type: "photos" },
  { button: userReelsTab, type: "reels" }
];

function showUserProfileTab(type) {
  const postsContainer = document.getElementById("userPosts");

  if (!postsContainer) return;

    // Do not modify the private posts message
  if (
    postsContainer.querySelector(".private-profile-message")
  ) return;

  userProfileTabs.forEach(({ button, type: tabType }) => {
    if (!button) return;

    const active = tabType === type;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  const posts = postsContainer.querySelectorAll(".post-container");
  let visibleCount = 0;

  posts.forEach(post => {
    const hasPhoto = !!post.querySelector(".post-image");
    const hasVideo = !!post.querySelector(".post-video, video");

    const visible =
      type === "all" ||
      (type === "photos" && hasPhoto) ||
      (type === "reels" && hasVideo);

    post.style.display = visible ? "" : "none";

    if (visible) visibleCount++;
  });

  let emptyMessage = postsContainer.querySelector(".tab-empty-message");

  if (!emptyMessage) {
    emptyMessage = document.createElement("p");
    emptyMessage.className = "tab-empty-message";
    postsContainer.appendChild(emptyMessage);
  }

  const oldEmptyMessage = postsContainer.querySelector(".no-posts");

  if (oldEmptyMessage) {
    oldEmptyMessage.style.display = "none";
  }

  if (visibleCount === 0) {
    emptyMessage.textContent =
      type === "photos"
        ? "This user hasn't posted any photos yet."
        : type === "reels"
        ? "This user hasn't posted any reels yet."
        : "This user hasn't posted anything yet.";

    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }
}

userProfileTabs.forEach(({ button, type }) => {
  if (button) {
    button.addEventListener("click", () => {
      showUserProfileTab(type);
    });
  }
});

showUserProfileTab("all");

// ===============================
// USER PROFILE BACK BUTTON
// ===============================

const userBackBtn =
  document.getElementById("userBackBtn");

if (userBackBtn) {
  userBackBtn.addEventListener("click", () => {

    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "index.html";
    }

  });
}
