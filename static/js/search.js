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

async function searchOnChange(evt) {
  let searchQuery = evt.target.value;
  var inputEle = document.querySelectorAll("input#search");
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

function alignSearchContent() {
  const searchButtonEle = document.querySelectorAll("#search");
  // check if search value is not empty
  for (let i = 0; i < searchButtonEle.length; i++) {
    if (searchButtonEle[i].value !== "") {
      let searchButtonPosition;
      if (window.innerWidth > 768) {
        searchButtonPosition = searchButtonEle[0].getBoundingClientRect();
        document.getElementById("search-content").style.width = "500px";
      } else {
        var navbarCollapse = document.querySelector("#navbarContent");
        navbarCollapse.classList.add("show");
        searchButtonPosition = searchButtonEle[1].getBoundingClientRect();
        document.getElementById("search-content").style.width = "300px";
      }

      document.getElementById("search-content").style.top =
        searchButtonPosition.top + 50 + "px";
      document.getElementById("search-content").style.left =
        searchButtonPosition.left + "px";
    }
  }
}

function resetSearch(e) {
  if (
    e.keyCode === 27 ||
    (e.target.id !== "search" &&
      e.target.closest("section#search-content") === null)
  ) {
    const resultsEl = document.getElementById("search-results");
    if (resultsEl.hasChildNodes()) {
      document.getElementById("search-content").style.display = "none";
      resultsEl.replaceChildren();
      var inputEle = document.querySelectorAll("input#search");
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
        document.getElementById("search").focus();
      }
      break;
  }
};

window.addEventListener("keydown", function (e) {
  if (e.keyCode === 75 && e.ctrlKey) {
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
