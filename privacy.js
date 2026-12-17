/* =========================================
   ALQLIC PRIVACY POLICY
   privacy.js
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    console.log("AlQlic Privacy Policy loaded successfully.");
});

/* =========================================
   ALQLIC PRIVACY POLICY
   privacy.js
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    console.log("AlQlic Privacy Policy loaded successfully.");

    const backButton = document.getElementById("privacyBackBtn");

    if (backButton) {
        backButton.addEventListener("click", () => {

            if (window.history.length > 1) {
                window.history.back();
            } else {
                window.location.href = "settings.html";
            }

        });
    }

});
