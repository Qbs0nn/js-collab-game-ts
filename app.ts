import { maks_energia, pokoje, stanPoczatkowy } from "./dane.js"
import type { Stan, Kierunek, Akcja, TypWiadomosci } from "./dane.js"
import { odswiez } from './ui.js'
export let gra: Stan = { ...stanPoczatkowy }
export let trwaWalka = false

export let pisz = (tekst: string, typ: TypWiadomosci = "info"): void => console.log(tekst)
export function ustawPisz(f: typeof pisz) { pisz = f }

const czekaj = (ms: number) => new Promise(r => setTimeout(r, ms)) // funkcja do odczekania czasu, zeby nie spamic setTimeout()

let wykonujeAkcje = false
let gameController: AbortController | null = null

export function start(): void {
    gameController?.abort("Game reset")
    gameController = new AbortController() // Nowa gra utworzona w trakcie walki miala od razu przypisane zmienne didFightOccur itp. To powinno to naprawic.
    wykonujeAkcje = false
    gra = { ...stanPoczatkowy }
    trwaWalka = false
    pisz(`Ucieczka z wyspy. Masz ${maks_energia} energii.`)
}

export const nazwaPokoju = (nr: number) => pokoje[nr - 1] ?? pokoje[5]

function zakonczTure(koszt = 1): void {
    gra.energia -= koszt
    if (gra.statusGry === "wygrana") {
        pisz("Wygrana! Odpłynąłeś motorówką z wyspy JOT.E", "dobrze")
    } else if (gra.statusGry === "przegrana_walka") {
        pisz("Przegrałeś walkę i wracasz do celi. Koniec gry.", "zle")
    } else if (gra.energia <= 0) {
        gra.statusGry = "brak_energii"
        pisz("Zużyłeś całą siłę i padasz z nóg. Porażka.", "zle")
    }
    odswiez()
}

async function walka() {
    if(gra.statusGry !== "trwa" || trwaWalka) return
    const signal = gameController?.signal
    trwaWalka = true
    odswiez() // wylaczenie przyciskow w trakcie walki
    let wynik = "Masz broń! Epsztojka na jej widok ucieka, droga wolna."

    try {
    pisz("Coś jest nie tak...", "walka")
    await czekaj(1500)
    if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
    pisz("Epsztojka pojawia się przed tobą i zasłania drogę do motorówki! Musicie walczyć.", "walka")
    await czekaj(1500)
    if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
    if (!gra.bron) {
        pisz("Nie masz broni... szanse na wygraną to tylko 25%.", "walka")
        await czekaj(1500)
        if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
        gra.statusGry = Math.random() >= 0.25 ? "przegrana_walka" : gra.statusGry
        wynik = gra.statusGry === "przegrana_walka" ? "Epsztojka cię pokonał... Wracasz do celi. Koniec gry" : "Udało się! Szybko, uciekaj!"
    }

        gra.didFightOccur = true
        pisz(wynik, gra.statusGry === "przegrana_walka" ? "zle" : "dobrze")
    } finally {
        if(signal?.aborted) trwaWalka = false
        odswiez()
    }
}

export async function rozejrzyj() {
    if(gra.statusGry !== "trwa" || trwaWalka) return
    
    switch (gra.pokoj) {
        case 1: pisz("W celi nie ma nic ciekawego."); break
        case 2: pisz(gra.karta ? gra.bron ? "Nie ma już tutaj nic do podniesienia." : "Podniesiono już kartę. Może leży tu coś jeszcze?" : "Na biurku leży karta."); break
        case 3: pisz(gra.kluczyki ? "Kluczyki już zabrane." : "Na półce leżą kluczyki."); break
        case 4:
            if (!gra.karta) {
                pisz("Bez karty nie przejdziesz przez ściany budynku. Wracasz do Pokoju nr 3.", "zle")
                gra.pokoj = 3
                odswiez()
            } else if (!gra.didFightOccur) {
                await walka()
            } else {
                pisz("Plaża jest tuż obok.")
            }
            break
        case 5: pisz(gra.kluczyki ? "Motorówka czeka! Możesz uciekać." : "Do ucieczki potrzebujesz kluczyków.", gra.kluczyki ? "dobrze" : "zle"); break
    }
}

export async function idz(kierunek: Kierunek) {
    if(gra.statusGry !== "trwa" || trwaWalka) return
    try {
        const doPrzodu = kierunek === "przod"
        gra.pokoj += doPrzodu ? 1 : -1

        if (gra.pokoj < 1) {
            pisz("Napotkałeś ścianę!", "zle")
            gra.pokoj = 1
        } else if (gra.pokoj > 5) {
            pisz("Nie możesz iść dalej!", "zle")
            gra.pokoj = 5
        } else {
            pisz(`Jesteś w: ${nazwaPokoju(gra.pokoj)}`)
        }
        zakonczTure()
        if (gra.statusGry === "trwa") {
            await rozejrzyj()
        }
    } finally {}
}
export function akcja(co: Akcja) {
    if(gra.statusGry !== "trwa") return
    const tutaj = { karta: 2, sekret: 2, kluczyki: 3, ucieczka: 5 }[co]
    if (gra.pokoj !== tutaj) return pisz("Tej akcji nie zrobisz w tym pokoju.", "zle")

    if (co === "karta" || co === "kluczyki") {
        if (gra[co]) return pisz("To już masz.")
        gra[co] = true
        pisz(co === "karta" ? "Podniesiono kartę. Czujesz, że coś tu jeszcze jest..." : "Podniesiono kluczyki!", "dobrze")
    } else if (co === "sekret") {
        if (gra.bron) return pisz("Broń już znaleziona, nic więcej tu nie ma.")
        if (Math.random() < 0.2) {
            gra.bron = true
            pisz("Znalazłeś sekretną broń na Epsztojka", "dobrze")
        } else pisz("Nic nie znalazłeś... ale szukaj dalej.")
    } else {
        if (!gra.kluczyki) return pisz("Do ucieczki potrzebujesz kluczyków.", "zle")
        gra.statusGry = "wygrana"
    }
    zakonczTure()
}

export const exportJSON = () => JSON.stringify(gra)

export function importJSON(text: string): boolean {
    let d: unknown
    try { d = JSON.parse(text) } catch { return false }
    if (!d || typeof d !== "object") return false
    const o = d as Record<string, unknown>   // [1] tylko ta linijka jest nowa

    if (typeof o.pokoj !== "number" || !Number.isInteger(o.pokoj) || o.pokoj < 1 || o.pokoj > 5) return false
    if (typeof o.energia !== "number" || !Number.isInteger(o.energia) || o.energia < 0 || o.energia > maks_energia) return false

    const pola = ["karta", "kluczyki", "bron", "didFightOccur"] as const              // [2] aktualne pola
    if (pola.some(p => typeof o[p] !== "boolean")) return false

    const statusy = ["trwa", "wygrana", "przegrana_walka", "brak_energii"]           // [3] nowe pole
    if (typeof o.statusGry !== "string" || !statusy.includes(o.statusGry)) return false

    gameController?.abort("Wczytano zapis")   // [4] to samo co w start(), żeby trwająca walka nie pisała do wczytanej gry
    gameController = new AbortController()
    trwaWalka = false
    wykonujeAkcje = false

    gra = { pokoj: o.pokoj, energia: o.energia, statusGry: o.statusGry, ...Object.fromEntries(pola.map(p => [p, o[p]])) } as Stan
    return true
}