function getScrollPercent() {
  const totalHeight = document.body.scrollHeight - window.innerHeight;
  if (totalHeight <= 0) {
    return 0;
  }
  const scrolled = window.scrollY;
  return (scrolled / totalHeight) * 100;
}

const scrollProgressBar = document.getElementById("scroll-progress-bar");

function updateScrollProgressBar() {
  if (!scrollProgressBar) {
    return;
  }
  const scrollPercent = Math.min(100, Math.max(0, Math.round(getScrollPercent())));
  scrollProgressBar.style.width = scrollPercent + "%";
  scrollProgressBar.ariaValueNow = scrollPercent;
}

if (scrollProgressBar) {
  window.addEventListener("scroll", updateScrollProgressBar, { passive: true });
}
