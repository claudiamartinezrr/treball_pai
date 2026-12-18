// Taula global amb els accidents que pot utilitzar l'alumnat.
let obj = [];

// Columnes que ha de tenir el CSV. 
const columnesNecessaries = {
  diaSet: ["Descripcio_dia_setmana"],
  any: ["Nk_Any", "Any"],
  mes: ["Mes_any"],
  nomMes: ["Nom_mes"],
  diaMes: ["Dia_mes"],
  hora: ["Hora_dia"],
  descAcc: ["Causa conductor", "Descripcio_causa_conductor"],
  districte: ["Nom_districte"],
  nDist: ["Codi_districte"],
  barri: ["Nom_barri"]
};

/*Utilitats i missatges a la pàgina */

// Deixa un nom de columna en una forma comparable:
function normalitzaNomColumna(nom) {
  return nom
    // Treu el BOM, un caràcter invisible que alguns programes posen al principi del fitxer
    .replace(/^\uFEFF/, "")
    .trim()
    // NFD separa les lletres dels accents (é -> e + accent)...
    .normalize("NFD")
    // ...i aquí s'esborren els accents
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    // Es queden només lletres i números (fora espais, guions baixos, etc.)
    .replace(/[^a-z0-9]/g, "");
}

// Escriu el missatge d'estat. El tipus ("correcte" o "error") es guarda
function mostraEstat(missatge, tipus = "") {
  const estat = document.getElementById("carrega-estat");
  // Si l'element no existeix a la pàgina, no fem res (evita errors)
  if (!estat) {
    return;
  }

  estat.textContent = missatge;
  if (tipus) {
    estat.dataset.tipus = tipus;
  } else {
    // Sense tipus: es treu l'atribut perquè no quedi un color antic
    delete estat.dataset.tipus;
  }
}

// Mostra l'any (o anys) a l'indicador fosc de la pàgina.
function mostraAny(any) {
  const indicador = document.getElementById("any");
  if (indicador) {
    indicador.textContent = any;
  }
}

// Torna la zona de resultats a l'estat inicial amb el missatge d'ajuda.
function reiniciaResultats() {
  const resultats = document.getElementById("resultats");
  if (!resultats) {
    return;
  }

  // replaceChildren() sense arguments buida l'element
  resultats.replaceChildren();
  const missatge = document.createElement("p");
  missatge.className = "estat-buit";
  missatge.textContent =
    "Carrega un fitxer CSV i activa la funcionalitat d'un exercici per visualitzar-ne els resultats aquí.";
  resultats.appendChild(missatge);
}

// Deixa tot com a l'inici: sense dades, sense any i amb els resultats buits.
function netejaDadesAnteriors() {
  obj = [];
  mostraAny("Sense dades");
  reiniciaResultats();
}


/*Lectura del fitxer */

// S'executa quan l'usuari tria un fitxer. Llegeix el seu text i el passa a generaObj.
function readSingleFile(event) {
  const fitxer = event.target.files[0];
  // Es neteja abans de res, així no queden dades d'un fitxer anterior si aquest falla
  netejaDadesAnteriors();

  if (!fitxer) {
    mostraEstat("No s'ha seleccionat cap fitxer CSV.");
    return;
  }

  mostraEstat(`S'està llegint «${fitxer.name}»…`);

  const lector = new FileReader();

  // La lectura és asíncrona: aquesta funció s'executa quan el fitxer ja s'ha llegit
  lector.onload = function (lectura) {
    try {
      generaObj(lectura.target.result, fitxer.name);
    } catch (error) {
      // Qualsevol error llançat per parseCSV, trobaIndexosColumnes o generaObj arriba aquí i es mostra a l'usuari en vermell
      obj = [];
      mostraAny("Sense dades");
      mostraEstat(`No s'ha pogut carregar el fitxer: ${error.message}`, "error");
    }
  };

  // Error del navegador en llegir el fitxer (permisos, fitxer esborrat, etc.)
  lector.onerror = function () {
    obj = [];
    mostraAny("Sense dades");
    mostraEstat("No s'ha pogut llegir el fitxer del dispositiu.", "error");
  };

  // Si el CSV no està en UTF-8, els accents poden sortir malament
  lector.readAsText(fitxer, "UTF-8");
}

// Lector de CSV senzill que respecta comes, cometes escapades i salts de línia.
function parseCSV(contingut) {
  if (typeof contingut !== "string" || contingut.trim() === "") {
    throw new Error("el fitxer CSV és buit.");
  }

  const text = contingut.replace(/^\uFEFF/, "");
  const files = [];
  let fila = [];
  let camp = "";
  // Indica si estem dins d'un camp entre cometes (allà la coma i el salt de línia són text normal)
  let entreCometes = false;

  for (let i = 0; i < text.length; i += 1) {
    const caracter = text[i];

    if (entreCometes) {
      if (caracter === '"' && text[i + 1] === '"') {
        // Dues cometes seguides dins d'un camp = una cometa literal
        camp += '"';
        i += 1;
      } else if (caracter === '"') {
        // Una sola cometa tanca el camp
        entreCometes = false;
      } else if (caracter === "\r") {
        // Salt de línia dins del camp: es guarda sempre com a "\n"
        if (text[i + 1] === "\n") {
          i += 1;
        }
        camp += "\n";
      } else {
        camp += caracter;
      }
    } else if (caracter === '"' && camp.length === 0) {
      // Una cometa només obre un camp si és el primer caràcter del camp
      entreCometes = true;
    } else if (caracter === ",") {
      // Fi de camp
      fila.push(camp);
      camp = "";
    } else if (caracter === "\r" || caracter === "\n") {
      //  es salta el "\n" per no comptar dues files
      if (caracter === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      fila.push(camp);
      // Només es guarda la fila si té alguna cosa escrita (ignora línies en blanc)
      if (fila.some((valor) => valor.trim() !== "")) {
        files.push(fila);
      }
      fila = [];
      camp = "";
    } else {
      camp += caracter;
    }
  }

  if (entreCometes) {
    throw new Error("hi ha un camp entre cometes que no està tancat.");
  }

  // L'última fila no acaba amb salt de línia, així que s'ha de tancar aquí
  fila.push(camp);
  if (fila.some((valor) => valor.trim() !== "")) {
    files.push(fila);
  }

  return files;
}


/*Interpretació de les dades  */

// Busca a la capçalera en quina posició està cada columna necessària.
function trobaIndexosColumnes(capcaleres) {
  const capcaleresNormalitzades = capcaleres.map(normalitzaNomColumna);
  const indexos = {};
  const mancants = [];

  Object.entries(columnesNecessaries).forEach(([propietat, alternatives]) => {
    // Per a cada nom alternatiu es busca la seva posició, i es queda el primer que existeixi
    const index = alternatives
      .map(normalitzaNomColumna)
      .map((nom) => capcaleresNormalitzades.indexOf(nom))
      .find((posicio) => posicio !== -1);

    if (index === undefined) {
      // Es guarda el nom principal de la columna per mostrar-lo a l'error
      mancants.push(alternatives[0]);
    } else {
      indexos[propietat] = index;
    }
  });

  // Es llisten totes les que falten d'un cop, en lloc de parar a la primera
  if (mancants.length > 0) {
    throw new Error(`falten les columnes obligatòries: ${mancants.join(", ")}.`);
  }

  return indexos;
}

// Converteix un text en nombre enter. Retorna null si no és un enter vàlid
function enterDesDeCamp(valor) {
  // «?? ""» evita errors si el valor és undefined o null
  const valorNet = String(valor ?? "").trim();
  if (!/^-?\d+$/.test(valorNet)) {
    return null;
  }

  const numero = Number.parseInt(valorNet, 10);
  return Number.isInteger(numero) ? numero : null;
}

// Converteix una fila del CSV en un objecte net i comprova que les dades tinguin sentit.
function transformaRegistre(fila, indexos) {
  // Agafa el text d'una propietat segons la seva columna (buit si no existeix)
  const valor = (propietat) => String(fila[indexos[propietat]] ?? "").trim();
  const any = enterDesDeCamp(valor("any"));
  const mes = enterDesDeCamp(valor("mes"));
  const diaMes = enterDesDeCamp(valor("diaMes"));
  const hora = enterDesDeCamp(valor("hora"));
  const nDist = enterDesDeCamp(valor("nDist"));

  // Rangs vàlids
  if (
    any === null ||
    any < 1000 ||
    mes === null ||
    mes < 1 ||
    mes > 12 ||
    diaMes === null ||
    diaMes < 1 ||
    diaMes > 31 ||
    hora === null ||
    hora < 0 ||
    hora > 23 ||
    nDist === null ||
    (nDist !== -1 && (nDist < 1 || nDist > 10))
  ) {
    return null;
  }

  // L'any no es guarda al registre: només serveix per validar i per a l'indicador.
  return {
    diaSet: valor("diaSet"),
    mes,
    nomMes: valor("nomMes"),
    diaMes,
    hora,
    descAcc: valor("descAcc"),
    districte: valor("districte"),
    nDist,
    barri: valor("barri")
  };
}

// Funció principal: transforma el text del CSV en la taula global «obj», actualitza l'any i mostra el missatge d'estat.
function generaObj(contingut, nomFitxer = "") {
  const files = parseCSV(contingut);
  if (files.length < 2) {
    throw new Error("el CSV ha de contenir una capçalera i almenys un registre.");
  }

  // La primera fila és la capçalera
  const indexos = trobaIndexosColumnes(files[0]);
  const registres = [];
  // Un Set no repeteix valors: serveix per recollir els anys diferents
  const anys = new Set();
  let registresOmesos = 0;

  // slice(1) salta la capçalera i recorre només les dades
  files.slice(1).forEach((fila) => {
    const registre = transformaRegistre(fila, indexos);
    if (registre) {
      registres.push(registre);
      anys.add(String(fila[indexos.any] ?? "").trim());
    } else {
      registresOmesos += 1;
    }
  });

  if (registres.length === 0) {
    throw new Error("no s'ha trobat cap registre vàlid.");
  }

  obj = registres;
  // Els anys es guarden com a text; amb anys de 4 xifres l'ordre alfabètic és correcte
  const llistaAnys = [...anys].filter(Boolean).sort();
  const textAny = llistaAnys.length === 1
    ? llistaAnys[0]
    : llistaAnys.join(", ");

  mostraAny(textAny || "No disponible");

  // Missatge opcional amb singular o plural segons quants registres s'han omès
  const avísRegistres = registresOmesos > 0
    ? ` S'han omès ${registresOmesos} registre${registresOmesos === 1 ? "" : "s"} buit${registresOmesos === 1 ? "" : "s"} o invàlid${registresOmesos === 1 ? "" : "s"}.`
    : "";
  const fitxer = nomFitxer ? ` de «${nomFitxer}»` : "";
  mostraEstat(
    `S'han carregat ${registres.length} registres${fitxer}.${avísRegistres}`,
    "correcte"
  );

  return obj;
}

// Punt d'entrada
document.getElementById("file-input").addEventListener("change", readSingleFile);

// Només construeix el desplegable: no reacciona encara a l'elecció de l'usuari

function creaFormulari() {
  const resultats = document.getElementById("resultats");
  resultats.replaceChildren();

  // Si no s'ha carregat cap fitxer, no hi ha districtes per mostrar
  if (!Array.isArray(obj) || obj.length === 0) {
    const missatge = document.createElement("p");
    missatge.className = "estat-buit";
    missatge.textContent =
      "Carrega primer un fitxer CSV per poder seleccionar un districte.";
    resultats.appendChild(missatge);
    return;
  }

  // Només es guarda la primera vegada que apareix cada codi, així no hi ha districtes repetits al selector.
  const districtes = new Map();
  obj.forEach((accident) => {
    if (!districtes.has(accident.nDist)) {
      districtes.set(accident.nDist, accident.districte);
    }
  });

  if (districtes.size === 0) {
    const missatge = document.createElement("p");
    missatge.textContent =
      "No s'han trobat districtes als registres carregats.";
    resultats.appendChild(missatge);
    return;
  }

  const formulari = document.createElement("form");
  formulari.name = "formulari";

  // htmlFor enllaça l'etiqueta amb el selector (accessibilitat: en clicar-la s'enfoca el camp)
  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = "districtes";
  etiqueta.textContent = "Selecciona un districte";

  const selector = document.createElement("select");
  selector.name = "districtes";
  selector.id = "districtes";

  // S'ordenen les opcions pel codi de districte (el -1 queda el primer)
  [...districtes.entries()]
    .sort(([primer], [segon]) => primer - segon)
    .forEach(([numero, nom]) => {
      const opcio = document.createElement("option");
      // El valor de l'opció és el NOM del districte (no el codi)
      opcio.value = nom;
      // Text visible: el -1 és el districte desconegut i es marca de forma explícita
      opcio.textContent = numero === -1
        ? `${nom || "Districte desconegut"} (-1)`
        : nom || `Districte ${numero}`;
      selector.appendChild(opcio);
    });

  formulari.append(etiqueta, selector);
  resultats.appendChild(formulari);
}