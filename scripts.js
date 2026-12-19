// Tab navigation functionality
function moveTab(hash) {
    $('#navtabs a[href="#' + hash + '"]').tab("show");
}

// Show the tab for a URL hash; a hash naming a collapsible section opens its tab and the section
function showHash(hash, scrollToSection) {
    const target = hash ? document.getElementById(hash) : null;
    if (target && target.tagName === "DETAILS") {
        moveTab($(target).closest(".tab-pane").attr("id"));
        target.open = true;
        if (scrollToSection !== false) {
            setTimeout(function() { target.scrollIntoView(); }, 0);
        }
    } else {
        moveTab(hash || "aboutme");
    }
}

function urlFor(id) {
    const base = location.href.split("#")[0];
    return id && id !== "aboutme" ? base + "#" + id : base;
}

// Navigate within the page, adding a history entry so the back button returns to where you were
function navigate(id) {
    history.replaceState({ scrollY: window.scrollY }, "", location.href);
    const target = document.getElementById(id);
    showHash(id);
    if (!target || target.tagName !== "DETAILS") {
        window.scrollTo(0, 0);
    }
    history.pushState(null, "", urlFor(id));
}

function updateExpandAll(group) {
    const anyClosed = $(group).find("details.research-section:not([open])").length > 0;
    $(group).find(".expand-all").text(anyClosed ? "Expand all" : "Collapse all");
}

// Initialize on document ready
$(document).ready(function() {
    // Restore scroll positions ourselves, since the tab content changes on back/forward
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    // Show the appropriate tab based on URL hash or default to "aboutme"
    showHash(location.hash ? location.hash.substring(1) : "");

    // Keep the current history entry's scroll position up to date (debounced)
    let scrollTimer = null;
    window.addEventListener("scroll", function() {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function() {
            history.replaceState({ scrollY: window.scrollY }, "", location.href);
        }, 150);
    });

    // Back/forward: show the tab (and section) for the URL, then restore the saved scroll position
    window.addEventListener("popstate", function(e) {
        const id = location.hash ? location.hash.substring(1) : "";
        const y = e.state && typeof e.state.scrollY === "number" ? e.state.scrollY : null;
        showHash(id, y === null);
        if (y !== null) {
            setTimeout(function() { window.scrollTo(0, y); }, 0);
        }
    });

    // Handle tab clicks - add a history entry for each tab
    $('a[data-toggle="pill"]').on("click", function() {
        history.replaceState({ scrollY: window.scrollY }, "", location.href);
        history.pushState(null, "", urlFor($(this).attr("href").substring(1)));
    });

    // Collapsible research sections: expand/collapse all, and keep the URL pointing at the opened section
    $(".research-group .expand-all").on("click", function(e) {
        e.preventDefault();
        const group = $(this).closest(".research-group");
        const anyClosed = group.find("details.research-section:not([open])").length > 0;
        group.find("details.research-section").prop("open", anyClosed);
        updateExpandAll(group);
    });

    $("details.research-section").on("toggle", function() {
        updateExpandAll($(this).closest(".research-group"));
    });

    $("details.research-section > summary").on("click", function() {
        const details = this.parentElement;
        history.replaceState({ scrollY: window.scrollY }, "", urlFor(details.open ? "research" : details.id));
    });

    // Mark the page once the masthead has scrolled out of view (the sticky nav then shows the name)
    const masthead = document.querySelector(".masthead");
    if (masthead && "IntersectionObserver" in window) {
        new IntersectionObserver(function(entries) {
            document.body.classList.toggle("scrolled", !entries[0].isIntersecting);
        }).observe(masthead);
    }

    // In-page links to other tabs or to research sections
    $("a.internal-link").on("click", function(e) {
        e.preventDefault();
        navigate($(this).attr("href").substring(1));
    });
});