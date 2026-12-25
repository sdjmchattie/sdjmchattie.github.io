function sanitizeHref(permalink) {
  if (typeof permalink !== "string") {
    return null;
  }
  const trimmed = permalink.trim();
  if (!trimmed) {
    return null;
  }
  const baseOrigin =
    typeof window !== "undefined" &&
    window.location &&
    window.location.origin &&
    window.location.origin !== "null"
      ? window.location.origin
      : "https://localhost";
  try {
    const parsed = new URL(trimmed, baseOrigin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
  } catch (_err) {
    return null;
  }
  return null;
}

const SEARCH_INPUT_SELECTOR = "input#search, input#search-mobile";

async function searchOnChange(evt) {
  let searchQuery = evt.target.value;
  var inputEle = document.querySelectorAll(SEARCH_INPUT_SELECTOR);
  inputEle.forEach((element) => {
    element.value = searchQuery;
  });

  const resultsEl = document.getElementById("search-results");
  const contentEl = document.getElementById("search-content");

  if (searchQuery !== "") {
    if (!window.searchJson) {
      window.searchJson = await fetch("/index.json").then((res) => res.json());
    }

    const normalizedQuery = searchQuery.toLowerCase();
    let searchResults = window.searchJson.filter((item) => {
      return Boolean(
        (item.title && item.title.toLowerCase().includes(normalizedQuery)) ||
          (item.description &&
            item.description.toLowerCase().includes(normalizedQuery)) ||
          (item.content &&
            item.content.toLowerCase().includes(normalizedQuery)) ||
          (Array.isArray(item.tags) &&
            item.tags.some(
              (tag) =>
                typeof tag === "string" &&
                tag.toLowerCase().includes(normalizedQuery)
            ))
      );
    });

    if (searchResults.length > 0) {
      const fragment = document.createDocumentFragment();
      searchResults.forEach((item) => {
        const card = document.createElement("div");
        card.className = "card";

        const link = document.createElement("a");
        const safeHref = sanitizeHref(item.permalink);
        if (safeHref) {
          link.setAttribute("href", safeHref);
        }

        const body = document.createElement("div");
        body.className = "p-3";

        const title = document.createElement("h5");
        title.textContent = item.title || "";

        const description = document.createElement("div");
        description.textContent = item.description || "";

        body.append(title, description);
        link.appendChild(body);
        card.appendChild(link);
        fragment.appendChild(card);
      });
      resultsEl.replaceChildren(fragment);
    } else {
      const msg = document.createElement("p");
      msg.className = "text-center py-3";
      msg.textContent = `No results found for "${searchQuery}"`;
      resultsEl.replaceChildren(msg);
    }
    alignSearchContent();
    contentEl.style.display = "block";
  } else {
    contentEl.style.display = "none";
    resultsEl.replaceChildren();
  }
}

function showMobileNavbar() {
  const navbarCollapse = document.querySelector("#navbarContent");
  if (!navbarCollapse) {
    return;
  }
  navbarCollapse.classList.add("show");
  const togglers = document.querySelectorAll(
    '[data-bs-toggle="collapse"][data-bs-target="#navbarContent"]'
  );
  togglers.forEach((toggler) => {
    toggler.classList.remove("collapsed");
    toggler.setAttribute("aria-expanded", "true");
  });
}

function alignSearchContent() {
  const searchButtonEle = document.querySelectorAll(SEARCH_INPUT_SELECTOR);
  const contentEl = document.getElementById("search-content");
  if (!contentEl) {
    return;
  }
  const hasValue = Array.from(searchButtonEle).some(
    (element) => element.value !== ""
  );
  if (!hasValue) {
    return;
  }

  const isDesktop = window.innerWidth >= 768;
  const activeInput = isDesktop
    ? document.getElementById("search")
    : document.getElementById("search-mobile");
  if (!activeInput) {
    return;
  }

  if (isDesktop) {
    contentEl.style.width = "500px";
  } else {
    showMobileNavbar();
    contentEl.style.width = "300px";
  }

  const searchButtonPosition = activeInput.getBoundingClientRect();
  contentEl.style.top = searchButtonPosition.top + 50 + "px";
  contentEl.style.left = searchButtonPosition.left + "px";
}

function resetSearch(e) {
  const isSearchInput =
    e.target &&
    (e.target.id === "search" || e.target.id === "search-mobile");
  if (
    e.keyCode === 27 ||
    (!isSearchInput && e.target.closest("section#search-content") === null)
  ) {
    const resultsEl = document.getElementById("search-results");
    if (resultsEl.hasChildNodes()) {
      document.getElementById("search-content").style.display = "none";
      resultsEl.replaceChildren();
      var inputEle = document.querySelectorAll(SEARCH_INPUT_SELECTOR);
      inputEle.forEach((element) => {
        element.value = "";
        element.blur();
      });
    }
  }
}

document.onkeyup = function (event) {
  switch (event.keyCode) {
    // ESC
    case 27:
      resetSearch(event);
      break;

    // ctrl + k
    case 75:
      if (event.ctrlKey) {
        if (window.innerWidth >= 768) {
          document.getElementById("search")?.focus();
        } else {
          const mobileSearch = document.getElementById("search-mobile");
          if (mobileSearch) {
            showMobileNavbar();
            mobileSearch.focus();
          }
        }
      }
      break;
  }
};

window.addEventListener("keydown", function (e) {
  if (
    e.keyCode === 75 &&
    e.ctrlKey &&
    document.querySelector(SEARCH_INPUT_SELECTOR)
  ) {
    e.preventDefault();
  }
});

// Close search on click outside and on resize
document.addEventListener("click", function (e) {
  resetSearch(e);
});
window.addEventListener("resize", function (e) {
  alignSearchContent();
});
