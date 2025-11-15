# Kako testirati Skeleton Loadere

## Metoda 1: Privremeno aktiviranje (Najlakše)

### Glavna stranica (page.jsx)
1. Otvori `src/app/page.jsx`
2. Pronađi liniju sa `const [isLoading, setIsLoading] = useState(false);`
3. Promeni na `useState(true)` - skeleton loaderi će se prikazati odmah
4. Ili otkomentariši `useEffect` blok ispod koji automatski testira za 3 sekunde

### Playroom Details stranica
1. Otvori `src/app/playroom/[id]/page.jsx`
2. Pronađi `const [isLoading, setIsLoading] = useState(false);`
3. Promeni na `useState(true)` ili otkomentariši `useEffect` blok

### Profile i Host stranice
- Ove stranice automatski prikazuju skeleton loadere dok se proverava autentifikacija
- Samo osveži stranicu dok nisi ulogovan ili dok se proverava sesija

## Metoda 2: Browser Dev Tools (Simulacija spore mreže)

1. Otvori Chrome DevTools (F12 ili Cmd+Option+I)
2. Idi na **Network** tab
3. U dropdown-u gde piše "No throttling", izaberi **Slow 3G** ili **Fast 3G**
4. Osveži stranicu - skeleton loaderi će se prikazati dok se podaci učitavaju

## Metoda 3: Privremeni delay u kodu

Dodaj delay u `useEffect` koji simulira API poziv:

```javascript
useEffect(() => {
  setIsLoading(true);
  // Simulira API poziv
  setTimeout(() => {
    // fetch('/api/playrooms').then(...)
    setIsLoading(false);
  }, 2000);
}, []);
```

## Metoda 4: Test dugme (Za development)

Dodaj privremeno dugme za testiranje:

```javascript
// Na vrhu komponente
const [showSkeleton, setShowSkeleton] = useState(false);

// U JSX-u
<button onClick={() => setShowSkeleton(!showSkeleton)}>
  Toggle Skeleton
</button>

// U render logici
{showSkeleton || isLoading ? (
  <PlayroomCardSkeleton />
) : (
  // normalni sadržaj
)}
```

## Brzi test - sve stranice odjednom

1. **Glavna stranica**: Promeni `isLoading` na `true` u `page.jsx`
2. **Profile**: Osveži stranicu dok nisi ulogovan
3. **Host**: Osveži stranicu dok nisi ulogovan  
4. **Playroom Details**: Promeni `isLoading` na `true` u `playroom/[id]/page.jsx`

## Provera animacije

Skeleton loaderi koriste gradient shimmer animaciju koja se pomera sa leve na desnu stranu. Animacija traje 2 sekunde i ponavlja se u beskonačnost.

Da vidiš animaciju:
- Skeleton loaderi treba da budu vidljivi najmanje 2 sekunde
- Gradient treba da se pomera glatko sa leve na desnu stranu
- Boje treba da budu: svetlo siva → srednje siva → svetlo siva

## Uklanjanje test koda

Kada završiš testiranje, obavezno:
1. Vrati `isLoading` na `false` ili ukloni test `useEffect` blokove
2. Ukloni bilo koje test dugmad
3. Osiguraj da se skeleton loaderi prikazuju samo kada je to potrebno (tokom stvarnog učitavanja)

