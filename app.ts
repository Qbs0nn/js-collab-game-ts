import { maks_energia, pokoje, stanPoczatkowy, Stan, Kierunek, Akcja, TypWiadomosci } from "./engine.js"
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
    if (gra.wygrana) {
        gra.koniec = true
        pisz("Wygrana! Odpłynąłeś motorówką z wyspy JOT.E", "dobrze")
    } else if (gra.lostFight) {
        gra.koniec = true
        pisz("Przegrałeś walkę i wracasz do celi. Koniec gry.", "zle")
    } else if (gra.energia <= 0) {
        gra.koniec = true
        pisz("Zużyłeś całą siłę i padasz z nóg. Porażka.", "zle")
    }
    odswiez()
}

async function walka() {
    const signal = gameController?.signal
    if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
    trwaWalka = true
    pisz("Coś jest nie tak...", "walka")
    await czekaj(1500)
    if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
    pisz("Epsztojka pojawia się przed tobą i zasłania drogę do motorówki! Musicie walczyć.", "walka")
    await czekaj(1500)
    if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre

    let wynik = "Masz broń! Epsztojka na jej widok ucieka, droga wolna."
    if (!gra.bron) {
        pisz("Nie masz broni... szanse na wygraną to tylko 25%.", "walka")
        await czekaj(1500)
        if(signal?.aborted) return // nie rozpoczyna walki jezeli zaczeto nowa gre
        gra.lostFight = Math.random() >= 0.25
        wynik = gra.lostFight ? "Epsztojka cię pokonał..." : "Udało się! Szybko, uciekaj!"
    }
    gra.didFightOccur = true
    trwaWalka = false
    gra.koniec = gra.lostFight
    pisz(wynik, gra.lostFight ? "zle" : "dobrze")
}

export async function rozejrzyj() {
    switch (gra.pokoj) {
        case 1: pisz("W celi nie ma nic ciekawego."); break
        case 2: pisz(gra.karta ? "Karta już zabrana. Może coś jeszcze tu leży?" : "Na biurku leży karta."); break
        case 3: pisz(gra.kluczyki ? "Kluczyki już zabrane." : "Na półce leżą kluczyki."); break
        case 4:
            if (!gra.karta) {
                pisz("Bez karty nie przejdziesz przez ściany budynku. Wracasz.", "zle")
                gra.pokoj = 3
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
    if (gra.koniec || trwaWalka || wykonujeAkcje) return // cos ciagle chyba je po 2, a nie 1 energii podczas posiadania bronii.

    wykonujeAkcje = true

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
        if (!gra.koniec) {
            await rozejrzyj()
        }
    } finally {
        wykonujeAkcje = false
    }
}
export function akcja(co: Akcja) {
    if (gra.koniec || trwaWalka || wykonujeAkcje) return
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
        gra.wygrana = true
    }
    zakonczTure()
}

export const exportJSON = () => JSON.stringify(gra)

export function importJSON(text: string): boolean {
    let d: any
    try { d = JSON.parse(text) } catch { return false }
    if (!d || typeof d !== "object") return false
    if (!Number.isInteger(d.pokoj) || d.pokoj < 1 || d.pokoj > 5) return false
    if (!Number.isInteger(d.energia) || d.energia < 0 || d.energia > maks_energia) return false
    const pola = ["karta", "kluczyki", "bron", "lostFight", "didFightOccur", "koniec", "wygrana"] as const
    if (pola.some(p => typeof d[p] !== "boolean")) return false
    gra = { pokoj: d.pokoj, energia: d.energia, ...Object.fromEntries(pola.map(p => [p, d[p]])) } as Stan
    return true
}
