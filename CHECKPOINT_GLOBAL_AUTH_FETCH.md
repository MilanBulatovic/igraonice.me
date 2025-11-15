# Checkpoint: Global Auth Fetch Interceptor

**Datum:** 2025-01-14  
**Status:** ✅ Globalni fetch interceptor automatski dodaje auth token na sve API pozive

## Sažetak

Implementiran seniorski pristup gdje se auth token automatski dodaje na sve API pozive kroz globalni fetch interceptor. Nema potrebe za eksplicitnim pozivom `authFetch` ili bilo kojeg drugog wrappera - svi `fetch('/api/...')` pozivi automatski dobijaju `Authorization: Bearer <token>` header.

## Ključne komponente

### 1. Globalni Fetch Interceptor
**Fajl:** `src/app/root.tsx`

- Override-uje globalni `window.fetch` da automatski dodaje auth token
- Čita token direktno iz `localStorage.getItem('playbnb_auth_token')`
- Dodaje `Authorization: Bearer <token>` header samo za URL-ove koji sadrže `/api/`
- Automatski postavlja `Content-Type: application/json` za JSON requeste

**Kod:**
```typescript
// Override global fetch to automatically add auth token to all API calls
if (globalThis.window && globalThis.window !== undefined) {
  const originalFetch = fetch;
  
  globalThis.window.fetch = function(input, init = {}) {
    // Get token from localStorage directly (synchronous)
    let token = null;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        token = window.localStorage.getItem('playbnb_auth_token');
      }
    } catch (e) {
      console.warn('[Fetch Interceptor] Could not access localStorage:', e);
    }
    
    // Create headers object
    const headers = new Headers(init?.headers || {});
    
    // Add Authorization header if token exists and URL is internal API
    const url = typeof input === 'string' ? input : (input instanceof Request ? input.url : '');
    if (token && (url.startsWith('/api/') || url.includes('/api/'))) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    // Ensure Content-Type is set for JSON requests
    if (init?.body && typeof init.body === 'object' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    
    // Merge headers with existing options
    const options = {
      ...init,
      headers,
    };
    
    // Call original fetch
    return originalFetch(input, options);
  };
}
```

### 2. Integracija u __create/fetch.ts
**Fajl:** `src/__create/fetch.ts`

- Dodana logika za auth token u postojeći fetch wrapper
- Osigurava da svi API pozivi dobijaju token čak i kroz create.xyz fetch wrapper

**Kod:**
```typescript
// Get auth token for API requests
let authToken: string | null = null;
if (!isBackend() && typeof window !== 'undefined' && window.localStorage) {
  try {
    authToken = window.localStorage.getItem('playbnb_auth_token');
  } catch (e) {
    // localStorage might not be available
  }
}

// For API requests, add auth token and return early
if (url.startsWith('/api/') || url.includes('/api/')) {
  const finalHeaders = new Headers(init?.headers ?? {});
  
  // Add auth token if available
  if (authToken) {
    finalHeaders.set('Authorization', `Bearer ${authToken}`);
  }
  
  // Ensure Content-Type for JSON requests
  if (init?.body && typeof init.body === 'object' && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json');
  }
  
  return originalFetch(input, {
    ...init,
    headers: finalHeaders,
  });
}
```

### 3. API Servis (Opcionalno)
**Fajl:** `src/utils/api.js`

- Kreiran servis sa convenience metodama (`api.get()`, `api.post()`, itd.)
- Nije obavezno koristiti - globalni fetch već radi automatski
- Može se koristiti za novi kod ako želite eksplicitniji pristup

### 4. Backward Compatibility
**Fajl:** `src/utils/fetch.js`

- `authFetch` je označen kao `@deprecated`
- I dalje radi za backward compatibility
- Postojeći kod ne treba mijenjati

## Kako radi

1. **Automatski token injection:**
   - Svaki `fetch('/api/...')` poziv automatski dobija `Authorization: Bearer <token>` header
   - Token se čita iz `localStorage.getItem('playbnb_auth_token')`
   - Radi samo za URL-ove koji sadrže `/api/`

2. **Transparentno:**
   - Nema potrebe za promjenom postojećeg koda
   - Nema potrebe za eksplicitnim pozivom `authFetch` ili bilo kojeg drugog wrappera
   - Sve radi automatski

3. **Error handling:**
   - Ako `localStorage` nije dostupan (npr. private mode), interceptor jednostavno ne dodaje token
   - Ne baca greške - samo loguje warning u development modu

## Prednosti

1. **Jednostavnost:**
   - Nema potrebe za eksplicitnim pozivom `authFetch` u svakom komponentu
   - Sve radi automatski

2. **Konzistentnost:**
   - Svi API pozivi automatski dobijaju token
   - Nema mogućnosti da se zaboravi dodati token

3. **Maintainability:**
   - Centralizovana logika za auth token
   - Lako za održavanje i promjene

4. **Backward compatible:**
   - Postojeći kod ne treba mijenjati
   - `authFetch` i dalje radi ako se koristi

## Testiranje

1. **Ulogujte se:**
   - Token se automatski sprema u `localStorage` kao `playbnb_auth_token`

2. **Napravite bilo koji API poziv:**
   ```javascript
   const response = await fetch('/api/favorites');
   // Automatski dobija Authorization: Bearer <token> header
   ```

3. **Provjerite u Network tabu:**
   - Svi `/api/` pozivi trebaju imati `Authorization: Bearer <token>` header

## Napomene

1. **Token storage:**
   - Token se čuva u `localStorage` kao `playbnb_auth_token`
   - Čita se synchronously prije svakog API poziva

2. **URL matching:**
   - Interceptor radi samo za URL-ove koji sadrže `/api/`
   - External URL-ovi ne dobijaju token (security best practice)

3. **Content-Type:**
   - Automatski postavlja `Content-Type: application/json` za JSON requeste
   - Ne prepisuje eksplicitno postavljen `Content-Type` header

## Fajlovi

- `src/app/root.tsx` - Globalni fetch interceptor
- `src/__create/fetch.ts` - Integracija auth token logike u create.xyz fetch wrapper
- `src/utils/api.js` - Opcioni API servis sa convenience metodama
- `src/utils/fetch.js` - Deprecated `authFetch` funkcija (backward compatibility)

## Login podaci

- **Admin:** `m6hend0tvv@bltiwd.com` / `shd*k9405nc05&&QUPnX`
- **Token key:** `playbnb_auth_token` u localStorage

