
document.addEventListener("DOMContentLoaded", () => {

    const rocket = document.getElementById("rocket");
    const backBtn = document.getElementById("backBtn");

    // Rocket animation interaction
    if (rocket) {

        rocket.addEventListener("click", () => {

            rocket.style.animation = "none";

            void rocket.offsetWidth;

            rocket.style.animation =
                "floatRocket 0.6s ease-in-out 3";

        });

    }

    // Back button protection
    if (backBtn) {

        backBtn.addEventListener("click", () => {

            backBtn.style.opacity = "0.8";

        });

    }

    console.log("AlQlic Coming Soon page loaded.");

});
