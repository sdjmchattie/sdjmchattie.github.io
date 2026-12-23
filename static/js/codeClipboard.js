const clipboardSvg = '<svg aria-hidden="true" height="16" viewBox="0 0 16 16" version="1.1" width="16" data-view-component="true"><path fill-rule="evenodd" d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 010 1.5h-1.5a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-1.5a.75.75 0 011.5 0v1.5A1.75 1.75 0 019.25 16h-7.5A1.75 1.75 0 010 14.25v-7.5z"></path><path fill-rule="evenodd" d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0114.25 11h-7.5A1.75 1.75 0 015 9.25v-7.5zm1.75-.25a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-7.5a.25.25 0 00-.25-.25h-7.5z"></path></svg>';
const checkMarkSvg = '<svg aria-hidden="true" height="16" viewBox="0 0 16 16" version="1.1" width="16" data-view-component="true"><path fill-rule="evenodd" fill="rgb(63, 185, 80)" d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"></path></svg>';
document.addEventListener("DOMContentLoaded", () => {
    const preBlocks = document.querySelectorAll("pre");
    preBlocks.forEach(pre => {
        const code = pre.querySelector("code");
        if (!code) return;

        const copyBtn = document.createElement("button");
        copyBtn.className = "clipboard-button";
        copyBtn.type = "button";
        copyBtn.ariaLabel = "Copy source";
        copyBtn.innerHTML = clipboardSvg;

        copyBtn.addEventListener("click", () => {
            // Extract text from each line-span to avoid browser-specific innerText differences
            const lines = Array.from(code.querySelectorAll(":scope > span"))
                .map(line => line.textContent);
            const text = lines.length > 0 ? lines.join("") : (code.textContent || "");
            navigator.clipboard.writeText(text)
              .then(() => {
                  copyBtn.innerHTML = checkMarkSvg;
                  copyBtn.classList.add("checked");
                  setTimeout(() => {
                      copyBtn.blur();
                      copyBtn.innerHTML = clipboardSvg;
                      copyBtn.classList.remove("checked");
                  }, 2000);
              })
              .catch(err => console.error(err));
        });

        pre.parentElement.append(copyBtn);
    });
});
