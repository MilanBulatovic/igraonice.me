# Login Credentials

## Admin Korisnik (Preporučeno)

**Email:** `m6hend0tvv@bltiwd.com`  
**Password:** `shd*k9405nc05&&QUPnX`  
**Role:** `admin`  
**Status:** ✅ Ima password u bazi

**Mogućnosti:**
- Pristup admin panelu (`/account/admin`)
- Odobravanje/odbijanje playrooma
- Pregled svih playrooma

## Regular Korisnik

**Email:** `test@test.com`  
**Password:** *Nepoznat - kreiran kroz sistem*  
**Role:** `user`  
**Status:** ✅ Ima password u bazi

**Napomena:** Password za ovog korisnika nije dokumentovan. Možete:
- Kreirati novog korisnika kroz signup stranicu
- Ili resetovati password kroz admin panel (ako postoji ta opcija)

## Kako se logirati

1. Idite na `http://localhost:4000/account/signin`
2. Unesite email i password
3. Kliknite "Sign In"

## Kreiranje novog korisnika

Ako trebate novog korisnika:
1. Idite na `/account/signup`
2. Unesite email i password
3. Automatski će biti kreiran sa `role: 'user'`

## Dodavanje passworda postojećem korisniku

Ako korisnik postoji ali nema password, možete dodati kroz:
```bash
curl -X POST http://localhost:4000/api/admin/add-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "novi_password"}'
```
