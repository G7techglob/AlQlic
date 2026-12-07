
// ===============================
// ALQLIC GLOBAL THEME SYSTEM
// ===============================

// Apply the saved theme
function applySavedTheme() {

    const savedTheme = localStorage.getItem("darkMode");

    if (savedTheme === "enabled") {

        document.body.classList.add("dark-mode");

    } else {

        document.body.classList.remove("dark-mode");

    }

}


// Apply theme when page first loads
applySavedTheme();


// Reapply theme when returning to a cached page
window.addEventListener("pageshow", function () {

    applySavedTheme();

});


// Reapply theme when the page becomes visible
document.addEventListener("visibilitychange", function () {

    if (!document.hidden) {

        applySavedTheme();

    }

});


// Function for changing theme
window.toggleDarkMode = function(enabled) {

    if (enabled) {

        document.body.classList.add("dark-mode");

        localStorage.setItem("darkMode", "enabled");

    } else {

        document.body.classList.remove("dark-mode");

        localStorage.setItem("darkMode", "disabled");

    }

};
