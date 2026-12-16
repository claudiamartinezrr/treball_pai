'use strict';

/* =========================================================
   Recicla bé, Barcelona · Part 1 · Validació del formulari
   - Validació progressiva (en sortir de cada camp i mentre s'escriu).
   - No es pot avançar al camp següent fins corregir l'anterior.
   - Sense expressions regulars: tot es comprova caràcter a caràcter.
   ========================================================= */

/* ---------- Configuració ---------- */

// Signes especials acceptats a la contrasenya
const SIGNES_ESPECIALS = '!@#$%&?';

// Ordre dels camps: és l'ordre en què s'han d'anar emplenant
const SEQUENCIA = ['nom', 'edat', 'codiPostal', 'correu', 'contrasenya', 'confirmacio', 'privacitat'];

const formulari = document.getElementById('formulari');
const panellConfirmacio = document.getElementById('panell-confirmacio');

// Diccionari id -> element del camp
const camps = {};
SEQUENCIA.forEach(function (id) {
  camps[id] = document.getElementById(id);
});

// Camps que l'usuari ja ha visitat (només ells mostren errors mentre s'escriu)
const visitats = new Set();

// Evita que el blur provocat per una redirecció de focus mostri errors falsos
let redirigint = false;


/* ---------- Funcions auxiliars de caràcters ---------- */

// Retorna true si el caràcter és un dígit (0-9)
function esDigit(caracter) {
  return caracter >= '0' && caracter <= '9';
}

// Retorna true si el caràcter és una lletra (qualsevol alfabet, amb accents)
function esLletra(caracter) {
  return caracter.toLowerCase() !== caracter.toUpperCase();
}

// Retorna true si el caràcter és una lletra majúscula
function esMajuscula(caracter) {
  return esLletra(caracter) && caracter === caracter.toUpperCase();
}

// Retorna true si el caràcter és una lletra minúscula
function esMinuscula(caracter) {
  return esLletra(caracter) && caracter === caracter.toLowerCase();
}


/* ---------- Nom i cognoms ---------- */

// Treu espais repetits: "  maria   ruiz " -> "maria ruiz"
function netejaEspais(text) {
  return text.split(' ').filter(function (paraula) {
    return paraula !== '';
  }).join(' ');
}

// Posa en majúscula la primera lletra de cada paraula (i de cada part amb guionet)
function capitalitzaNom(text) {
  return netejaEspais(text.trim()).split(' ').map(function (paraula) {
    return paraula.toLowerCase().split('-').map(function (tros) {
      return tros.charAt(0).toUpperCase() + tros.slice(1);
    }).join('-');
  }).join(' ');
}

// Retorna el missatge d'error, o '' si el nom és vàlid
function validaNom() {
  const text = netejaEspais(camps.nom.value.trim());
  if (text === '') {
    return 'Aquest camp és obligatori: cal escriure el teu nom i cognoms.';
  }
  for (const caracter of text) {
    if (!esLletra(caracter) && !" -'’·.".includes(caracter)) {
      return 'El nom només pot tenir lletres, espais, guionets i apòstrofs.';
    }
  }
  if (text.split(' ').length < 2) {
    return 'Escriu com a mínim el nom i un cognom.';
  }
  return '';
}


/* ---------- Rang d'edat ---------- */

function validaEdat() {
  if (camps.edat.value === '') {
    return 'Aquest camp és obligatori: cal seleccionar un rang d’edat.';
  }
  return '';
}


/* ---------- Codi postal ---------- */

function validaCodiPostal() {
  const text = camps.codiPostal.value.trim();
  if (text === '') {
    return 'Aquest camp és obligatori: cal escriure el codi postal.';
  }
  let nomesDigits = true;
  for (const caracter of text) {
    if (!esDigit(caracter)) {
      nomesDigits = false;
    }
  }
  if (!nomesDigits || text.length !== 5) {
    return 'El codi postal ha de tenir exactament 5 dígits (per exemple, 08001).';
  }
  return '';
}


/* ---------- Correu electrònic ---------- */

function validaCorreu() {
  const text = camps.correu.value.trim();
  if (text === '') {
    return 'Aquest camp és obligatori: cal escriure el teu correu electrònic.';
  }
  if (text.includes(' ')) {
    return 'El correu no pot tenir espais.';
  }
  const parts = text.split('@');
  if (parts.length !== 2) {
    return 'El correu ha de tenir una sola @ (per exemple, nom@exemple.cat).';
  }
  const local = parts[0];
  const domini = parts[1];
  if (local === '') {
    return 'Falta el text abans de l’@.';
  }
  if (!domini.includes('.')) {
    return 'Després de l’@ hi ha d’haver almenys un punt (per exemple, exemple.cat).';
  }
  if (domini.startsWith('.') || domini.endsWith('.')) {
    return 'El punt no pot anar just després de l’@ ni al final del correu.';
  }
  return '';
}


/* ---------- Contrasenya ---------- */

// Compta quantes majúscules, minúscules, dígits i signes especials hi ha
function analitzaContrasenya(text) {
  const resultat = { llargada: text.length, majuscules: 0, minuscules: 0, digits: 0, especials: 0 };
  for (const caracter of text) {
    if (esDigit(caracter)) {
      resultat.digits++;
    } else if (SIGNES_ESPECIALS.includes(caracter)) {
      resultat.especials++;
    } else if (esMajuscula(caracter)) {
      resultat.majuscules++;
    } else if (esMinuscula(caracter)) {
      resultat.minuscules++;
    }
  }
  return resultat;
}

// Marca a la llista quins requisits de la contrasenya ja es compleixen
// i retorna un objecte amb l'estat de cadascun
function actualitzaRequisits() {
  const a = analitzaContrasenya(camps.contrasenya.value);
  const estat = {
    llargada: a.llargada >= 8,
    majuscula: a.majuscules >= 1,
    minuscula: a.minuscules >= 1,
    digits: a.digits >= 2,
    especial: a.especials >= 1
  };
  document.querySelectorAll('#requisits li').forEach(function (li) {
    const complert = estat[li.dataset.requisit];
    li.classList.toggle('complert', complert);
    li.querySelector('.nomes-lector').textContent = complert ? ' (complert)' : ' (pendent)';
  });
  return estat;
}

function validaContrasenya() {
  if (camps.contrasenya.value === '') {
    return 'Aquest camp és obligatori: cal escriure una contrasenya.';
  }
  const estat = actualitzaRequisits();
  const falta = [];
  if (!estat.llargada) falta.push('mínim 8 caràcters');
  if (!estat.majuscula) falta.push('una majúscula');
  if (!estat.minuscula) falta.push('una minúscula');
  if (!estat.digits) falta.push('dos dígits');
  if (!estat.especial) falta.push('un signe especial (' + SIGNES_ESPECIALS.split('').join(' ') + ')');
  if (falta.length > 0) {
    return 'A la contrasenya li falta: ' + falta.join(', ') + '.';
  }
  return '';
}


/* ---------- Confirmació de la contrasenya ---------- */

function validaConfirmacio() {
  if (camps.confirmacio.value === '') {
    return 'Aquest camp és obligatori: cal repetir la contrasenya.';
  }
  if (camps.confirmacio.value !== camps.contrasenya.value) {
    return 'Les contrasenyes no coincideixen.';
  }
  return '';
}


/* ---------- Privacitat ---------- */

function validaPrivacitat() {
  if (!camps.privacitat.checked) {
    return 'Cal marcar aquesta casella: has d’acceptar la política de privacitat per poder continuar.';
  }
  return '';
}


/* ---------- Validació genèrica i missatges ---------- */

const validadors = {
  nom: validaNom,
  edat: validaEdat,
  codiPostal: validaCodiPostal,
  correu: validaCorreu,
  contrasenya: validaContrasenya,
  confirmacio: validaConfirmacio,
  privacitat: validaPrivacitat
};

// Noms dels camps tal com es mostren a l'usuari (per al missatge general)
const NOMS_CAMPS = {
  nom: 'Nom i cognoms',
  edat: 'Rang d’edat',
  codiPostal: 'Codi postal',
  correu: 'Correu electrònic',
  contrasenya: 'Contrasenya',
  confirmacio: 'Confirmació de la contrasenya',
  privacitat: 'Privacitat'
};

// Mostra (o esborra, si el text és buit) el missatge vermell general del formulari
function mostraErrorGeneral(text) {
  document.getElementById('error-general').textContent = text;
}

// Mostra (o esborra, si el missatge és buit) l'error d'un camp
function mostraError(id, missatge) {
  const camp = camps[id];
  const contenidor = camp.closest('.camp');
  document.getElementById('error-' + id).textContent = missatge;
  camp.setAttribute('aria-invalid', missatge === '' ? 'false' : 'true');
  contenidor.classList.toggle('te-error', missatge !== '');
  contenidor.classList.toggle('es-valid', missatge === '');
}

// Valida un camp, mostra el resultat i retorna true si és vàlid
function valida(id) {
  const missatge = validadors[id]();
  mostraError(id, missatge);
  return missatge === '';
}

// Treu qualsevol missatge i estat visual d'un camp
function netejaCamp(id) {
  document.getElementById('error-' + id).textContent = '';
  camps[id].removeAttribute('aria-invalid');
  const contenidor = camps[id].closest('.camp');
  contenidor.classList.remove('te-error', 'es-valid');
}


/* ---------- Esdeveniments dels camps ---------- */

SEQUENCIA.forEach(function (id) {
  const camp = camps[id];

  // En sortir del camp: es dona per visitat i es valida
  camp.addEventListener('blur', function () {
    if (redirigint) {
      return;
    }
    visitats.add(id);
    if (id === 'nom') {
      camp.value = capitalitzaNom(camp.value);
    }
    valida(id);
  });

  // Mentre s'escriu o es canvia: validació progressiva
  function alCanviar() {
    if (id === 'contrasenya') {
      actualitzaRequisits();
      // Si la confirmació ja s'havia visitat, es torna a comprovar
      if (visitats.has('confirmacio')) {
        valida('confirmacio');
      }
    }
    if (visitats.has(id) || id === 'edat' || id === 'privacitat') {
      visitats.add(id);
      valida(id);
    }
  }
  camp.addEventListener('input', alCanviar);
  camp.addEventListener('change', alCanviar);
});

// Bloqueig d'avançar: en entrar en un camp, tots els anteriors han de ser vàlids.
// Si no, el focus torna al primer camp incorrecte.
formulari.addEventListener('focusin', function (esdeveniment) {
  const posicio = SEQUENCIA.indexOf(esdeveniment.target.id);
  if (posicio <= 0) {
    return; // botons o primer camp: no cal comprovar res
  }
  for (let i = 0; i < posicio; i++) {
    const idAnterior = SEQUENCIA[i];
    visitats.add(idAnterior);
    if (!valida(idAnterior)) {
      redirigint = true;
      camps[idAnterior].focus();
      redirigint = false;
      return;
    }
  }
});


/* ---------- Botons del formulari amb el ratolí ---------- */

// En fer clic a un botó, el camp actiu perd el focus i pot aparèixer un missatge
// d'error que desplaça el botó abans que es completi el clic (i el clic es perd).
// Evitem el canvi de focus en prémer el ratolí; amb teclat no canvia res.
formulari.querySelectorAll('button').forEach(function (boto) {
  boto.addEventListener('mousedown', function (esdeveniment) {
    esdeveniment.preventDefault();
  });
});


/* ---------- Botons de mostrar / amagar contrasenya ---------- */

document.querySelectorAll('.mostra-text').forEach(function (boto) {
  boto.addEventListener('click', function () {
    const camp = document.getElementById(boto.dataset.objectiu);
    const ara_visible = camp.type === 'password';
    camp.type = ara_visible ? 'text' : 'password';
    boto.textContent = ara_visible ? 'Amaga' : 'Mostra';
    const quina = boto.dataset.objectiu === 'contrasenya' ? 'la contrasenya' : 'la confirmació de la contrasenya';
    boto.setAttribute('aria-label', (ara_visible ? 'Amaga ' : 'Mostra ') + quina);
  });
});


/* ---------- Esborrar ---------- */

// Restableix camps, seleccions i missatges (els camps els buida el navegador)
formulari.addEventListener('reset', function () {
  // S'espera a que el navegador hagi buidat els camps
  setTimeout(function () {
    visitats.clear();
    mostraErrorGeneral('');
    SEQUENCIA.forEach(netejaCamp);
    actualitzaRequisits();
    document.querySelectorAll('.mostra-text').forEach(function (boto) {
      document.getElementById(boto.dataset.objectiu).type = 'password';
      boto.textContent = 'Mostra';
      const quina = boto.dataset.objectiu === 'contrasenya' ? 'la contrasenya' : 'la confirmació de la contrasenya';
      boto.setAttribute('aria-label', 'Mostra ' + quina);
    });
  }, 0);
});


/* ---------- Enviar ---------- */

formulari.addEventListener('submit', function (esdeveniment) {
  esdeveniment.preventDefault();

  // Es validen tots els camps; es guarden els que fallin
  const incorrectes = [];
  SEQUENCIA.forEach(function (id) {
    visitats.add(id);
    if (id === 'nom') {
      camps.nom.value = capitalitzaNom(camps.nom.value);
    }
    if (!valida(id)) {
      incorrectes.push(id);
    }
  });

  if (incorrectes.length > 0) {
    // Missatge vermell general amb els camps que cal omplir o corregir
    mostraErrorGeneral('No s’ha pogut enviar el formulari. Cal omplir o corregir: ' +
      incorrectes.map(function (id) { return NOMS_CAMPS[id]; }).join(', ') + '.');
    camps[incorrectes[0]].focus();
    return;
  }
  mostraErrorGeneral('');
  mostraResum();
});

// Afegeix una fila "etiqueta: valor" a la llista del resum
function afegeixFila(llista, etiqueta, valor) {
  const dt = document.createElement('dt');
  dt.textContent = etiqueta;
  const dd = document.createElement('dd');
  dd.textContent = valor;
  llista.append(dt, dd);
}

// Amaga el formulari i mostra la confirmació amb les dades (mai la contrasenya)
function mostraResum() {
  const resum = document.getElementById('resum');
  resum.textContent = '';

  const nom = camps.nom.value;
  afegeixFila(resum, 'Nom i cognoms', nom);
  afegeixFila(resum, 'Rang d’edat', camps.edat.selectedOptions[0].text);
  afegeixFila(resum, 'Codi postal', camps.codiPostal.value.trim());
  afegeixFila(resum, 'Correu electrònic', camps.correu.value.trim());

  document.getElementById('missatge-confirmacio').textContent =
    'Gràcies, ' + nom.split(' ')[0] + '! Hem rebut les teves dades correctament.';

  formulari.hidden = true;
  document.querySelector('.targeta > .nota').hidden = true;
  document.getElementById('titol-formulari').hidden = true;
  panellConfirmacio.hidden = false;
  document.getElementById('titol-confirmacio').focus();
}

// Torna al formulari buit
document.getElementById('nou-registre').addEventListener('click', function () {
  panellConfirmacio.hidden = true;
  formulari.hidden = false;
  document.querySelector('.targeta > .nota').hidden = false;
  document.getElementById('titol-formulari').hidden = false;
  formulari.reset();
  camps.nom.focus();
});

// Estat inicial de la llista de requisits
actualitzaRequisits();