# Checkpoint: Login System Working

**Datum:** 2025-01-14  
**Status:** ✅ Login sistem radi ispravno

## Sažetak

Login sistem je uspješno implementiran i radi. Problem sa `@auth/core/jwt` je riješen prelaskom na `jose` biblioteku za JWT token signing i verification.

## Ključne komponente

### 1. Login Endpoint
**Fajl:** `src/app/api/auth/login/route.js`

- Koristi `argon2` za password verification
- Generiše JWT token koristeći `jose` biblioteku
- Vraća token i user podatke u response body

### 2. JWT Utilities
**Fajl:** `src/utils/jwt.js`

- **Biblioteka:** `jose` (umjesto `@auth/core/jwt`)
- `signToken()` - kreira JWT token sa user podacima
- `verifyToken()` - verifikuje JWT token (samo na serveru)
- Koristi `TextEncoder` za konverziju `AUTH_SECRET` u `Uint8Array`

### 3. User Hook
**Fajl:** `src/utils/useUser.js`

- **NE koristi** `verifyToken` na klijentskoj strani (AUTH_SECRET nije dostupan u browseru)
- Koristi podatke iz `localStorage` direktno
- Token verifikacija se dešava na serveru kada se pozivaju API endpointi

### 4. Authentication Middleware
**Fajl:** `src/app/api/utils/auth.js`

- `requireAuth()` - zahtijeva validan JWT token
- `requireAdmin()` - zahtijeva admin role
- Koristi `verifyToken()` iz `jwt.js` (server-side)

### 5. Fetch Wrapper
**Fajl:** `src/utils/fetch.js`

- `authFetch()` - automatski dodaje Authorization header sa JWT tokenom
- Koristi se umjesto običnog `fetch` za sve autentifikovane API pozive

## Login podaci

### Admin korisnik
- **Email:** `m6hend0tvv@bltiwd.com`
- **Password:** `shd*k9405nc05&&QUPnX`
- **Role:** `admin`

### Regular korisnik
- **Email:** `test@test.com`
- **Password:** *Nepoznat* (kreiran kroz sistem)

## Riješeni problemi

### Problem 1: `@auth/core/jwt` salt error
**Greška:** `"salt" must be an instance of Uint8Array or a string`

**Rješenje:** Prelazak na `jose` biblioteku umjesto `@auth/core/jwt`

**Promjene:**
- `src/utils/jwt.js` - zamijenjen `@auth/core/jwt` sa `jose`
- `signToken()` - koristi `SignJWT` iz `jose`
- `verifyToken()` - koristi `jwtVerify` iz `jose`

### Problem 2: `AUTH_SECRET` not configured u browseru
**Greška:** `Error: AUTH_SECRET is not configured` u `useUser.js`

**Rješenje:** Uklonjena verifikacija tokena na klijentskoj strani

**Promjene:**
- `src/utils/useUser.js` - uklonjen `verifyToken` poziv
- Koristi podatke iz `localStorage` direktno
- Token verifikacija se dešava na serveru

### Problem 3: Favorites API 500 error
**Greška:** `Failed to fetch favorites` - token se nije slao u Authorization headeru

**Rješenje:** Zamijenjen `fetch` sa `authFetch` u `useFavorites.js`

**Promjene:**
- `src/utils/useFavorites.js` - svi `fetch` pozivi zamijenjeni sa `authFetch`
- Token se sada automatski šalje u Authorization headeru

## Instalirane biblioteke

```json
{
  "jose": "^5.x.x",  // Za JWT signing/verification
  "argon2": "^0.43.0"  // Za password hashing
}
```

## Environment varijable

```env
AUTH_SECRET=yNV7qnri+TdDcLsanvD9Ogjeo0c6trC89XGWpFulCx8=
DATABASE_URL=postgresql://...
```

## API Endpoints

### POST /api/auth/login
- Prima: `{ email, password }`
- Vraća: `{ success: true, token, user: { id, email, name, role, image } }`

### GET /api/favorites
- Zahtijeva: Authorization header sa JWT tokenom
- Vraća: `{ favorites: [...] }`

## Kako se koristi

### Login
```javascript
import { login } from './utils/auth';

const response = await login(email, password);
// Automatski sprema token i user podatke u localStorage
```

### Koristiti user podatke
```javascript
import useUser from './utils/useUser';

const { user, loading, isAuthenticated } = useUser();
// user sadrži: { id, email, name, role, image, isAdmin }
```

### API pozivi sa autentifikacijom
```javascript
import { authFetch } from './utils/fetch';

const response = await authFetch('/api/favorites');
// Automatski dodaje Authorization header
```

## Napomene

1. **Token verifikacija:** Dešava se samo na serveru, ne u browseru
2. **localStorage:** Koristi se za caching user podataka i tokena
3. **AUTH_SECRET:** Dostupan samo na serveru, nikada u browseru
4. **jose biblioteka:** Koristi se umjesto `@auth/core/jwt` zbog problema sa salt/hkdf

## Testiranje

Login radi sa:
- Email: `m6hend0tvv@bltiwd.com`
- Password: `shd*k9405nc05&&QUPnX`

Token se generiše ispravno i API pozivi rade sa Authorization headerom.

