export const maks_energia: number = 13
export const pokoje: string[] = [
    "Cele",
    "Magazyn",
    "Lobby",
    "Ściany budynku",
    "Plaża",
    "Nieznane pomieszczenie"
]

export interface Stan {
    pokoj: number,
    energia: number,
    karta: boolean,
    kluczyki: boolean,
    bron: boolean,
    lostFight: boolean,
    didFightOccur: boolean,
    koniec: boolean,
    wygrana: boolean
}
export type Kierunek = "prawo" | "lewo";
export type Akcja = "karta" | "sekret" | "kluczyki" | "ucieczka";

export const stanPoczatkowy: Stan = {
    pokoj: 1,
    energia: maks_energia,
    karta: false,
    kluczyki: false,
    bron: false,
    lostFight: false,
    didFightOccur: false,
    koniec: false,
    wygrana: false
}