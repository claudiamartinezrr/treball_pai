const formulari = document.getElementById('registre');
const resum = document.getElementById('resum');
const camps = [...formulari.querySelectorAll('input, select')];
const botonsVisibilitat = [...formulari.querySelectorAll('[data-camp]')];

function esDigit(caracter) {
  return caracter >= '0' && caracter <= '9';
}

function posaMajuscules(nom) {
  return nom.trim().split(' ').filter(Boolean).map(paraula =>
    paraula.charAt(0).toLocaleUpperCase('ca') + paraula.slice(1)
  ).join(' ');
}

// Comprova els requisits amb operacions de text, sense expressions regulars.
function correuValid(correu) {
  const parts = correu.trim().split('@');
  if (parts.length !== 2 || !parts[0] || [...correu.trim()].some(c => c.trim() === '')) return false;
  const domini = parts[1].split('.');
  return domini.length >= 2 && domini.every(part => part.length > 0);
}

function contrasenyaValida(valor) {
  const caracters = [...valor];
  const teMajuscula = caracters.some(c => c === c.toUpperCase() && c !== c.toLowerCase());
  const teMinuscula = caracters.some(c => c === c.toLowerCase() && c !== c.toUpperCase());
  return caracters.length >= 8 && teMajuscula && teMinuscula &&
    caracters.filter(esDigit).length >= 2 && caracters.some(c => '!@#$%&?'.includes(c));
}

const errors = {
  nom: camp => camp.value.trim() ? '' : 'Escriu el nom i els cognoms.',
  edat: camp => camp.value ? '' : 'Selecciona un rang d’edats.',
  postal: camp => camp.value.length === 5 && [...camp.value].every(esDigit) ? '' : 'Escriu exactament cinc dígits.',
  correu: camp => correuValid(camp.value) ? '' : 'Introdueix un correu amb una sola @ i un domini amb punt.',
  contrasenya: camp => contrasenyaValida(camp.value) ? '' : 'La contrasenya ha de complir els requisits indicats.',
  confirmacio: camp => camp.value && camp.value === formulari.elements.contrasenya.value ? '' : 'Repeteix la mateixa contrasenya.',
  privacitat: camp => camp.checked ? '' : 'Has d’acceptar la condició de privacitat.'
};

function validaCamp(camp) {
  const missatge = errors[camp.id](camp);
  document.getElementById(`${camp.id}-error`).textContent = missatge;
  camp.setAttribute('aria-invalid', String(Boolean(missatge)));
  return !missatge;
}

// Quan s'intenta saltar un camp, torna al primer camp anterior que cal corregir.
formulari.addEventListener('focusin', event => {
  const objectiu = event.target.dataset.camp
    ? document.getElementById(event.target.dataset.camp)
    : event.target;
  const posicio = camps.indexOf(objectiu);
  if (posicio < 1) return;
  const anteriorInvalid = camps.slice(0, posicio).find(camp => !validaCamp(camp));
  if (anteriorInvalid) anteriorInvalid.focus();
});

for (const camp of camps) {
  camp.addEventListener('blur', () => {
    if (camp.id === 'nom') camp.value = posaMajuscules(camp.value);
    validaCamp(camp);
  });
  camp.addEventListener('input', () => {
    resum.replaceChildren();
    if (camp.hasAttribute('aria-invalid') || camp.type === 'checkbox' || camp.tagName === 'SELECT') validaCamp(camp);
    if (camp.id === 'contrasenya' && formulari.elements.confirmacio.value) validaCamp(formulari.elements.confirmacio);
  });
}

function mostraContrasenya(boto, visible) {
  document.getElementById(boto.dataset.camp).type = visible ? 'text' : 'password';
  boto.textContent = visible ? 'Oculta' : 'Mostra';
  boto.setAttribute('aria-label', `${boto.textContent} ${boto.dataset.camp === 'confirmacio' ? 'la confirmació' : 'la contrasenya'}`);
}

for (const boto of botonsVisibilitat) {
  mostraContrasenya(boto, false);
  boto.addEventListener('click', () => mostraContrasenya(boto, document.getElementById(boto.dataset.camp).type === 'password'));
}

formulari.addEventListener('submit', event => {
  event.preventDefault();
  formulari.elements.nom.value = posaMajuscules(formulari.elements.nom.value);
  const invalids = camps.filter(camp => !validaCamp(camp));
  resum.replaceChildren();
  if (invalids.length) {
    invalids[0].focus();
    return;
  }

  const dades = formulari.elements;
  const confirmacio = document.createElement('strong');
  confirmacio.textContent = 'Formulari validat correctament.';
  const detall = document.createElement('p');
  detall.textContent = `${dades.nom.value} · Rang d’edats: ${dades.edat.value} · Codi postal: ${dades.postal.value} · Correu: ${dades.correu.value.trim()}`;
  resum.append(confirmacio, detall);
});

formulari.addEventListener('reset', () => {
  for (const camp of camps) {
    camp.removeAttribute('aria-invalid');
    document.getElementById(`${camp.id}-error`).textContent = '';
  }
  for (const boto of botonsVisibilitat) mostraContrasenya(boto, false);
  resum.replaceChildren();
});
