# Neon Auth - Objašnjenje

## Šta je Neon Auth?

**Neon Auth** je integracija između Neon baze podataka i **Stack Auth** (`@stackframe/stack`) - modernog auth sistema koji je jednostavniji od NextAuth.js.

## Trenutna situacija

Vaša aplikacija trenutno koristi:
- **Auth.js** (NextAuth.js core) sa custom Neon adapterom
- Custom JWT login endpoint (`/api/auth/login`)
- Argon2 za password hashing
- Custom tabele: `auth_users`, `auth_accounts`, `auth_sessions`

## Neon Auth (Stack Auth) - Prednosti

### ✅ **Built-in integracija sa Neon**
- Automatski kreira potrebne tabele u Neon bazi
- Sinhronizacija korisnika između Stack Auth i Neon baze
- Nema potrebe za custom adapterom

### ✅ **Jednostavniji setup**
- Jedan `npx @stackframe/init-stack` komand
- Automatski setup komponenti (`<SignIn />`, `<SignUp />`, `<UserButton />`)
- Manje koda za održavanje

### ✅ **Moderniji pristup**
- Type-safe hooks (`useUser()`, `useStackApp()`)
- Server i Client komponente podržane
- Bolja TypeScript podrška

### ✅ **Manje problema**
- Nema problema sa cookie veličinom (HTTP 431)
- Nema potrebe za custom JWT endpointima
- Automatsko upravljanje sesijama

## Kako se koristi?

### 1. Provizioniranje (jednom)
```bash
# Kroz MCP server ili Neon Console
# Kreira se `neon_auth` schema u bazi
```

### 2. Setup u projektu
```bash
npx @stackframe/init-stack . --no-browser
```

### 3. Komponente
```tsx
import { SignIn, SignUp, UserButton } from '@stackframe/stack';

// Automatski setup - nema potrebe za custom formama
<SignIn />
<SignUp />
<UserButton />
```

### 4. Hooks
```tsx
'use client';
import { useUser } from '@stackframe/stack';

export function MyComponent() {
  const user = useUser();
  return <div>{user ? `Hello, ${user.displayName}` : "Not logged in"}</div>;
}
```

## Migracija sa trenutnog sistema

### Opcija 1: Potpuna migracija (preporučeno)
- Provizionirati Neon Auth
- Migrirati postojeće korisnike
- Zamijeniti Auth.js sa Stack Auth
- Ukloniti custom login endpoint

### Opcija 2: Hybrid pristup
- Zadržati Auth.js za postojeće korisnike
- Koristiti Stack Auth za nove korisnike
- Postupno migrirati

### Opcija 3: Zadržati trenutni sistem
- Popraviti postojeće probleme (password verify)
- Optimizovati cookie veličinu
- Nastaviti sa custom rješenjem

## Preporuka

**Za novi projekat**: Definitivno koristiti Neon Auth (Stack Auth)

**Za postojeći projekat**: 
- Ako imate malo korisnika → Migrirati na Neon Auth
- Ako imate puno korisnika → Popraviti trenutni sistem

## Vaša situacija

Trenutno imate problema sa:
- Password verification (`"salt" must be an instance of Uint8Array`)
- HTTP 431 (veliki cookies)
- Kompleksan custom auth sistem

**Preporuka**: Migrirati na Neon Auth bi riješilo sve ove probleme i pojednostavilo kod.

