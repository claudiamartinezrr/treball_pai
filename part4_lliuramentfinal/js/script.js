// Separa bé BCN · Part 4 · JavaScript

// ---------- Cercador d'objectes (pàgina Contenidors) ----------
const objectes = {
  "ampolla de plàstic": "contenidor groc",
  "bossa de plàstic": "contenidor groc",
  "llauna": "contenidor groc",
  "bric": "contenidor groc",
  "paper d'alumini": "contenidor groc",
  "caixa de cartró": "contenidor blau",
  "diari": "contenidor blau",
  "revista": "contenidor blau",
  "sobre": "contenidor blau",
  "ampolla de vidre": "contenidor verd",
  "pot de vidre": "contenidor verd",
  "closca d'ou": "contenidor marró",
  "marro del cafè": "contenidor marró",
  "tovalló brut": "contenidor marró",
  "restes de menjar": "contenidor marró",
  "burilla": "contenidor gris",
  "compresa": "contenidor gris",
  "bolquer": "contenidor gris",
  "pila": "punt verd",
  "bombeta": "punt verd",
  "pintura": "punt verd",
  "roba": "punt verd"
};

const formCercador = document.getElementById("form-cercador");

if (formCercador) {
  const camp = document.getElementById("objecte");
  const resultat = document.getElementById("resultat");
  const llista = document.getElementById("llista-objectes");

  // Omple els suggeriments del camp de text
  for (const nom in objectes) {
    const opcio = document.createElement("option");
    opcio.value = nom;
    llista.appendChild(opcio);
  }

  // Quan s'envia el formulari, busca l'objecte i mostra la resposta
  formCercador.addEventListener("submit", function (esdeveniment) {
    esdeveniment.preventDefault(); // evita que es recarregui la pàgina
    const text = camp.value.trim().toLowerCase();

    if (text === "") {
      resultat.textContent = "Escriu el nom d'un objecte.";
    } else if (Object.hasOwn(objectes, text)) {
      resultat.textContent = "Va al " + objectes[text] + ".";
    } else {
      resultat.textContent = "Encara no tenim aquest objecte. Prova amb un dels suggeriments.";
    }
  });
}

// ---------- Formulari de contacte validat (pàgina Contacte) ----------
const formContacte = document.getElementById("form-contacte");

if (formContacte) {
  const nom = document.getElementById("nom");
  const correu = document.getElementById("correu");
  const missatge = document.getElementById("missatge");
  const error = document.getElementById("error");
  const confirmacio = document.getElementById("confirmacio");

  formContacte.addEventListener("submit", function (esdeveniment) {
    esdeveniment.preventDefault();
    confirmacio.textContent = "";

    if (nom.value.trim() === "") {
      error.textContent = "Escriu el teu nom.";
    } else if (!correu.value.includes("@") || !correu.value.includes(".")) {
      error.textContent = "Escriu un correu electrònic vàlid.";
    } else if (missatge.value.trim().length < 10) {
      error.textContent = "El missatge ha de tenir almenys 10 caràcters.";
    } else {
      error.textContent = "";
      confirmacio.textContent = "Gràcies, " + nom.value.trim() + "! El missatge és correcte (no s'envia a cap servidor).";
      formContacte.reset();
    }
  });
}