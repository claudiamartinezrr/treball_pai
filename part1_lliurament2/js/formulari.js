'use strict';

/* =========================================================
   Recicla bé, Barcelona · Part 1 · Formulari (VERSIÓ INICIAL)
   Lliurament 2: estructura i algunes validacions.
   Sense expressions regulars: es comprova caràcter a caràcter.
   ========================================================= */

const formulari = document.getElementById('formulari');

// Camps que ja tenen validació (la resta queda pendent, vegeu TODO al final)
const CAMPS_VALIDATS = ['nom', 'edat', 'codiPostal', 'correu'];


/* ---------- Funcions auxiliars ---------- */

// Retorna true si el caràcter és un dígit (0-9)
function esDigit(caracter) {
  return caracter >= '0' && caracter <= '9';
}

// Retorna true si el caràcter és una lletra (amb accents inclosos)
function esLletra(caracter) {
  return caracter.toLowerCase() !== caracter.toUpperCase();
}

// Treu espais repetits: "  maria   ruiz " -> "maria ruiz"
function netejaEspais(text) {
  return text.split(' ').filter(function (paraula) {
    return paraula !== '';
  }).join(' ');
}

// Posa en majúscula la primera lletra de cada paraula
function capitalitzaNom(text) {
  return netejaEspais(text.trim()).split(' ').map(function (paraula) {
    return paraula.charAt(0).toUpperCase() + paraula.slice(1).toLowerCase();
  }).join(' ');
}


/* ---------- Validadors (retornen el missatge d'error, o '' si és correcte) ---------- */

function validaNom() {
  const text = netejaEspais(document.getElementById('nom').value.trim());
  if (text === '') {
    return 'Escriu el teu nom i cognoms.';
  }
  for (const caracter of text) {
    if (!esLletra(caracter) && !" -'’·.".includes(caracter)) {
      return 'El nom només pot tenir lletres, espais, guionets i apòstrofs.';
    }
  }
  return '';
}

function validaEdat() {
  if (document.getElementById('edat').value === '') {
    return 'Selecciona un rang d’edat.';
  }
  return '';
}

function validaCodiPostal() {
  const text = document.getElementById('codiPostal').value.trim();
  if (text === '') {
    return 'Escriu el codi postal.';
  }
  for (const caracter of text) {
    if (!esDigit(caracter)) {
      return 'El codi postal ha de tenir exactament 5 dígits.';
    }
  }
  if (text.length !== 5) {
    return 'El codi postal ha de tenir exactament 5 dígits.';
  }
  return '';
}

function validaCorreu() {
  const text = document.getElementById('correu').value.trim();
  if (text === '') {
    return 'Escriu el teu correu electrònic.';
  }
  const parts = text.split('@');
  if (parts.length !== 2) {
    return 'El correu ha de tenir una sola @.';
  }
  if (!parts[1].includes('.')) {
    return 'Després de l’@ hi ha d’haver almenys un punt.';
  }
  return '';
}

const validadors = {
  nom: validaNom,
  edat: validaEdat,
  codiPostal: validaCodiPostal,
  correu: validaCorreu
};


/* ---------- Mostrar errors ---------- */

// Valida un camp, mostra (o esborra) el seu missatge i retorna true si és vàlid
function valida(id) {
  const missatge = validadors[id]();
  const camp = document.getElementById(id);
  document.getElementById('error-' + id).textContent = missatge;
  camp.setAttribute('aria-invalid', missatge === '' ? 'false' : 'true');
  camp.closest('.camp').classList.toggle('te-error', missatge !== '');
  camp.closest('.camp').classList.toggle('es-valid', missatge === '');
  return missatge === '';
}


/* ---------- Esdeveniments ---------- */

CAMPS_VALIDATS.forEach(function (id) {
  const camp = document.getElementById(id);

  // En sortir del camp es valida (el nom, a més, es posa en majúscules)
  camp.addEventListener('blur', function () {
    if (id === 'nom') {
      camp.value = capitalitzaNom(camp.value);
    }
    valida(id);
  });

  // El desplegable es valida en canviar l'opció
  camp.addEventListener('change', function () {
    valida(id);
  });
});

// Botons de mostrar / amagar la contrasenya
document.querySelectorAll('.mostra-text').forEach(function (boto) {
  boto.addEventListener('click', function () {
    const camp = document.getElementById(boto.dataset.objectiu);
    const ara_visible = camp.type === 'password';
    camp.type = ara_visible ? 'text' : 'password';
    boto.textContent = ara_visible ? 'Amaga' : 'Mostra';
  });
});

// Enviar: de moment només es comproven els camps ja programats
formulari.addEventListener('submit', function (esdeveniment) {
  esdeveniment.preventDefault();
  CAMPS_VALIDATS.forEach(function (id) {
    valida(id);
  });
  // TODO: mostrar la confirmació i el resum de dades (sense contrasenyes)
});

