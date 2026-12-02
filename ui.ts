import {
    gra,
    trwaWalka,
    start,
    idz,
    akcja,
    rozejrzyj,
    ustawPisz,
    nazwaPokoju,
    importJSON, 
    exportJSON,
    pisz
} from "./app.js"
import { maks_energia, Akcja, TypWiadomosci } from "./dane.js"

// aliasy 
const $ = (id: string) => document.getElementById(id)! // alias zeby nie pisac co chwile getElement...
const log = $("log")
const wiadomosc = $("wiadomosc")

// opisy pokoi. 
const opisy = [
    "Zamknięta cela.",
    "Stary magazyn. Na biurku może leżeć karta, a w kątach coś więcej.",
    "Lobby budynku. Gdzieś tutaj powinny być kluczyki do motorówki.",
    "Ściany budynku. Bez karty nie przejdziesz, a za nimi ktoś czeka...",
    "Plaża. Motorówka stoi przy brzegu."
]
function widocznosc(id: string, pokaz: boolean) {
    $(id).hidden = !pokaz
}
export function odswiez() {
    $("pokoj").textContent = nazwaPokoju(gra.pokoj)
    $("opis").textContent = opisy[gra.pokoj - 1]
    $("energia").textContent = `${gra.energia} / ${maks_energia}`
    const procent = Math.max(0, Math.min(100, (gra.energia / maks_energia) * 100))
    $("pasek").style.width = `${procent}%`
    document.querySelectorAll<HTMLElement>("#mapa li").forEach((li, i) => {
        li.classList.toggle("tu", i + 1 === gra.pokoj)
        li.classList.toggle("bylo", i + 1 < gra.pokoj)
    })
    document.querySelectorAll<HTMLElement>("#plecak li").forEach(li => {
        const przedmiot = li.dataset.p as "karta" | "kluczyki" | "bron"
        li.classList.toggle("ma", Boolean(gra[przedmiot]))
    })
    widocznosc("przod", gra.pokoj !== 5)
    widocznosc("tyl", gra.pokoj !== 1)

    document.querySelectorAll<HTMLButtonElement>("[data-akcja]").forEach(b => {
        const akcja = b.dataset.akcja
        let pokaz = false
        switch (akcja) {
            case "karta":
                pokaz = gra.pokoj === 2 && !gra.karta
                break
            case "sekret":
                pokaz = gra.pokoj === 2 && !gra.bron
                break
            case "kluczyki":
                pokaz = gra.pokoj === 3 && !gra.kluczyki
                break
            case "ucieczka":
                pokaz = gra.pokoj === 5 && gra.kluczyki
                break
        }
        b.hidden = !pokaz
    })
    document.querySelectorAll<HTMLButtonElement>(".przyciski button:not(#restart)").forEach(b => {
        b.disabled = gra.statusGry !== "trwa"
    })
}
ustawPisz((tekst: string, typ: TypWiadomosci = "info") => {
    const wpis = document.createElement("li")

    wpis.textContent = tekst
    wpis.className = typ

    log.prepend(wpis)

    wiadomosc.textContent = tekst
    wiadomosc.className = typ

    void wiadomosc.offsetWidth
    wiadomosc.classList.add("nowa")
})

$("przod").onclick = () => idz("przod")
$("tyl").onclick = () => idz("tyl")
$("rozejrzyj").onclick = () => rozejrzyj()
document.querySelectorAll<HTMLButtonElement>("[data-akcja]").forEach(b => {
    b.onclick = () => akcja(b.dataset.akcja as Akcja)
})

$("restart").onclick = () => {
    log.replaceChildren()
    start()
    odswiez()
}

const zapisTekst = $("zapisTekst") as HTMLTextAreaElement
$("eksportuj").onclick = () => {
    zapisTekst.value = exportJSON()
}
$("importuj").onclick = () => {
    if (!importJSON(zapisTekst.value)) {
        pisz("Nieprawidlowy JSON.", "zle")
        return
    }
    log.replaceChildren()
    pisz("Wczytano zapis.")
    odswiez()
}

start()
odswiez()