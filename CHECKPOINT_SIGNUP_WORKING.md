# Checkpoint: Signup Working - Custom Auth System Complete

**Datum:** 2025-11-15  
**Status:** ✅ Login i Signup rade sa custom JWT sistemom

## Trenutno Stanje

### ✅ Šta radi:
- **Custom Auth System** - JWT token + localStorage
- **Login Endpoint** - `/api/auth/login` - radi
- **Signup Endpoint** - `/api/auth/signup` - radi
- **Custom Route Handlers** - Login i Signup zaobiđu Auth.js handler
- **React 19** - Upgrade-ovan sa React 18
- **useUser hook** - Koristi localStorage + JWT
- **Header logout** - Koristi custom auth funkcije
- **Server** - Pokrenut bez grešaka na `http://localhost:4000`

### ⚠️ Šta je onemogućeno:
- **Stack Auth** - Privremeno onemogućen zbog ESM modul problema
- **Neon Auth** - Provizioniran, ali ne koristi se zbog Stack Auth problema
- **Auth.js Session Handler** - Zaobiđen za login i signup endpointima

## Ključne Promjene

### 1. Custom Auth Endpoints

#### Login Endpoint (`/api/auth/login`)
- **Lokacija:** `src/app/api/auth/login/route.js`
- **Funkcionalnost:**
  - Prima `email` i `password`
  - Query-uje `auth_users` i `auth_accounts` tabele
  - Verifikuje password sa `argon2.verify`
  - Generiše JWT token sa `signToken` iz `src/utils/jwt.js`
  - Vraća token i user data u response body-ju
- **Handler:** Registrovan u `__create/index.ts` prije Auth.js handlera

#### Signup Endpoint (`/api/auth/signup`)
- **Lokacija:** `src/app/api/auth/signup/route.js`
- **Funkcionalnost:**
  - Prima `email`, `password`, i `name` (optional)
  - Validira email format i password length (min 6 karaktera)
  - Proverava da li korisnik već postoji
  - Hash-uje password sa `argon2.hash`
  - Kreira korisnika u `auth_users` tabeli (Pool direktno)
  - Postavlja `role` na 'user' (UPDATE sa Pool-om)
  - Kreira account u `auth_accounts` tabeli (Pool sa `id` i `type` kolonama)
  - Generiše JWT token i vraća token + user data
- **Handler:** Registrovan u `__create/index.ts` prije Auth.js handlera

### 2. Route Handler Registration

**Fajl:** `__create/index.ts`

```typescript
// Custom login endpoint - bypasses Auth.js handler
app.post('/api/auth/login', async (c) => {
  const loginRoute = await import('../src/app/api/auth/login/route.js');
  const response = await loginRoute.POST(c.req.raw);
  return response;
});

// Custom signup endpoint - bypasses Auth.js handler
app.post('/api/auth/signup', async (c) => {
  const signupRoute = await import('../src/app/api/auth/signup/route.js');
  const response = await signupRoute.POST(c.req.raw);
  return response;
});

// Auth.js handler - preskače login i signup
app.all('/api/auth/*', async (c, next) => {
  if ((c.req.path === '/api/auth/login' || c.req.path === '/api/auth/signup') && c.req.method === 'POST') {
    return next();
  }
  return await authHandler()(c, next);
});
```

### 3. Frontend Auth Functions

**Fajl:** `src/utils/auth.js`

- `login(email, password)` - Poziva `/api/auth/login`, čuva token i user data u localStorage
- `signup(email, password, name)` - Poziva `/api/auth/signup`, čuva token i user data u localStorage
- `logout()` - Briše token i user data iz localStorage
- `getCurrentUser()` - Vraća user data iz localStorage
- `isAuthenticated()` - Proverava da li postoji token
- `getAuthHeader()` - Formatira Authorization header

### 4. JWT Utility

**Fajl:** `src/utils/jwt.js`

- `signToken(payload)` - Generiše JWT token koristeći `jose` biblioteku
- `verifyToken(token)` - Verifikuje JWT token
- `getTokenFromRequest(request)` - Ekstraktuje Bearer token iz HTTP headers
- Koristi `AUTH_SECRET` iz environment variables
- Konvertuje secret u `Uint8Array` za `jose` funkcije

### 5. Database Schema

**Tabele:**
- `auth_users` - Korisnici (id, email, name, image, role, emailVerified)
- `auth_accounts` - Accounts (id, userId, provider, type, providerAccountId, extra_data)
- `auth_sessions` - Sessions (ne koristi se aktivno, ali postoji)

**Password Storage:**
- Password se čuva u `auth_accounts.extra_data` kao JSONB: `{"password": "<argon2_hash>"}`
- Hash se generiše sa `argon2.hash()`
- Verifikacija se radi sa `argon2.verify()`

### 6. Frontend Pages

**Signin Page:** `src/app/account/signin/page.jsx`
- Koristi `login()` funkciju iz `src/utils/auth.js`
- Dispatches `user:login-success` custom event
- Redirects na `/` nakon uspešnog login-a

**Signup Page:** `src/app/account/signup/page.jsx`
- Koristi `signup()` funkciju iz `src/utils/auth.js`
- Dispatches `user:login-success` custom event
- Redirects na `/` nakon uspešnog signup-a

### 7. useUser Hook

**Fajl:** `src/utils/useUser.js`

- Učitava user data iz localStorage na mount
- Sluša `user:login-success` event za refresh
- Sluša `user:updated` event za refresh
- Ne poziva API za user data tokom sesije (koristi samo localStorage)
- Vraća `user` objekat sa `id`, `email`, `name`, `role`, `image`, `isAdmin`

### 8. Global Fetch Interceptor

**Fajl:** `src/app/root.tsx`

- Override-uje `window.fetch` da automatski dodaje `Authorization: Bearer <token>` header
- Token se uzima iz localStorage (`playbnb_auth_token`)
- Primjenjuje se samo na `/api/` requeste

## Kako Vratiti na Ovo Stanje

### Opcija 1: Git Commit
```bash
git add .
git commit -m "Checkpoint: Custom auth system with working login and signup"
git tag checkpoint-signup-working
```

### Opcija 2: Manualno

1. **Provjeri da su endpointi registrovani:**
   - `__create/index.ts` - Login i Signup endpointi prije Auth.js handlera

2. **Provjeri da endpointi koriste Pool:**
   - `src/app/api/auth/login/route.js` - Koristi `sql` template literal
   - `src/app/api/auth/signup/route.js` - Koristi `Pool` direktno za INSERT/UPDATE

3. **Provjeri da frontend koristi custom funkcije:**
   - `src/app/account/signin/page.jsx` - Koristi `login()` iz `src/utils/auth.js`
   - `src/app/account/signup/page.jsx` - Koristi `signup()` iz `src/utils/auth.js`

4. **Provjeri da JWT koristi `jose`:**
   - `src/utils/jwt.js` - Koristi `jose` biblioteku, ne `@auth/core/jwt`

5. **Provjeri da global fetch interceptor postoji:**
   - `src/app/root.tsx` - Override-uje `window.fetch` za auth token

## Fajlovi Koji Su Promijenjeni

### Auth Endpoints:
- `src/app/api/auth/login/route.js` - Custom login endpoint
- `src/app/api/auth/signup/route.js` - Custom signup endpoint
- `src/app/api/utils/auth.js` - Backend middleware (`requireAuth`, `requireAdmin`)

### Frontend Auth:
- `src/utils/auth.js` - Frontend auth funkcije
- `src/utils/jwt.js` - JWT utility (koristi `jose`)
- `src/utils/useUser.js` - Custom useUser hook
- `src/utils/userStorage.js` - localStorage utility
- `src/app/account/signin/page.jsx` - Signin stranica
- `src/app/account/signup/page.jsx` - Signup stranica
- `src/app/components/Header.jsx` - Koristi custom logout

### Server Configuration:
- `__create/index.ts` - Custom login i signup endpointi, Auth.js handler skip

### Global Setup:
- `src/app/root.tsx` - Global fetch interceptor za auth token
- `src/__create/fetch.ts` - Internal fetch wrapper sa auth token

## Testiranje

### Login:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

### Signup:
```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"newuser@test.com","password":"test123456","name":"New User"}'
```

## Napomene

- **Password Hashing:** Koristi `argon2` biblioteku
- **JWT Library:** Koristi `jose` biblioteku (ne `@auth/core/jwt`)
- **Token Storage:** localStorage (`playbnb_auth_token`)
- **User Data Storage:** localStorage (`playbnb_user_data`)
- **Database:** Neon Database sa `auth_users` i `auth_accounts` tabelama
- **Auth.js:** I dalje postoji za druge endpointe, ali login i signup ga zaobiđu

## Known Issues

- Stack Auth je onemogućen zbog ESM modul problema
- Neon Auth je provizioniran ali ne koristi se
- Auth.js session handler se koristi za druge endpointe, ali ne za login/signup

## Success Criteria

✅ Login radi - korisnik se može ulogovati sa email/password  
✅ Signup radi - korisnik se može registrovati sa email/password/name  
✅ JWT token se generiše i čuva u localStorage  
✅ User data se čuva u localStorage  
✅ Global fetch interceptor automatski dodaje Authorization header  
✅ useUser hook učitava user data iz localStorage  
✅ Logout briše token i user data  

