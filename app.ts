import { maks_energia, pokoje, stanPoczatkowy, Stan, Kierunek, Akcja } from "./engine.js"
let gra : Stan = { ...stanPoczatkowy }

function start(): void {
    gra = { ...stanPoczatkowy }
    console.log("Witamy w ucieczka z wyspy! Masz na to 13 energii.")
    pomoc()
}

function zakonczTure(): void {
    gra.energia -= 1
    if(gra.lostFight) {
        gra.koniec = true
        console.log("Przegrałeś walkę! Zrestartuj grę przy użyciu komendy start() aby spróbować jeszcze raz.")
        return
    }
    if(gra.wygrana) {
        console.log("Wygrana! Odpłynąłeś motorówką z wyspy JOT.E")
        gra.koniec = true
        return
    }
    else if(gra.energia === 0) {
        gra.koniec = true
        console.log("Zużyłeś całą swoją siłe i padasz z nóg. Porażka. Zrestartuj grę przy użyciu komendy start() aby spróbować jeszcze raz.")
        return
    }
    else if(gra.energia > 0 && !gra.lostFight && !gra.koniec) {
        console.log(`Pozostała energia: ${gra.energia}`)
        return
    }
}

function nazwaPokoju(numer: number): string {
    switch (numer) {
        case 1:
            return pokoje[0];
        case 2:
            return pokoje[1];
        case 3:
            return pokoje[2];
        case 4:
            return pokoje[3];
        default:
            return pokoje[4];
    }
}

function pomoc(): void {
  console.log("Dostępne komendy: ")
  console.log('1. start() -> rozpoczyna na nowo rozgrywke')
  console.log('2. pomoc() -> wyświetla na nowo dostępne komendy i ważne zasady')
  console.log('3. statusGry() -> wyświetla status rozgrywki')
  console.log('4. mapa() -> Wyświetla spis pokoi oraz pokój, w którym obecnie jesteś')
  console.log('5. rozejrzyj() -> Wyświetla informacje o pokoju, w którym obecnie jesteś')
  console.log('6. idz("prawo"), idz("lewo") -> Wykonuje akcje ruchu i kończy ture')
  console.log('7. stanEnergii() -> Wyswietla graficznie aktualny stan energii.')
  console.log('8. akcja("karta"), akcja("sekret"), akcja("kluczyki"), akcja("ucieczka") -> Wykonuje interakcje')
  console.log(`W tej wersji gry zle wykonany ruch rowniez zuzywa energie!! Naprzemienne ruchy lewo, prawo, lewo, prawo postepuja gre do przodu.`);
  console.log(`[] -> pozostała energia, {} -> zużyta energia`);
}

function stanEnergii(): void {
    let en: string = '[]'.repeat(gra.energia)
    let depleted: string = '{}'.repeat(maks_energia - gra.energia)
    console.log(`Pasek energii: ${en}${depleted}`)
}

function statusGry(): void {
    console.log(`Aktualny stan gry: 
        Pokój: ${nazwaPokoju(gra.pokoj)}
        Pozostała energia: ${gra.energia}
        Posiadane przedmioty: ${gra.karta ? 'karta' : ''} ${gra.kluczyki ? 'kluczyki do motorówki' : ''} ${gra.bron ? 'broń' : ''}
        Stan gry: ${gra.koniec ? 'Gra zakonczona' : 'Gra w trakcie'}`)
}

function mapa(): void {
    pokoje.forEach((pokoj, index) => {
        console.log(`${pokoj} ${index+1 == gra.pokoj ? '--> Aktualny pokój' : ""}`)
    })
    console.log("Dla parzystych pokoi ruch w lewo cofa, a ruch w prawo posuwa do przodu. Naprzemiennie wykonuj akcje aby iść do przodu.")
}

function obsluzSciane(): void {
    if(!gra.karta) {
        console.log("Potrzebna jest ci karta, aby dostać się do poziomu: Ściany budynku")
        gra.pokoj -= 1
        return
    }
    
    if(gra.didFightOccur) {
        console.log("Jesteś już blisko plaży, przypomnij sobie czy na pewno posiadasz kartę, aby się na nią dostać... Przydadzą się rownież kluczyki do motorówki")
        return
    }

    console.log("Coś jest nie tak...")
    setTimeout(() => {
        console.log("Epsztojka pojawia się przed tobą, zasłania ci drogę do motorówki... musicie walczyć");

        setTimeout(() => {
            if (gra.bron) {
                console.log("Posiadałeś broń! Epe na jej widok uciekł, a dla ciebie droga jest wolna!");
                gra.didFightOccur = true;
                zakonczTure();
                return;
            }

            console.log("Twoje szanse na sukces wynoszą 25%...");

            const num = Math.floor(Math.random() * 100) + 1;

            setTimeout(() => {
                if (num >= 75) {
                    console.log("Udało się! Szybko, masz czas aby uciec!!!");
                    gra.didFightOccur = true;
                } else {
                    console.log("...Przegrałeś pojedynek... Trafiasz spowrotem do celi.");
                    gra.lostFight = true;
                }

                zakonczTure();
            }, 1000);
        }, 1000);
    }, 1500);
}

function rozejrzyj(): void {
    switch (gra.pokoj) {
        case 1:
            console.log("W tym pokoju nie ma przedmiotów")
            return
        case 2:
            console.log(gra.karta ? "Karta została już zebrana" : "Karta leży na biurku")
            return
        case 3:
            console.log(gra.kluczyki ? "Kluczyki zostały już zabrane" : "Kluczyki leżą na półce")
            return
        case 4:
            obsluzSciane()
            return
        case 5:
            console.log(gra.kluczyki ? "Możesz uciec z wyspy, użyj akcja('ucieczka')!" : "Aby uciec, potrzebujesz kluczyków")
            return
        default:
            console.log("Nieznane pomieszczenie")
    }
}

function idz(kierunek: Kierunek): void {
    if(gra.energia == 0) return
    if(gra.koniec) console.log("Gra już została zakończona. Brak możliwości wykonania ruchy")
    switch(kierunek) {
        case "prawo":
            if(gra.pokoj % 2 === 0 && gra.pokoj < 5)
                gra.pokoj += 1
            else if(gra.pokoj % 2 === 1)
                gra.pokoj -= 1

            if(gra.pokoj == 0) {
                console.log("Napotkałeś ścianę!")
                gra.pokoj = 1
            }
            zakonczTure()
            break
        case "lewo":
            if(gra.pokoj % 2 === 1 && gra.pokoj <= 5)
                gra.pokoj += 1
            else if(gra.pokoj % 2 === 0)
                gra.pokoj -= 1

            if(gra.pokoj == 0) {
                console.log("Napotkałeś ścianę!")
                gra.pokoj = 1
            }
            if(gra.pokoj == 6) {
                console.log("Nie zagłębiaj się w wyspę... Idziesz w złym kierunku")
                gra.pokoj = 5
            }
            zakonczTure()
            break
        default:
            console.log("Nieznany kierunek")
            break
    }
    if(gra.pokoj===0) return
    rozejrzyj()
}

function akcja(akcja: Akcja): void {
    if(gra.koniec) {
        console.log("Gra została już zakończona. Brak możliwości wykonania akcji.")
        return
    }

    switch(akcja) {
        case "karta":
            if(!gra.karta && gra.pokoj == 2) {
                console.log("Podniesiono kartę! Czujesz, że coś tutaj jeszcze jest...")
                zakonczTure()
                if(!gra.koniec) gra.karta = true
            } else if(gra.karta && gra.pokoj == 2) {
                console.log("Podniesiono już kartę.")
            } else if(gra.pokoj != 2) {
                console.log("Akcja wykonana w niewłaściwym pokoju")
            }
            break
            
        case "kluczyki":
            if (!gra.kluczyki && gra.pokoj == 3) {
                console.log("Podniesiono kluczyki!");
                zakonczTure();
                if (!gra.koniec) gra.kluczyki = true;
            } else if (gra.kluczyki && gra.pokoj == 3) {
                console.log("Podniesiono juz kluczyki");
            } else if (gra.pokoj != 3) {
                console.log("Akcja wykonana w niewlasciwym pokokju");
            }
            break;

        case "ucieczka":
            if (gra.kluczyki && gra.pokoj == 5) {
                gra.wygrana = true
                gra.koniec = true
                zakonczTure()
            } else if (gra.pokoj != 5) {
                console.log("Akcja wykonana w niewlasciwym pokokju");
            } else {
                console.log("Do ucieczki potrzebujesz kluczyków");
            }
            break;

        case "sekret":
            if(gra.pokoj == 2 && !gra.bron) {
                let num = Math.floor(Math.random() * (100 - 1) + 1)
                if(num > 80) {
                console.log("Znalazles sekretna bron na epsztojke!")
                gra.bron = true
                }
                else
                console.log("Nic nie znalazles... ale możesz szukać dalej!")
                zakonczTure()
            } else if(gra.pokoj == 2 && gra.bron) {
                console.log("Znalazłeś już broń! Nie ma tutaj już innych przedmiotów")
            } else console.log("Akcja wykonana w złym pokoju")
            break;

        default:
            console.log("Nieznany przedmiot");
            break;
    }
}

function exportJSON(): string {
    const jsonString: string  = JSON.stringify(gra)
    return jsonString
}

function importJSON(text: string): boolean {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new Error("Złe dane do importu")
    }

    if(data === null || typeof data !== "object") 
        return false

    const d = data as Record<string, unknown>
    if(!Number.isInteger(d.pokoj) || (d.pokoj as number) < 1 || (d.pokoj as number) > 5) return false
    if(!Number.isInteger(d.energia) || (d.energia as number) > maks_energia || (d.energia as number) < 0) return false

    const booleanFields: (keyof Stan)[] = [ "karta", "kluczyki", "bron", "lostFight", "didFightOccur", "koniec", "wygrana" ]
    for(const field of booleanFields) {
        if(typeof d[field] !== "boolean") return false
    }

    gra = {
        pokoj: d.pokoj as number,
        energia: d.energia as number,
        karta: d.karta as boolean,
        kluczyki: d.kluczyki as boolean,
        bron: d.bron as boolean,
        lostFight: d.lostFight as boolean,
        didFightOccur: d.didFightOccur as boolean,
        koniec: d.koniec as boolean,
        wygrana: d.wygrana as boolean
    };
    return true;
}

Object.assign(globalThis, {
    start,
    pomoc,
    statusGry,
    mapa,
    rozejrzyj,
    idz,
    stanEnergii,
    akcja,
    exportJSON,
    importJSON
});

start()