# Objašnjenje tabela u bazi podataka

## Trenutna situacija

### 1. `users` tabela
- **Lokacija**: `database/schema.sql`
- **Svrha**: Originalna tabela za korisnike aplikacije
- **Problem**: **NE KORISTI SE** u kodu - sve API rute koriste `auth_users`
- **Reference**: `playrooms.user_id` i `reviews.user_id` imaju foreign key na `users(id)`
- **Status**: ❌ Zastarjela, treba ukloniti ili migrirati

### 2. `auth_users` tabela
- **Lokacija**: Kreira je Auth.js adapter
- **Svrha**: Tabela za autentifikaciju korisnika
- **Koristi se za**:
  - Login/signup (preko Auth.js adaptera)
  - `/api/auth/login` endpoint
  - `/api/user/profile` endpoint
  - Sve API rute koje trebaju user podatke
- **Status**: ✅ Aktivno korišćena

### 3. `auth_session` tabela
- **Lokacija**: Kreira je Auth.js adapter
- **Svrha**: Čuva sesije korisnika (database session strategy)
- **Trenutno**: Možda se ne koristi jer se koristi JWT strategija
- **Status**: ⚠️ Možda nije potrebna

## Problem

Postoji **duplikacija** - imate `users` tabelu koja se ne koristi, ali `playrooms` i `reviews` tabele imaju foreign key reference na nju. To može uzrokovati probleme jer:

1. Novi korisnici se kreiraju samo u `auth_users`
2. `playrooms.user_id` referencira `users.id` koji možda ne postoji
3. Dvije tabele za iste podatke - konfuzija i mogućnost nekonzistentnosti

## Rješenje

**Preporuka**: Konsolidirati na `auth_users` tabelu:

1. Migrirati podatke iz `users` u `auth_users` (ako postoje)
2. Promijeniti foreign key reference u `playrooms` i `reviews` da referenciraju `auth_users(id)`
3. Ukloniti `users` tabelu

ILI

1. Koristiti `users` tabelu za aplikacijske podatke
2. `auth_users` samo za autentifikaciju
3. Sinhronizovati podatke između njih

**Trenutno stanje**: Aplikacija koristi samo `auth_users`, tako da je prva opcija logičnija.

