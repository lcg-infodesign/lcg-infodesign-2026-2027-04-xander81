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
function cell(numRiga, colonna) {
  try {
    let value = myTable.getString(numRiga, colonna);
    return value === null || value === undefined ? "" : String(value).trim();
  } catch (err) {
    return "";
  }
}

// 5279.5 -> "5,279.5"
function formatNumber(value) {
  let n = Number(value);
  if (value === "" || isNaN(n)) return "not available";
  return n.toLocaleString("en-US");
}

function textOrNA(value) {
  return value !== "" ? value : "not available";
}

async function setup() {
  noCanvas();

  // nome del pilota dall'indirizzo della pagina
  let params = new URLSearchParams(window.location.search);
  let driverName = params.get("driver");

  if (!driverName) {
    select("#shortName").html("No driver selected");
    select("#message").html("Go back to the chart and click a bar.");
    return;
  }

  select("#shortName").html(driverName);
  document.title = driverName + " - F1 driver details";

  select("#message").html("Loading data...");
  console.log("driver.js: setup avviato per", driverName);

  try {
    // in p5 v2 loadTable restituisce una Promise: serve await
    // se non risponde entro 5 secondi mostro un errore invece di restare bloccato
    let timeout = new Promise(function (resolve, reject) {
      setTimeout(function () { reject(new Error("no answer after 5 seconds")); }, 5000);
    });
    myTable = await Promise.race([loadTable("assets/data.csv", ",", "header"), timeout]);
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

  if (!found) {
    select("#message").html("This driver was not found in assets/data.csv.");
  }
}