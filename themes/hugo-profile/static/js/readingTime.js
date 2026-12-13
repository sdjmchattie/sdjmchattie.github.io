function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function readingTime() {
  const article = document.querySelector("article");
  const timeElement = document.querySelector("span#readingTime");
  if (!article || !timeElement) {
    return;
  }

  const excludedSelector = "pre, .highlight, .mermaid";
  const excludedBlocks = Array.from(article.querySelectorAll(excludedSelector)).filter(
    (el) => !el.parentElement || !el.parentElement.closest(excludedSelector)
  );

  const totalWords = countWords(article.innerText);
  const excludedWords = excludedBlocks.reduce(
    (sum, block) => sum + countWords(block.innerText),
    0
  );

  const wpm = 225;
  const words = Math.max(0, totalWords - excludedWords);
  const time = Math.max(1, Math.ceil(words / wpm));

  timeElement.innerHTML = "<small> | </small>" + time + " " + timeElement.innerHTML.trim();
}
readingTime();
