"use strict";

// Mostra l'explicació de cada pregunta i torna a calcular el marcador.
const quiz = document.getElementById("quiz");

if (quiz) {
  const preguntes = quiz.querySelectorAll(".question");
  const marcador = document.getElementById("marcador");

  function actualitzaMarcador() {
    const correctes = quiz.querySelectorAll('[data-encertada="true"]').length;
    marcador.textContent = `${correctes} de ${preguntes.length} respostes correctes.`;
  }

  preguntes.forEach((pregunta) => {
    const opcions = pregunta.querySelectorAll("[data-resposta]");
    const feedback = pregunta.querySelector(".feedback");
    const explicacio = pregunta.querySelector(".explanation");

    opcions.forEach((opcio) => {
      opcio.addEventListener("click", () => {
        const encert = opcio.dataset.resposta === pregunta.dataset.correcte;
        pregunta.dataset.encertada = encert;
        opcions.forEach((boto) => boto.setAttribute("aria-pressed", boto === opcio));
        feedback.textContent = encert ? "Resposta correcta." : "Resposta incorrecta.";
        explicacio.hidden = false;
        actualitzaMarcador();
      });
    });
  });

  document.getElementById("reinicia").addEventListener("click", () => {
    preguntes.forEach((pregunta) => {
      delete pregunta.dataset.encertada;
      pregunta.querySelector(".feedback").textContent = "";
      pregunta.querySelector(".explanation").hidden = true;
      pregunta.querySelectorAll("[data-resposta]").forEach((opcio) => {
        opcio.setAttribute("aria-pressed", "false");
      });
    });
    actualitzaMarcador();
  });
}

// Filtra els articles segons la categoria que s'ha seleccionat.
const filtres = document.getElementById("filtres");

if (filtres) {
  const botons = filtres.querySelectorAll("[data-filtre]");
  const articles = document.querySelectorAll(".article-card[data-categoria]");
  const resultats = document.getElementById("resultats-articles");

  function mostraCategoria(categoria) {
    let visibles = 0;
    articles.forEach((article) => {
      const visible = categoria === "tots" || article.dataset.categoria === categoria;
      article.hidden = !visible;
      if (visible) visibles++;
    });
    botons.forEach((boto) => boto.setAttribute("aria-pressed", boto.dataset.filtre === categoria));
    resultats.textContent = `${visibles} ${visibles === 1 ? "article" : "articles"}`;
  }

  botons.forEach((boto) => {
    boto.addEventListener("click", () => mostraCategoria(boto.dataset.filtre));
  });
  const entrada = new URLSearchParams(location.search).get("categoria");
  const inicial = [...botons].find((boto) => boto.dataset.filtre === entrada);
  mostraCategoria(inicial ? inicial.dataset.filtre : "tots");
  filtres.hidden = false;
}

// Valida el formulari de contacte al navegador i mostra els avisos al costat de cada camp.
const contacte = document.getElementById("form-contacte");

if (contacte) {
  const nom = document.getElementById("nom");
  const correu = document.getElementById("correu");
  const missatge = document.getElementById("missatge");
  const confirmacio = document.getElementById("confirmacio");

  contacte.addEventListener("submit", (event) => {
    event.preventDefault();
    confirmacio.textContent = "";
    const domini = correu.value.trim().split("@")[1] || "";
    const errors = [
      [nom, nom.value.trim() ? "" : "Escriu el teu nom."],
      [correu, correu.validity.valid && domini.includes(".") && !domini.endsWith(".") ? "" : "Escriu un correu vàlid, com ara nom@example.com."],
      [missatge, missatge.value.trim().length >= 10 ? "" : "Escriu un missatge de 10 caràcters o més."]
    ];

    errors.forEach(([camp, error]) => {
      camp.setAttribute("aria-invalid", Boolean(error));
      document.getElementById(`error-${camp.id}`).textContent = error;
    });

    const primerError = errors.find(([, error]) => error);
    if (primerError) {
      primerError[0].focus();
      return;
    }

    confirmacio.textContent = `Gràcies, ${nom.value.trim()}! Les dades del formulari són correctes.`;
    contacte.reset();
    errors.forEach(([camp]) => camp.removeAttribute("aria-invalid"));
  });

  contacte.noValidate = true;
  contacte.querySelector('[type="submit"]').disabled = false;
}
