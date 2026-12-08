(function () {
  "use strict";

  function initProgress(root) {
    const bar = root.querySelector("[data-progress-bar]");
    if (!bar) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty("--progress", value.toFixed(4));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  function initToc(root) {
    const links = Array.from(root.querySelectorAll("[data-toc-target]"));
    if (!links.length || !("IntersectionObserver" in window)) return;

    const sections = links
      .map((link) => document.getElementById(link.dataset.tocTarget))
      .filter((section, index, list) => section && list.indexOf(section) === index);

    if (!sections.length) return;

    const visible = new Map();

    const setActive = (id) => {
      links.forEach((link) => {
        const active = link.dataset.tocTarget === id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
          const nav = link.closest("aside nav");
          if (nav && nav.scrollHeight > nav.clientHeight) {
            const box = nav.getBoundingClientRect();
            const item = link.getBoundingClientRect();
            if (item.top < box.top) nav.scrollTop -= box.top - item.top;
            else if (item.bottom > box.bottom) nav.scrollTop += item.bottom - box.bottom;
          }
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let locked = "";

    const refresh = () => {
      if (locked) return;
      if (atBottom()) {
        setActive(sections[sections.length - 1].id);
        return;
      }
      const current = sections.find((section) => visible.get(section.id));
      if (current) setActive(current.id);
      else if (sections[0].getBoundingClientRect().top > window.innerHeight * 0.35) setActive(sections[0].id);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        refresh();
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 },
    );

    window.addEventListener("scroll", () => {
      if (locked) return;
      if (atBottom()) setActive(sections[sections.length - 1].id);
    }, { passive: true });

    ["wheel", "touchstart", "keydown"].forEach((type) => {
      window.addEventListener(type, () => {
        locked = "";
      }, { passive: true });
    });

    sections.forEach((section) => observer.observe(section));
    setActive(sections[0].id);

    links.forEach((link) => {
      link.addEventListener("click", () => {
        locked = link.dataset.tocTarget;
        setActive(locked);
        const details = link.closest("details");
        if (details) details.open = false;
        window.dispatchEvent(new CustomEvent("unv:goto", { detail: { id: locked } }));
      });
    });
  }

  function initAccordions(root) {
    root.querySelectorAll("[data-accordion]").forEach((item) => {
      const trigger = item.querySelector("[data-accordion-trigger]");
      const panel = item.querySelector("[data-accordion-panel]");
      if (!trigger || !panel) return;

      const setOpen = (open) => {
        item.dataset.open = String(open);
        trigger.setAttribute("aria-expanded", String(open));
        panel.toggleAttribute("inert", !open);
      };

      setOpen(item.dataset.open === "true");

      trigger.addEventListener("click", () => {
        setOpen(item.dataset.open !== "true");
      });
    });

    window.addEventListener("beforeprint", () => {
      root.querySelectorAll("[data-accordion-panel]").forEach((panel) => panel.removeAttribute("inert"));
    });

    window.addEventListener("afterprint", () => {
      root.querySelectorAll("[data-accordion]").forEach((item) => {
        const panel = item.querySelector("[data-accordion-panel]");
        if (panel) panel.toggleAttribute("inert", item.dataset.open !== "true");
      });
    });
  }

  function initTts(root) {
    const play = root.querySelector("[data-tts-play]");
    const stop = root.querySelector("[data-tts-stop]");
    const label = root.querySelector("[data-tts-label]");
    const status = root.querySelector("[data-tts-status]");
    const source = root.querySelector("[data-tts-root]");

    if (!play || !source) return;

    if (!("speechSynthesis" in window)) {
      play.hidden = true;
      return;
    }

    let state = "idle";
    let chunks = [];
    let index = 0;
    let voice = null;

    const setStatus = (message) => {
      if (status) status.textContent = message;
    };

    const loadVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      voice = voices.find((item) => item.lang && item.lang.toLowerCase().startsWith("pt-br")) || null;
    };

    const reset = () => {
      state = "idle";
      chunks = [];
      index = 0;
      play.setAttribute("aria-pressed", "false");
      if (label) label.textContent = "Ouvir página";
      if (stop) stop.hidden = true;
      setStatus("Leitura concluída.");
    };

    const cleanText = () => {
      const clone = source.cloneNode(true);
      clone.querySelectorAll("script, style, svg, button, nav, [data-tts-ignore]").forEach((node) => node.remove());
      clone.querySelectorAll("p, li, h2, h3, h4, tr, th, td, br").forEach((node) => node.append(document.createTextNode(" ")));
      return (clone.textContent || "").replace(/\s+/g, " ").trim();
    };

    const split = (text, max = 220) => {
      const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
      const result = [];
      let buffer = "";

      sentences.forEach((sentence) => {
        if (buffer && (buffer + sentence).length > max) {
          result.push(buffer.trim());
          buffer = "";
        }
        buffer += sentence;
      });

      if (buffer.trim()) result.push(buffer.trim());
      return result;
    };

    const speakNext = () => {
      if (index >= chunks.length) {
        reset();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = "pt-BR";
      utterance.rate = 1.02;
      if (voice) utterance.voice = voice;
      utterance.onend = () => {
        if (state === "idle") return;
        index += 1;
        speakNext();
      };
      utterance.onerror = () => reset();
      window.speechSynthesis.speak(utterance);
    };

    const start = () => {
      window.speechSynthesis.cancel();
      loadVoice();
      chunks = split(cleanText());
      index = 0;
      state = "playing";
      play.setAttribute("aria-pressed", "true");
      if (label) label.textContent = "Pausar leitura";
      if (stop) stop.hidden = false;
      setStatus("Leitura iniciada.");
      speakNext();
    };

    play.addEventListener("click", () => {
      if (state === "playing") {
        window.speechSynthesis.pause();
        state = "paused";
        play.setAttribute("aria-pressed", "false");
        if (label) label.textContent = "Retomar leitura";
        setStatus("Leitura pausada.");
        return;
      }

      if (state === "paused") {
        window.speechSynthesis.resume();
        state = "playing";
        play.setAttribute("aria-pressed", "true");
        if (label) label.textContent = "Pausar leitura";
        setStatus("Leitura retomada.");
        return;
      }

      start();
    });

    if (stop) {
      stop.addEventListener("click", () => {
        state = "idle";
        window.speechSynthesis.cancel();
        reset();
        setStatus("Leitura interrompida.");
      });
    }

    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);
    window.addEventListener("beforeunload", () => window.speechSynthesis.cancel());
    window.addEventListener("beforeprint", () => window.speechSynthesis.cancel());
    loadVoice();
  }

  function initPrint(root) {
    root.querySelectorAll("[data-print]").forEach((button) => {
      button.addEventListener("click", () => {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        window.print();
      });
    });
  }

  function initShare(root) {
    const buttons = root.querySelectorAll("[data-share]");
    const toast = root.querySelector("[data-toast]");
    if (!buttons.length) return;

    let timer = 0;
    const notify = (message) => {
      if (!toast) return;
      toast.textContent = message;
      toast.hidden = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        toast.hidden = true;
        toast.textContent = "";
      }, 3000);
    };

    const heading = root.querySelector("h1");
    const title = heading ? heading.textContent.trim() + " – Uniavan" : document.title;

    const copy = (text) => {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise((resolve, reject) => {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.className = "unv-sr-only";
        root.appendChild(field);
        field.select();
        const ok = document.execCommand && document.execCommand("copy");
        field.remove();
        if (ok) resolve();
        else reject(new Error("copy"));
      });
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const url = window.location.href.split("#")[0];
        const action = button.dataset.share;
        if (action === "whatsapp") {
          window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(title + " " + url), "_blank", "noopener,noreferrer");
        } else if (action === "linkedin") {
          window.open("https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url), "_blank", "noopener,noreferrer");
        } else if (action === "email") {
          window.location.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent("Confira a página: " + url);
        } else if (action === "print") {
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          window.print();
        } else if (action === "copy") {
          const label = button.querySelector("[data-share-label]");
          copy(url).then(
            () => {
              if (label) label.textContent = "Link copiado";
              notify("Link copiado para a área de transferência.");
              window.setTimeout(() => {
                if (label) label.textContent = "Copiar link";
              }, 3000);
            },
            () => notify("Não foi possível copiar. Copie o endereço da barra do navegador."),
          );
        }
      });
    });
  }

  function initReveal(root) {
    const nodes = Array.from(root.querySelectorAll("[data-reveal], .unv-reveal"));
    if (!nodes.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    root.querySelectorAll("[data-stagger]").forEach((group) => {
      const step = Number(group.dataset.stagger) || 80;
      Array.from(group.children).forEach((child, index) => {
        if (child.matches("[data-reveal], .unv-reveal")) {
          child.style.setProperty("--reveal-delay", `${Math.min(index, 7) * step}ms`);
        }
      });
    });

    nodes.forEach((node) => {
      if (node.dataset.revealDelay) {
        node.style.setProperty("--reveal-delay", `${node.dataset.revealDelay}ms`);
      }
      if (node.dataset.revealDistance) {
        node.style.setProperty("--reveal-y", `${node.dataset.revealDistance}px`);
      }
    });

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          if (entry.target.dataset.revealOnce !== "false") {
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -10% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function initDestaque(root) {
    const search = root.querySelector("[data-da-search]");
    if (!search) return;

    const count = root.querySelector("[data-da-count]");
    const empty = root.querySelector("[data-da-empty]");
    const blocks = Array.from(root.querySelectorAll(".da-edition"));
    const cards = blocks.flatMap((block) => Array.from(block.querySelectorAll("[data-student]")));
    const normalize = (value) =>
      (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const total = cards.length;
    const label = (value) => `${value} ${value === 1 ? "estudante premiado" : "estudantes premiados"}`;

    if (count) count.textContent = `Exibindo ${label(total)}`;

    search.addEventListener("input", () => {
      const query = normalize(search.value.trim());
      let visible = 0;

      blocks.forEach((block) => {
        let inBlock = 0;
        block.querySelectorAll("[data-student]").forEach((card) => {
          const match = !query || normalize(card.dataset.student).includes(query);
          card.hidden = !match;
          if (match) {
            inBlock += 1;
            visible += 1;
          }
        });
        block.hidden = inBlock === 0;
      });

      if (count) count.textContent = `Exibindo ${label(visible)}`;
      if (empty) empty.hidden = visible > 0;
    });

    const filters = Array.from(root.querySelectorAll("[data-da-filter]"));
    const photos = Array.from(root.querySelectorAll(".da-gallery__item"));
    const dialog = root.querySelector("[data-da-lightbox]");
    if (!dialog) return;
    const image = dialog.querySelector(".da-lightbox__img");
    const title = dialog.querySelector("[data-da-lightbox-title]");
    const text = dialog.querySelector("[data-da-lightbox-text]");
    const badge = dialog.querySelector("[data-da-lightbox-badge]");
    const counter = dialog.querySelector("[data-da-lightbox-counter]");
    const close = dialog.querySelector("[data-da-close]");
    const prev = dialog.querySelector("[data-da-prev]");
    const next = dialog.querySelector("[data-da-next]");

    let list = photos.slice();
    let index = 0;
    let lastFocus = null;

    const render = (position) => {
      if (!list.length) return;
      index = (position + list.length) % list.length;
      const item = list[index];
      const edition = item.dataset.edition;
      if (image) {
        image.onerror = () => {
          image.onerror = null;
          image.src = `https://placehold.co/1200x800/004d25/ffffff?text=${encodeURIComponent(`Destaque ${edition}`)}`;
        };
        image.src = item.dataset.full;
        image.alt = item.querySelector("img").alt;
      }
      if (badge) badge.textContent = edition;
      if (title) title.textContent = item.getAttribute("aria-label") || "";
      if (text) text.textContent = `Registro da cerimônia de reconhecimento Destaque Acadêmico Uniavan, edição ${edition}.`;
      if (counter) counter.textContent = `${index + 1} / ${list.length}`;
    };

    const open = (item) => {
      lastFocus = item;
      render(list.indexOf(item));
      dialog.hidden = false;
      document.body.style.overflow = "hidden";
      if (close) close.focus();
    };

    const shut = () => {
      if (dialog.hidden) return;
      dialog.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };

    photos.forEach((item) => item.addEventListener("click", () => open(item)));
    if (close) close.addEventListener("click", shut);
    if (prev) prev.addEventListener("click", () => render(index - 1));
    if (next) next.addEventListener("click", () => render(index + 1));

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) shut();
    });

    filters.forEach((button) => {
      button.addEventListener("click", () => {
        const selected = button.dataset.daFilter;
        filters.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        list = [];
        photos.forEach((item) => {
          const show = selected === "all" || item.dataset.edition === selected;
          item.hidden = !show;
          if (show) list.push(item);
        });
      });
    });

    document.addEventListener("keydown", (event) => {
      if (dialog.hidden) return;
      if (event.key === "Escape") shut();
      if (event.key === "ArrowLeft") render(index - 1);
      if (event.key === "ArrowRight") render(index + 1);
    });
  }

  function initImprensa(root) {
    const search = root.querySelector("[data-imp-search]");
    if (!search) return;

    const input = search.querySelector("[data-imp-input]");
    const panel = search.querySelector("[data-imp-panel]");
    const submit = search.querySelector("[data-imp-submit]");
    const meta = search.querySelector("[data-imp-meta]");
    const count = search.querySelector("[data-imp-count]");
    const clear = search.querySelector("[data-imp-clear]");
    const empty = search.querySelector("[data-imp-empty]");
    const noSuggest = search.querySelector("[data-imp-no-suggest]");
    const status = search.querySelector("[data-imp-status]");
    const groups = Array.from(search.querySelectorAll(".imp-suggest-group"));
    const options = Array.from(search.querySelectorAll("[data-imp-option]"));
    const cards = Array.from(root.querySelectorAll("[data-imp-card]"));
    const cardSections = Array.from(root.querySelectorAll(".imp-section")).filter((section) =>
      section.querySelector("[data-imp-card]"),
    );
    const tocLinks = Array.from(root.querySelectorAll("[data-toc-target]"));

    if (!input || !panel || !cards.length) return;

    const normalize = (value) =>
      (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const tokensOf = (value) => normalize(value).split(" ").filter(Boolean);
    const label = (value) => (value === 1 ? "1 fonte encontrada" : `${value} fontes encontradas`);

    let visibleOptions = [];
    let activeIndex = -1;
    let filtering = false;

    const setActive = (index) => {
      options.forEach((option) => {
        option.classList.remove("is-active");
        option.setAttribute("aria-selected", "false");
      });

      if (!visibleOptions.length) {
        activeIndex = -1;
        input.removeAttribute("aria-activedescendant");
        return;
      }

      activeIndex = ((index % visibleOptions.length) + visibleOptions.length) % visibleOptions.length;
      const option = visibleOptions[activeIndex];
      option.classList.add("is-active");
      option.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    };

    const clearActive = () => {
      options.forEach((option) => {
        option.classList.remove("is-active");
        option.removeAttribute("aria-selected");
      });
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
    };

    const openPanel = () => {
      panel.hidden = false;
      input.setAttribute("aria-expanded", "true");
    };

    const closePanel = () => {
      panel.hidden = true;
      input.setAttribute("aria-expanded", "false");
      clearActive();
    };

    const filterSuggestions = () => {
      const query = normalize(input.value);
      const tokens = tokensOf(query);
      visibleOptions = [];

      groups.forEach((group) => {
        let shown = 0;
        group.querySelectorAll("[data-imp-option]").forEach((option) => {
          const haystack = normalize(
            [option.dataset.label, option.dataset.type === "area" ? "areas de conhecimento" : ""]
              .filter(Boolean)
              .join(" "),
          );
          const match = !tokens.length || tokens.every((token) => haystack.includes(token));
          option.hidden = !match;
          if (match) {
            shown += 1;
            visibleOptions.push(option);
          }
        });
        group.hidden = shown === 0;
      });

      if (noSuggest) noSuggest.hidden = visibleOptions.length > 0;
      clearActive();
    };

    const restore = (announce = true) => {
      filtering = false;
      cards.forEach((card) => {
        card.hidden = false;
      });
      cardSections.forEach((section) => {
        section.hidden = false;
      });
      tocLinks.forEach((link) => {
        link.hidden = false;
      });
      if (meta) meta.hidden = true;
      if (empty) empty.hidden = true;
      if (count) count.textContent = "";
      if (announce && status) status.textContent = "Filtro removido. Todas as fontes estão visíveis.";
    };

    const applyMatch = (matches, description) => {
      let shown = 0;
      cards.forEach((card) => {
        const match = matches(card);
        card.hidden = !match;
        if (match) shown += 1;
      });

      cardSections.forEach((section) => {
        section.hidden = !section.querySelector("[data-imp-card]:not([hidden])");
      });

      tocLinks.forEach((link) => {
        const section = document.getElementById(link.dataset.tocTarget);
        link.hidden = !section || section.hidden;
      });

      filtering = true;
      if (count) count.textContent = label(shown);
      if (meta) meta.hidden = false;
      if (empty) empty.hidden = shown > 0;
      if (status) {
        status.textContent = shown
          ? `${label(shown)} para ${description}.`
          : `Nenhuma fonte encontrada para ${description}.`;
      }
    };

    const applyOption = (option) => {
      if (!option) return;
      const type = option.dataset.type;
      const value = option.dataset.value;
      const description = option.dataset.label;

      if (type === "area") {
        applyMatch((card) => (card.dataset.impAreaKeys || "").split(/\s+/).includes(value), description);
      } else if (type === "formato") {
        applyMatch((card) => (card.dataset.impFormats || "").split(/\s+/).includes(value), description);
      } else if (type === "formacao") {
        applyMatch((card) => card.dataset.impFormation === value, description);
      }
    };

    const applyText = (query) => {
      const tokens = tokensOf(query);
      if (!tokens.length) {
        restore();
        return;
      }
      applyMatch(
        (card) => tokens.every((token) => normalize(card.dataset.impIndex).includes(token)),
        `“${input.value.trim()}”`,
      );
    };

    const choose = (option) => {
      if (!option) return;
      input.value = option.dataset.label;
      closePanel();
      applyOption(option);
    };

    input.addEventListener("focus", () => {
      filterSuggestions();
      openPanel();
    });

    input.addEventListener("click", () => {
      filterSuggestions();
      openPanel();
    });

    input.addEventListener("input", () => {
      if (filtering) restore(false);
      filterSuggestions();
      openPanel();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        openPanel();
        setActive(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openPanel();
        setActive(activeIndex - 1);
      } else if (event.key === "Home" && !panel.hidden) {
        event.preventDefault();
        setActive(0);
      } else if (event.key === "End" && !panel.hidden) {
        event.preventDefault();
        setActive(visibleOptions.length - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (!panel.hidden && activeIndex >= 0) {
          choose(visibleOptions[activeIndex]);
        } else {
          closePanel();
          applyText(input.value);
        }
      } else if (event.key === "Escape") {
        closePanel();
      } else if (event.key === "Tab") {
        closePanel();
      }
    });

    options.forEach((option) => {
      option.setAttribute("aria-selected", "false");
      option.addEventListener("mousedown", (event) => event.preventDefault());
      option.addEventListener("click", () => choose(option));
    });

    if (submit) {
      submit.addEventListener("click", () => {
        if (!panel.hidden && activeIndex >= 0) {
          choose(visibleOptions[activeIndex]);
          return;
        }
        closePanel();
        applyText(input.value);
      });
    }

    if (clear) {
      clear.addEventListener("click", () => {
        input.value = "";
        closePanel();
        restore();
        filterSuggestions();
        input.focus();
      });
    }

    document.addEventListener("click", (event) => {
      if (!search.contains(event.target)) closePanel();
    });

    search.addEventListener("focusout", (event) => {
      if (!search.contains(event.relatedTarget)) {
        window.setTimeout(() => {
          if (!search.contains(document.activeElement)) closePanel();
        }, 120);
      }
    });
  }

  function initMailing(root) {
    const state = root.querySelector("#imp-estado");
    const city = root.querySelector("#imp-cidade");
    const other = root.querySelector("#imp-estado-outro");
    const cityField = root.querySelector("[data-imp-cidade-field]");
    const stateMark = root.querySelector("[data-imp-estado-required]");
    if (!state || !city || !other || !cityField || !stateMark) return;

    const api = "https://servicodados.ibge.gov.br/api/v1/localidades/estados";
    let loaded = false;

    const addOptions = (select, items, key) => {
      items.forEach((item) => select.add(new Option(item.nome, item[key])));
    };

    const loadStates = () => {
      if (loaded) return;
      loaded = true;
      fetch(`${api}?orderBy=nome`)
        .then((response) => response.json())
        .then((states) => addOptions(state, states, "sigla"))
        .catch(() => {
          loaded = false;
        });
    };

    const update = () => {
      const abroad = state.value === "OUTRO";
      city.length = 1;
      city.disabled = abroad;
      city.required = !abroad;
      cityField.hidden = abroad;
      state.required = !abroad;
      stateMark.hidden = abroad;
      other.hidden = !abroad;
      if (!state.value || abroad) return;
      fetch(`${api}/${state.value}/municipios?orderBy=nome`)
        .then((response) => response.json())
        .then((cities) => addOptions(city, cities, "nome"))
        .catch(() => {});
    };

    state.addEventListener("change", update);
    state.addEventListener("focus", loadStates);
    state.form.addEventListener("reset", () => window.setTimeout(update, 0));
    loadStates();
  }

  function initGallery(root) {
    const gallery = root.querySelector("[data-gallery]");
    if (!gallery) return;

    const track = gallery.querySelector("[data-gallery-track]");
    const items = Array.from(gallery.querySelectorAll("[data-gallery-item]"));
    const dialog = gallery.querySelector("[data-gallery-dialog]");
    const image = dialog.querySelector("img");
    const caption = dialog.querySelector("[data-gallery-caption]");
    const counter = dialog.querySelector("[data-gallery-counter]");
    const close = dialog.querySelector("[data-gallery-close]");
    let index = 0;

    const slide = (direction) => track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });

    const render = (position) => {
      index = (position + items.length) % items.length;
      const item = items[index];
      const source = getComputedStyle(item.firstElementChild).backgroundImage.match(/url\("?([^")]+)"?\)/);
      if (source) image.src = source[1];
      image.alt = item.dataset.caption;
      caption.textContent = item.dataset.caption;
      counter.textContent = `${index + 1} / ${items.length}`;
    };

    const shut = () => {
      dialog.hidden = true;
      document.body.style.overflow = "";
      items[index].focus();
    };

    items.forEach((item, position) =>
      item.addEventListener("click", () => {
        render(position);
        dialog.hidden = false;
        document.body.style.overflow = "hidden";
        close.focus();
      }),
    );

    gallery.querySelector("[data-gallery-back]").addEventListener("click", () => slide(-1));
    gallery.querySelector("[data-gallery-forward]").addEventListener("click", () => slide(1));
    dialog.querySelector("[data-gallery-prev]").addEventListener("click", () => render(index - 1));
    dialog.querySelector("[data-gallery-next]").addEventListener("click", () => render(index + 1));
    close.addEventListener("click", shut);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) shut();
    });

    document.addEventListener("keydown", (event) => {
      if (dialog.hidden) return;
      if (event.key === "Escape") shut();
      if (event.key === "ArrowLeft") render(index - 1);
      if (event.key === "ArrowRight") render(index + 1);
      if (event.key === "Tab") {
        const buttons = Array.from(dialog.querySelectorAll("button"));
        const step = event.shiftKey ? -1 : 1;
        const current = buttons.indexOf(document.activeElement);
        event.preventDefault();
        buttons[(current + step + buttons.length) % buttons.length].focus();
      }
    });
  }

  document.querySelectorAll("[data-nucleo]").forEach((root) => {
    initProgress(root);
    initToc(root);
    initAccordions(root);
    initTts(root);
    initPrint(root);
    initShare(root);
    initReveal(root);
    initDestaque(root);
    initImprensa(root);
    initMailing(root);
    initGallery(root);
  });

  window.__unvReady = true;
})();
