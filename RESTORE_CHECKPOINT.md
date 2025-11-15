# Kako Vratiti na Checkpoint: Custom Auth System

## Git Checkpoint

Ako imate git repo, možete vratiti na checkpoint:

```bash
# Vratiti na checkpoint commit
git checkout checkpoint-custom-auth-working

# Ili ako tag ne radi, pronađite commit:
git log --oneline | grep "Checkpoint: Custom auth"
git checkout <commit-hash>
```

## Manualno Vraćanje

Ako nemate git, pratite ove korake:

### 1. React 19
```bash
npm install react@^19.0.0 react-dom@^19.0.0
```

### 2. Onemogućiti Stack Auth

U `src/app/root.tsx`:
```tsx
// Komentarisati ove linije:
// import { StackProvider, StackTheme } from "@stackframe/react";
// import { stackClientApp } from '../stack/client';

// U App() komponenti:
export default function App() {
  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  );
}
```

### 3. Vratiti Custom Auth Forme

**src/app/account/signin/page.jsx:**
- Koristi `login()` funkciju iz `@/utils/auth`
- Custom forma sa email/password poljima

**src/app/account/signup/page.jsx:**
- Koristi `signUpWithCredentials()` iz `useAuth` hooka
- Custom forma sa email/password poljima

### 4. Vratiti Custom useUser Hook

**src/utils/useUser.js:**
- Koristi `getAuthToken()`, `verifyToken()`, `getUserData()`
- Učitava user data iz localStorage
- Ne koristi Stack Auth

### 5. Vratiti Custom Logout

**src/app/components/Header.jsx:**
- Koristi `logout()` funkciju iz `@/utils/auth`
- Ne koristi `useStackApp()`

## Provjera

Nakon vraćanja, provjerite:
1. Server radi bez grešaka
2. Login stranica radi
3. Signup stranica radi
4. Logout radi
5. Nema Stack Auth import grešaka

## Detalji

Pogledajte `CHECKPOINT_CUSTOM_AUTH.md` za detaljne informacije o trenutnom stanju.

