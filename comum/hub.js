(() => {
  const $ = (id) => document.getElementById(id);
  const menu = $("menu");
  const quadro = $("quadro");
  const gaveta = (abrir) => {
    menu.classList.toggle("aberto", abrir);
    $("fundo").hidden = !abrir;
    $("area").inert = abrir;
    $("abrir").setAttribute("aria-expanded", String(abrir));
  };

  const REPO = "https://github.com/mayaranascimento-uniavan/uniavan-ui-kit";
  let atual;
  const rotulo = ({ nome, sub, tag }) => `${nome}${sub ? ` · ${sub}` : ""}${tag ? ` (${tag})` : ""}`;
  const referencia = (item) => {
    const { url } = item;
    const local = !url.startsWith("https:");
    return [
      `Modelo: ${rotulo(item)}`,
      `Referência: ${local ? `${REPO}/blob/main/${url}` : url}`,
      `Use como referência visual e de estrutura. Siga as regras de ${REPO}/blob/main/AGENTS.md`,
    ].join("\n");
  };

  $("copiar").addEventListener("click", async () => {
    const texto = referencia(atual);
    try {
      await navigator.clipboard.writeText(texto);
      $("copiado").textContent = `Copiado: ${rotulo(atual)}`;
    } catch {
      window.prompt("Copie o texto:", texto);
    }
  });

  const mostrar = (item, botao) => {
    atual = item;
    $("copiado").textContent = "";
    for (const b of $("modelos").querySelectorAll("button")) b.removeAttribute("aria-current");
    botao.setAttribute("aria-current", "page");
    $("titulo").textContent = rotulo(item);
    $("endereco").textContent = item.url;
    $("abrir-pagina").href = item.url;
    if (quadro.getAttribute("src") !== item.url) quadro.src = item.url;
    quadro.title = `Visualização: ${item.nome}`;
  };

  for (const item of window.HUB_DADOS) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "item";
    const nome = document.createElement("strong");
    nome.textContent = item.nome;
    const icone = document.createElement("i");
    icone.className = `fi fi-rr-${item.icone}`;
    icone.setAttribute("aria-hidden", "true");
    const texto = document.createElement("span");
    texto.className = "texto";
    texto.append(nome);
    for (const [valor, classe] of [[item.sub, ""], [item.tag, "tag"]]) {
      if (!valor) continue;
      const linha = document.createElement("small");
      linha.className = classe;
      linha.textContent = valor;
      texto.append(linha);
    }
    botao.append(icone, texto);
    botao.addEventListener("click", () => {
      mostrar(item, botao);
      gaveta(false);
    });
    const li = document.createElement("li");
    li.append(botao);
    $("modelos").append(li);
  }
  mostrar(window.HUB_DADOS[0], $("modelos").querySelector("button"));

  for (const botao of document.querySelectorAll("[data-tela]")) {
    botao.addEventListener("click", () => {
      quadro.className = botao.dataset.tela;
      for (const b of document.querySelectorAll("[data-tela]")) b.setAttribute("aria-pressed", String(b === botao));
    });
  }
  $("abrir").addEventListener("click", () => {
    gaveta(true);
    $("fechar").focus();
  });
  for (const id of ["fechar", "fundo"]) $(id).addEventListener("click", () => {
    gaveta(false);
    $("abrir").focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) {
      gaveta(false);
      $("abrir").focus();
    }
  });
})();
