// Mobile menu support. On phones and tablets the menu opens as a
// full-screen overlay. This file stretches the navbar's blur surface
// (via --collapse-extra) to cover the whole screen while the menu is
// open, so the top bar and the menu are one continuous blurred region,
// and locks page scrolling behind it.
const navCollapseEl = document.getElementById("nav");
const siteNavEl = document.querySelector(".site-nav");
const desktopQuery = window.matchMedia("(min-width: 992px)");

function openMenuSurface() {
    const navHeight = siteNavEl.offsetHeight;
    siteNavEl.style.setProperty("--nav-h", `${navHeight}px`);
    siteNavEl.style.setProperty("--collapse-extra", `${Math.max(0, window.innerHeight - navHeight)}px`);
    document.documentElement.classList.add("nav-open");
}

function closeMenuSurface() {
    siteNavEl.style.setProperty("--collapse-extra", "0px");
    document.documentElement.classList.remove("nav-open");
}

if (navCollapseEl && siteNavEl) {
    navCollapseEl.addEventListener("show.bs.collapse", openMenuSurface);
    navCollapseEl.addEventListener("hide.bs.collapse", closeMenuSurface);

    // Keep the surface the right size if the screen rotates or resizes
    // while the menu is open, and reset it if the window grows to desktop
    // width (where the menu is a normal row again).
    window.addEventListener("resize", () => {
        if (desktopQuery.matches) {
            closeMenuSurface();
        } else if (navCollapseEl.classList.contains("show")) {
            openMenuSurface();
        }
    });
}

// Remembers which nav link was active on the previous page. If the new
// page has the same one active (for example, going from the Projects list
// into a project), the underline animation is skipped so it doesn't
// replay on a link that was already selected. Coming from a different
// section still animates it in.
if (siteNavEl) {
    const activeLink = siteNavEl.querySelector(".navbar-nav > .nav-item > .nav-link.active");

    if (activeLink) {
        const section = activeLink.textContent.trim();

        try {
            if (sessionStorage.getItem("navSection") === section) {
                siteNavEl.classList.add("nav-same-section");
            }
            sessionStorage.setItem("navSection", section);
        } catch (e) {
            // storage blocked: the underline just animates every time
        }
    }
}
