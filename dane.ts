// stale zmienne jakies
export const maks_energia: number = 13
export const pokoje: string[] = [
    "Cele",
    "Magazyn",
    "Lobby",
    "Ściany budynku",
    "Plaża",
]

// opisy pokoi. 
export const opisyPokoi = [
    "Zamknięta cela.",
    "Stary magazyn. Na biurku może leżeć karta, a w kątach coś więcej.",
    "Lobby budynku. Gdzieś tutaj powinny być kluczyki do motorówki.",
    "Ściany budynku. Bez karty nie przejdziesz, a za nimi ktoś czeka...",
    "Plaża. Motorówka stoi przy brzegu."
]

// typowanie stanu gierki
export interface Stan {
    pokoj: number,
    energia: number,
    karta: boolean,
    kluczyki: boolean,
    bron: boolean,
    didFightOccur: boolean,
    statusGry: StatusGry
}

// typy
export type Kierunek = "przod" | "tyl"
export type Akcja = "karta" | "sekret" | "kluczyki" | "ucieczka"
export type TypWiadomosci = "info" | "dobrze" | "zle" | "walka"
export type StatusGry = "trwa" | "wygrana" | "przegrana_walka" | "brak_energii"

// stan poczatkowy giereczki
export const stanPoczatkowy: Stan = {
    pokoj: 1,
    energia: maks_energia,
    karta: false,
    kluczyki: false,
    bron: false,
    didFightOccur: false,
    statusGry: "trwa"
}