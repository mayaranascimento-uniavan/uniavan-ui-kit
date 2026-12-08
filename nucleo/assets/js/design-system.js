(function () {
  "use strict";

  document.querySelectorAll("[data-ds-copy]").forEach((button) => {
    const block = button.closest("[data-ds-code]");
    const source = block ? block.querySelector("pre") : null;
    const label = button.querySelector("[data-ds-copy-label]");
    const status = block ? block.querySelector("[data-ds-copy-status]") : null;
    if (!source || !label) return;

    let timer = 0;

    const announce = (message) => {
      label.textContent = message;
      if (status) status.textContent = message;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        label.textContent = "Copiar";
        if (status) status.textContent = "";
      }, 2000);
    };

    button.addEventListener("click", () => {
      const text = source.textContent || "";

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          () => announce("Copiado"),
          () => announce("Não foi possível copiar"),
        );
        return;
      }

      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      const copied = document.execCommand && document.execCommand("copy");
      selection.removeAllRanges();
      announce(copied ? "Copiado" : "Selecione e copie manualmente");
    });
  });
})();
