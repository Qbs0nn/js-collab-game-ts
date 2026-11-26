import { gra, trwaWalka, start, idz, akcja, rozejrzyj, ustawPisz, nazwaPokoju, TypWiadomosci } from "./app.js"
import { maks_energia, Akcja } from "./engine.js"

const $ = (id: string) => document.getElementById(id)!
const log = $("log")
const wiadomosc = $("wiadomosc")

const opisy = [
    "Zamknięta cela. Wyjście jest po lewej.",
    "Stary magazyn. Na biurku może leżeć karta, a w kątach coś więcej.",
    "Lobby budynku. Gdzieś tu powinny być kluczyki do motorówki.",
    "Ściany budynku. Bez karty nie przejdziesz, a za nimi ktoś czeka...",
    "Plaża. Motorówka stoi przy brzegu."
]

ustawPisz((tekst: string, typ: TypWiadomosci = "info") => {
    const wpis = document.createElement("li")
    wpis.textContent = tekst
    wpis.className = typ
    log.prepend(wpis)

    wiadomosc.textContent = tekst
    wiadomosc.className = typ
    void wiadomosc.offsetWidth // restart animacji
    wiadomosc.classList.add("nowa")
    odswiez()
})

function odswiez() {
    $("pokoj").textContent = nazwaPokoju(gra.pokoj)
    $("numer").textContent = `${gra.pokoj} / 5`
    $("opis").textContent = opisy[gra.pokoj - 1]
    $("energia").textContent = `${gra.energia} / ${maks_energia}`
    $("pasek").style.width = `${(gra.energia / maks_energia) * 100}%`

    document.querySelectorAll<HTMLElement>("#mapa li").forEach((li, i) => {
        li.classList.toggle("tu", i + 1 === gra.pokoj)
        li.classList.toggle("bylo", i + 1 < gra.pokoj)
    })
    document.querySelectorAll<HTMLElement>("#plecak li").forEach(li => {
        li.classList.toggle("ma", gra[li.dataset.p as "karta" | "kluczyki" | "bron"])
    })
    document.querySelectorAll<HTMLButtonElement>("button:not(#restart)").forEach(b => b.disabled = trwaWalka || gra.koniec)
}

$("lewo").onclick = () => idz("lewo")
$("prawo").onclick = () => idz("prawo")
$("rozejrzyj").onclick = () => rozejrzyj()
document.querySelectorAll<HTMLButtonElement>("[data-akcja]").forEach(b => {
    b.onclick = () => akcja(b.dataset.akcja as Akcja)
})
$("restart").onclick = () => {
    log.replaceChildren()
    start()
}

start()
