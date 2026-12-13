(function () {
  function updateScrollFade(pre, container) {
    const canScrollUp = pre.scrollTop > 1;
    const canScrollDown = pre.scrollTop + pre.clientHeight < pre.scrollHeight - 1;

    container.classList.toggle("can-scroll-up", canScrollUp);
    container.classList.toggle("can-scroll-down", canScrollDown);
  }

  function initCodeScrollFade() {
    const preBlocks = document.querySelectorAll("#single .page-content pre");
    if (!preBlocks.length) {
      return;
    }

    const tracked = [];

    preBlocks.forEach((pre) => {
      let container = pre.closest(".highlight");
      if (!container) {
        container = document.createElement("div");
        pre.parentNode.insertBefore(container, pre);
        container.appendChild(pre);
      }
      container.classList.add("code-scroll-container");

      const update = () => updateScrollFade(pre, container);
      pre.addEventListener("scroll", update, { passive: true });
      tracked.push({ pre, update });
      update();
    });

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const item = tracked.find((t) => t.pre === entry.target);
          if (item) {
            item.update();
          }
        });
      });
      tracked.forEach(({ pre }) => observer.observe(pre));
    } else {
      window.addEventListener("resize", () => {
        tracked.forEach(({ update }) => update());
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        tracked.forEach(({ update }) => update());
      });
    }
  }

  initCodeScrollFade();
})();
