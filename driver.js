// pagina dettaglio pilota
// si apre cliccando una barra:

let myTable;

const teamColors = {
  "McLaren": "#FF8000",
  "Red Bull Racing": "#3671C6",
  "Mercedes": "#27F4D2",
  "Ferrari": "#E8002D",
  "Williams": "#64C4FF",
  "Aston Martin": "#229971",
  "Kick Sauber": "#52E252",
  "Racing Bulls": "#8E5CF7",
  "Haas": "#B6BABD",
  "Alpine": "#FF87BC"
};

// legge una cella; se la colonna non esiste o è vuota restituisce "" 
// altrimenti lo trasforma in codice e .trim() rimuove spazi extra all'inizio e alla fine
function cell(numRiga, colonna) {
  try {
    let value = myTable.getString(numRiga, colonna);
    return value === null || value === undefined ? "" : String(value).trim(); 
  } catch (err) {
    return ""; // se l lettura fallisce, restituisce "" invece di un crash, cell() darà sempre un testo
  }
}

// formattazione dei numeri
function formatNumber(value) {
  let n = Number(value); //converte il testo a un numero
  if (value === "" || isNaN(n)) return "not available"; //se è vuoto o non un numero reale (isNaN = "is Not a Number"), mostrerà "not available"
  return n.toLocaleString("en-US"); 
}

function textOrNA(value) {
  return value !== "" ? value : "not available"; //se il testo non è vuoto, restituisce un risultato, altrimenti "not available" vedi line 119 sketch.js
}

async function setup() { //sempre l'async, ricordatelo!
  noCanvas();

  // nome del pilota dall'indirizzo della pagina
  let params = new URLSearchParams(window.location.search); //aiuta alla lettura dell'URL 
  let driverName = params.get("driver"); //restituisce un pilota, un valore dato da mousePressed()

  if (!driverName) {
    select("#shortName").html("No driver selected"); //se non c'è un nome nell'URL, trova l'elemento HTML con id="shortName"
    select("#message").html("Go back to the chart and click a bar.");
    return; //mostra il nome come titolo nel card ma anche sul tab del browser
  }

  select("#shortName").html(driverName);
  document.title = driverName + " - F1 driver details";

  select("#message").html("Loading data...");
  console.log("driver.js: setup avviato per", driverName); //mostra "Loading data..." mentre si aspetta e stampa linee debug sulla console

  try {
    // in p5 v2 loadTable restituisce una Promise: serve await -- ficcatelo in testa!
    // se non risponde entro 5 secondi mostro un errore invece di restare bloccato
    let timeout = new Promise(function (resolve, reject) {
      setTimeout(function () { reject(new Error("no answer after 5 seconds")); }, 5000);
    });
    myTable = await Promise.race([loadTable("assets/data.csv", ",", "header"), timeout]); // fa si che ci sia una gara tra il file e il timer, se vince il file, carica, se vince il timer, errore.
    console.log("driver.js: righe caricate:", myTable.getRowCount());
  } catch (err) {
    console.error(err);
    select("#message").html("Could not load assets/data.csv (" + err.message + "). Check the file path and use Go Live.");
    return;
  }
  select("#message").html("");

  // cerco la riga del pilota
  let found = false;
  for (let numRiga = 0; numRiga < myTable.getRowCount(); numRiga++) {
    if (cell(numRiga, "Driver") !== driverName) continue;

    found = true;
    let team = cell(numRiga, "Team");

    select("#fullName").html(textOrNA(cell(numRiga, "Full Name")));
    select("#nationality").html(textOrNA(cell(numRiga, "Nationality")));
    select("#team").html(textOrNA(team));
    select("#seasonPoints").html(formatNumber(cell(numRiga, "Points")));
    select("#careerPoints").html(formatNumber(cell(numRiga, "Career points")));

    // colore del team (barra e bordo della card, vedi driver.css)
    document.documentElement.style.setProperty("--team", teamColors[team] || "#888888");
    break;
  }

  if (!found) { //nel caso che non si trova il pilota, restituisce questo.
    select("#message").html("This driver was not found in assets/data.csv.");
  }
}