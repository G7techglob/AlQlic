


document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("userMenuContainer");

    if (!container) return;

    const response = await fetch("user-menu.html");
    container.innerHTML = await response.text();

    const menuBtn = document.getElementById("menuBtn");
    const profileMenu = document.getElementById("profileMenu");
    const reportBtn = document.getElementById("reportUser");

    // Open and close menu
    if (menuBtn && profileMenu) {

        menuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            profileMenu.classList.toggle("show");
        });

        document.addEventListener("click", (e) => {

            if (
                !profileMenu.contains(e.target) &&
                !menuBtn.contains(e.target)
            ) {
                profileMenu.classList.remove("show");
            }

        });

    }

// OPEN REPORT USER PAGE
if (reportBtn) {

    reportBtn.addEventListener("click", () => {

        const params = new URLSearchParams(window.location.search);
        const reportedUserId = params.get("uid");

        if (!reportedUserId) {
            alert("Unable to identify this user.");
            return;
        }

        window.location.href =
            `report-user.html?uid=${encodeURIComponent(reportedUserId)}`;

    });

}
});
