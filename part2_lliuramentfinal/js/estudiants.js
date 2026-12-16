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

function exercici03() {
  mostraResultat('Accidents per districte', 'Pendent per al lliurament final.');
}

function exercici04() {
  creaFormulari();
  if (obj.length) {
    const avís = document.createElement('p');
    avís.textContent = 'El recompte del districte seleccionat queda pendent per al lliurament final.';
    zonaResultats.append(avís);
  }
}

document.getElementById('exer01').addEventListener('click', exercici01);
document.getElementById('exer02').addEventListener('click', exercici02);
document.getElementById('exer03').addEventListener('click', exercici03);
document.getElementById('exer04').addEventListener('click', exercici04);