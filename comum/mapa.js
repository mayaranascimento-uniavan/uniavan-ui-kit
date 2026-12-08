(() => {
  const campo = document.getElementById("busca");
  const simples = (t) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const itens = [...document.querySelectorAll(".mapa-lista li")].map((li) => ({ li, texto: simples(li.textContent) }));
  campo.addEventListener("input", () => {
    const termo = simples(campo.value.trim());
    let total = 0;
    for (const { li, texto } of itens) {
      li.hidden = !texto.includes(termo);
      if (!li.hidden) total += 1;
    }
    for (const lista of document.querySelectorAll(".mapa-lista")) {
      lista.closest("section").hidden = !lista.querySelector("li:not([hidden])");
    }
    document.getElementById("resultado").textContent = termo ? `${total} página(s) encontrada(s)` : "";
  });
})();
