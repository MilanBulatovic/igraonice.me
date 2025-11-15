# Stack Auth Setup - Uputstva

## Status migracije

✅ Neon Auth je provizioniran  
✅ Stack Auth paket je instaliran  
✅ Stack Provider je postavljen u root.tsx  
✅ SignIn/SignUp stranice su zamijenjene sa Stack Auth komponentama  
✅ useUser hook je ažuriran da koristi Stack Auth  
✅ Header je ažuriran da koristi Stack Auth  
⚠️ **POTREBNO: Stack Auth credentials**

## Kako dobiti Stack Auth credentials

Neon Auth je provizioniran, ali trebate kreirati Stack Auth projekat i dobiti credentials:

1. **Idite na [app.stack-auth.com](https://app.stack-auth.com)**
2. **Kreirajte novi projekat** (ili koristite postojeći)
3. **Povežite sa Neon bazom:**
   - U Stack Auth dashboardu, idite na "Database" sekciju
   - Povežite sa vašom Neon bazom (koristite DATABASE_URL)
   - Stack Auth će automatski koristiti `neon_auth` schema

4. **Kopirajte credentials:**
   - `NEXT_PUBLIC_STACK_PROJECT_ID` - Project ID
   - `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY` - Publishable Client Key
   - `STACK_SECRET_SERVER_KEY` - Secret Server Key (samo za server-side)

5. **Dodajte u `.env` fajl:**
```env
NEXT_PUBLIC_STACK_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your_publishable_key_here
STACK_SECRET_SERVER_KEY=your_secret_key_here
```

## Šta je urađeno

### 1. Instalacija
- ✅ `@stackframe/stack` i `@stackframe/react` su instalirani
- ✅ Stack client i server fajlovi su kreirani

### 2. Frontend
- ✅ `src/stack/client.ts` - Stack client app
- ✅ `src/stack.ts` - Stack server app
- ✅ `src/app/root.tsx` - StackProvider i StackTheme su dodati
- ✅ `src/app/account/signin/page.jsx` - Koristi `<SignIn />` komponentu
- ✅ `src/app/account/signup/page.jsx` - Koristi `<SignUp />` komponentu
- ✅ `src/utils/useUser.js` - Ažuriran da koristi Stack Auth `useUser` hook
- ✅ `src/app/components/Header.jsx` - Ažuriran da koristi Stack Auth `signOut`

### 3. Backend
- ✅ `src/app/api/utils/stackAuth.js` - Stack Auth middleware (requireAuth, requireAdmin)
- ✅ `src/app/handler/[...stack]/page.tsx` - Stack Auth handler route

### 4. Šta treba uraditi

#### A. Dodati credentials u `.env`
Dodajte Stack Auth credentials u `.env` fajl (vidi gore).

#### B. Ažurirati API rute
Zamijeniti `requireAuth` i `requireAdmin` iz `@/app/api/utils/auth.js` sa onima iz `@/app/api/utils/stackAuth.js` u:
- `src/app/api/user/profile/route.js`
- `src/app/api/admin/pending-playrooms/route.js`
- `src/app/api/playrooms/[id]/status/route.js`
- `src/app/api/favorites/route.js`
- `src/app/api/playrooms/route.js` (POST endpoint)
- Ostale zaštićene API rute

#### C. Ukloniti custom auth kod
Nakon što sve radi sa Stack Auth, možete ukloniti:
- `src/app/api/auth/login/route.js` - Custom login endpoint
- `src/utils/auth.js` - Custom auth funkcije
- `src/utils/jwt.js` - JWT utilities
- `__create/index.ts` - Auth.js konfiguracija (ili zadržati samo za legacy)
- `__create/adapter.ts` - Custom Neon adapter
- `src/auth.js` - Custom auth setup

#### D. Migrirati postojeće korisnike
Postojeći korisnici iz `auth_users` tabele trebaju biti migrirani u `neon_auth.users_sync` tabelu.

## Testiranje

Nakon dodavanja credentials:

1. **Restartujte dev server**
2. **Idite na `/account/signin`** - Trebalo bi vidjeti Stack Auth SignIn komponentu
3. **Kreirajte novi account** - Trebalo bi raditi automatski
4. **Testirajte login** - Trebalo bi raditi sa Stack Auth

## Napomene

- Stack Auth koristi cookies za session management (nema problema sa HTTP 431)
- Stack Auth automatski sinhronizuje korisnike sa `neon_auth.users_sync` tabelom
- Role se mogu postaviti kroz `clientReadOnlyMetadata` ili `serverReadOnlyMetadata` u Stack Auth dashboardu

