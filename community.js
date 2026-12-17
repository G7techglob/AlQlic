
/* =========================================
   ALQLIC COMMUNITY GUIDELINES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    console.log("AlQlic Community Guidelines loaded.");

    const backButton = document.getElementById("communityBackBtn");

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
