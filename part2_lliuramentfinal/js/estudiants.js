const zonaResultats = document.getElementById('resultats');

function mostraResultat(titol, text) {
  const encapcalament = document.createElement('h3');
  encapcalament.textContent = titol;
  const paragraf = document.createElement('p');
  paragraf.textContent = text;
  zonaResultats.replaceChildren(encapcalament, paragraf);
}

function exercici01() {
  const text = obj.length === 0
    ? 'Carrega primer el CSV de 2025.'
    : `Total: ${obj.length.toLocaleString('ca-ES')} registres d’accident.`;
  mostraResultat('Total de registres', text);
}

function exercici02() {
  if (obj.length === 0) {
    mostraResultat('Dia amb més registres', 'Carrega primer el CSV de 2025.');
    return;
  }

  // Sumem un registre al seu dia i conservem tots els dies empatats al màxim.
  const recomptes = new Map();
  for (const accident of obj) {
    const dia = accident.diaSet.trim().toLocaleLowerCase('ca');
    if (dia) recomptes.set(dia, (recomptes.get(dia) ?? 0) + 1);
  }
  if (recomptes.size === 0) {
    mostraResultat('Dia amb més registres', 'Els registres carregats no tenen dia de la setmana.');
    return;
  }
  const maxim = Math.max(...recomptes.values());
  const dies = [...recomptes].filter(([, total]) => total === maxim).map(([dia]) => dia);
  mostraResultat('Dia amb més registres', `${dies.join(', ')} · ${maxim.toLocaleString('ca-ES')} registres${dies.length > 1 ? ' per dia (empat)' : ''}.`);
}

// Agrupem pel codi perquè el recompte no depengui del text del nom.
function comptaPerDistricte() {
  const districtes = new Map();
  for (const { nDist, districte } of obj) {
    if (!districtes.has(nDist)) {
      const nom = nDist === -1
        ? 'Districte desconegut (−1)'
        : districte || `Districte ${nDist}`;
      districtes.set(nDist, { nom, total: 0 });
    }
    districtes.get(nDist).total++;
  }
  return [...districtes.entries()].sort(([primer], [segon]) => primer - segon);
}

function exercici03() {
  const titol = 'Accidents per districte';
  if (obj.length === 0) {
    mostraResultat(titol, 'Carrega primer el CSV de 2025.');
    return;
  }

  mostraResultat(titol, `Total del CSV: ${obj.length.toLocaleString('ca-ES')} registres.`);
  const llista = document.createElement('ul');
  llista.className = 'llista-districtes';

  for (const [, { nom, total }] of comptaPerDistricte()) {
    const element = document.createElement('li');
    const recompte = document.createElement('strong');
    recompte.textContent = total.toLocaleString('ca-ES');
    element.append(nom, recompte);
    llista.append(element);
  }
  zonaResultats.append(llista);
}

function exercici04() {
  creaFormulari();
  const selector = document.getElementById('districtes');
  if (!selector) return;

  const districtes = comptaPerDistricte();
  const resultat = document.createElement('p');
  resultat.className = 'total-districte';
  zonaResultats.append(resultat);

  // El selector del professor i el recompte ordenen les opcions pel mateix codi.
  function mostraDistricteSeleccionat() {
    const [, { nom, total }] = districtes[selector.selectedIndex];
    const unitat = total === 1 ? 'registre' : 'registres';
    resultat.textContent = `${nom} · ${total.toLocaleString('ca-ES')} ${unitat}.`;
  }

  selector.addEventListener('change', mostraDistricteSeleccionat);
  mostraDistricteSeleccionat();
}

document.getElementById('exer01').addEventListener('click', exercici01);
document.getElementById('exer02').addEventListener('click', exercici02);
document.getElementById('exer03').addEventListener('click', exercici03);
document.getElementById('exer04').addEventListener('click', exercici04);
