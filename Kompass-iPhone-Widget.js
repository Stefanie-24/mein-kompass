// ===========================================================
//  KOMPASS · iPhone Home-Screen-Widget  (für die App "Scriptable")
//  Zeigt deine nächsten Termine aus deinem öffentlichen
//  Google-Kalender. Tippen öffnet deinen Kompass.
// ===========================================================
//  EINRICHTEN (einmalig):
//  1. App "Scriptable" aus dem App Store laden.
//  2. In Scriptable auf  +  (neues Skript) tippen, diesen
//     ganzen Text einfügen.
//  3. Unten die 3 Zeilen bei EINSTELLUNGEN ausfüllen
//     (API-Schlüssel + Kalender-ID = dieselben wie im Kompass).
//  4. Skript oben benennen (z. B. "Kompass").
//  5. Home-Screen → lange drücken → + → "Scriptable" → Widget
//     wählen (mittel) → Widget antippen → Script = "Kompass".
// ===========================================================

// ----------------- EINSTELLUNGEN -----------------
const KOMPASS_URL = "https://stefanie-24.github.io/";
const API_KEY     = "";   // dein Google-API-Schlüssel (wie im Kompass)
const CALENDAR_ID = "";   // deine Kalender-ID, z. B. "name@gmail.com"
const MAX_EVENTS  = 4;    // wie viele Termine anzeigen
// -------------------------------------------------

// Farben (dein Creme / Marineblau)
const CREME   = new Color("#F4EEE0");
const SURFACE = new Color("#FCF8F0");
const NAVY    = new Color("#1F3A5F");
const MUTED   = new Color("#5E6E86");
const DIM     = new Color("#9AA6B6");
const GOLD    = new Color("#9A7020");

function pad(n){ return (n < 10 ? "0" : "") + n; }
function fmtDate(d){ return pad(d.getDate()) + "." + pad(d.getMonth()+1) + "."; }
function fmtTime(d){ return pad(d.getHours()) + ":" + pad(d.getMinutes()); }

async function loadEvents(){
  if(!API_KEY || !CALENDAR_ID) return null;
  const now = new Date().toISOString();
  const url = "https://www.googleapis.com/calendar/v3/calendars/"
    + encodeURIComponent(CALENDAR_ID)
    + "/events?key=" + encodeURIComponent(API_KEY)
    + "&timeMin=" + encodeURIComponent(now)
    + "&singleEvents=true&orderBy=startTime&maxResults=" + MAX_EVENTS;
  try{
    const r = new Request(url);
    const j = await r.loadJSON();
    if(!j || !j.items) return [];
    return j.items.map(ev => {
      const raw = ev.start && (ev.start.dateTime || ev.start.date);
      const d = raw ? new Date(raw) : new Date();
      const allday = ev.start && !ev.start.dateTime;
      return { date: d, allday, title: ev.summary || "(ohne Titel)" };
    });
  }catch(e){ return "ERR"; }
}

function header(w){
  const top = w.addStack();
  top.centerAlignContent();
  const brand = top.addText("KOMPASS");
  brand.textColor = NAVY;
  brand.font = Font.heavySystemFont(13);
  top.addSpacer();
  const now = new Date();
  const wd = ["So","Mo","Di","Mi","Do","Fr","Sa"][now.getDay()];
  const dt = top.addText(wd + " " + fmtDate(now));
  dt.textColor = GOLD;
  dt.font = Font.mediumSystemFont(11);
  w.addSpacer(4);
  const line = w.addStack();
  line.addSpacer();
}

async function build(){
  const w = new ListWidget();
  w.backgroundColor = CREME;
  w.setPadding(16, 16, 16, 16);
  w.url = KOMPASS_URL;

  header(w);
  w.addSpacer(6);

  const events = await loadEvents();

  if(events === null){
    const t = w.addText("Richte oben API-Schlüssel + Kalender-ID ein, dann erscheinen hier deine Termine.");
    t.textColor = MUTED; t.font = Font.systemFont(12); t.lineLimit = 4;
    w.addSpacer();
    const tap = w.addText("Tippen öffnet deinen Kompass →");
    tap.textColor = DIM; tap.font = Font.systemFont(10);
    return w;
  }
  if(events === "ERR"){
    const t = w.addText("Kalender gerade nicht erreichbar.");
    t.textColor = MUTED; t.font = Font.systemFont(12);
    w.addSpacer();
    const tap = w.addText("Tippen öffnet deinen Kompass →");
    tap.textColor = DIM; tap.font = Font.systemFont(10);
    return w;
  }

  const lbl = w.addText("NÄCHSTE TERMINE");
  lbl.textColor = DIM; lbl.font = Font.semiboldSystemFont(9);
  w.addSpacer(5);

  if(events.length === 0){
    const t = w.addText("Keine anstehenden Termine. Ein bisschen Luft tut auch gut.");
    t.textColor = MUTED; t.font = Font.systemFont(12); t.lineLimit = 3;
  } else {
    events.forEach((ev, i) => {
      if(i > 0) w.addSpacer(5);
      const row = w.addStack();
      row.centerAlignContent();
      const d = row.addText(fmtDate(ev.date));
      d.textColor = NAVY; d.font = Font.semiboldSystemFont(12);
      row.addSpacer(8);
      const title = row.addText(ev.title);
      title.textColor = NAVY; title.font = Font.systemFont(12); title.lineLimit = 1;
      row.addSpacer();
      if(!ev.allday){
        const tm = row.addText(fmtTime(ev.date));
        tm.textColor = MUTED; tm.font = Font.systemFont(11);
      }
    });
  }

  w.addSpacer();
  const foot = w.addText("Tippen öffnet deinen Kompass →");
  foot.textColor = DIM; foot.font = Font.systemFont(9);
  return w;
}

const widget = await build();
if(config.runsInWidget){
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
