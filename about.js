
/* =====================================
   ALQLIC ABOUT PAGE
   about.js
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log("AlQlic About page loaded.");

    const backButton = document.getElementById("aboutBackBtn");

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
