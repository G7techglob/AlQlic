
/* =====================================
   ALQLIC VERSION PAGE
   version.js
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log("AlQlic Version page loaded.");

    const backButton = document.getElementById("versionBackBtn");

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
