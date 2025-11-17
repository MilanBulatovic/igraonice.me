// Centralni fajl sa svim gradovima i delovima gradova (neighborhoods)
// Koristi se u filterima i formi za dodavanje igraonice

// Map of neighborhoods by city
export const neighborhoodsByCity = {
  "Podgorica": [
    "City kvart",
    "Stari aerodrom",
    "Zabjelo",
    "Blok 5",
    "Blok 6",
    "Zagorič",
    "Tološi",
    "Konik",
    "Donja Gorica",
    "Preko Morače",
  ],
  "Nikšić": [
    "Centar",
    "Ozrinići",
    "Straševina",
    "Dragova Luka",
    "Kličevo",
    "Rastoci",
    "Trebješka",
    "Kočani",
    "Vidrovan",
    "Donje Polje",
  ],
  "Budva": [
    "Centar",
    "Podkošljun",
    "Rozino",
    "Dubovica",
    "Bečići",
    "Boreti",
    "Gospoština",
    "Zavala",
    "Velji Vinogradi",
    "Pržno",
  ],
  "Bar": [
    "Topolica",
    "Šušanj",
    "Čelinica",
    "Bjeliši",
    "Polje",
    "Sutomore",
    "Utjeha",
    "Stari Bar",
    "Čanj",
    "Dobre Vode",
  ],
  "Herceg Novi": [
    "Igalo",
    "Topla",
    "Centar",
    "Meljine",
    "Savina",
    "Đenovići",
    "Baošići",
    "Kumbor",
    "Zelenika",
    "Sasovići",
  ],
  "Tivat": [
    "Donja Lastva",
    "Seljanovo",
    "Kalimanj",
    "Dumidran",
    "Mrčevac",
    "Krašići",
    "Gradiošnica",
    "Porto Montenegro",
  ],
  "Kotor": [
    "Stari grad",
    "Dobrota",
    "Muo",
    "Škaljari",
    "Risan",
    "Perast",
    "Ljuta",
    "Morinj",
  ],
  "Cetinje": [
    "Donje Polje",
    "Bajice",
    "Donji kraj",
    "Gruda",
    "Ćipur",
    "Humci",
  ],
  "Bijelo Polje": [
    "Nikoljac",
    "Rasadnik",
    "Loznice",
    "Nedakusi",
    "Tomasevo",
    "Ljesnica",
    "Zaton",
  ],
  "Berane": [
    "Centar",
    "Pešca",
    "Hareme",
    "Talum",
    "Lužac",
    "Dolac",
    "Beranselo",
  ],
  "Ulcinj": [
    "Centar",
    "Pristan",
    "Meraja",
    "Velika Plaža",
    "Pinješ",
    "Donji Štoj",
    "Kodre",
  ],
  "Rožaje": [
    "Centar",
    "Bandžovo Brdo",
    "Bukovica",
    "Bać",
    "Balotići",
  ],
  "Pljevlja": [
    "Centar",
    "Guke",
    "Moćevac",
    "Potpeće",
    "Komini",
  ],
  "Danilovgrad": [
    "Centar",
    "Lazine",
    "Orahovac",
    "Martinići",
    "Ćafa",
  ],
  "Mojkovac": [
    "Centar",
    "Donja Breza",
    "Podbišće",
    "Gornja Ržanica",
    "Polja",
  ],
  "Kolašin": [
    "Centar",
    "Breza",
    "Dulovine",
    "Lipovo",
    "Drijenak",
  ],
  "Žabljak": [
    "Centar",
    "Razvršje",
    "Pitomine",
    "Moticki Gaj",
    "Virak",
  ],
  "Plav": [
    "Centar",
    "Brezojevice",
    "Ćuljkovići",
    "Vojno Selo",
    "Prnjavor",
  ],
  "Gusinje": [
    "Centar",
    "Vusanje",
    "Dolja",
    "Grnčar",
    "Kruševo",
  ],
  "Petnjica": [
    "Centar",
    "Bor",
    "Tucanje",
    "Godočelje",
    "Azane",
  ],
  "Andrijevica": [
    "Centar",
    "Trepča",
    "Slatina",
    "Đulići",
    "Kralje",
  ],
  "Plužine": [
    "Centar",
    "Goransko",
    "Brezne",
    "Mratinje",
  ],
  "Šavnik": [
    "Centar",
    "Bijela",
    "Gradac",
    "Miloševići",
  ],
  "Tuzi / Zeta": [],
};

// Helper funkcija za dobijanje liste gradova iz objekta
export const getCities = () => Object.keys(neighborhoodsByCity);

// Helper funkcija za dobijanje gradova sa "all" opcijom (za filtere)
export const getCitiesWithAll = () => ["all", ...getCities()];

// Helper funkcija za dobijanje neighborhoods sa "all" opcijom (za filtere)
export const getNeighborhoodsWithAll = (city) => {
  if (!city || city === "all") {
    return ["all"];
  }
  const cityKey = city.replace(/, Montenegro$/, "");
  const neighborhoods = neighborhoodsByCity[cityKey] || [];
  return ["all", ...neighborhoods];
};

// Helper funkcija za dobijanje neighborhoods bez "all" opcije (za formu)
export const getNeighborhoods = (city) => {
  if (!city) {
    return [];
  }
  const cityKey = city;
  return neighborhoodsByCity[cityKey] || [];
};
