# Database Setup Guide

Ovaj projekat koristi **Neon Database** (PostgreSQL) za čuvanje podataka.

## 1. Kreiranje Neon Database

1. Idite na [neon.tech](https://neon.tech) i kreirajte besplatan nalog
2. Kreirajte novi projekat
3. Kopirajte connection string (DATABASE_URL)

## 2. Postavljanje Environment Variable

Kreirajte `.env` fajl u root direktorijumu projekta:

```env
DATABASE_URL=postgresql://username:password@hostname/database?sslmode=require
```

Ili ako koristite `.env.local`:

```env
DATABASE_URL=your_neon_connection_string_here
```

## 3. Pokretanje Database Schema

Konektujte se na vašu Neon bazu i pokrenite SQL skriptu:

```bash
# Opcija 1: Kroz Neon Dashboard
# - Idite u Neon Dashboard
# - Otvorite SQL Editor
# - Kopirajte i pokrenite sadržaj iz database/schema.sql

# Opcija 2: Kroz psql
psql "your_connection_string" < database/schema.sql
```

## 4. Database Schema

Schema uključuje sledeće tabele:

- **users** - Korisnici (prošireno od auth sistema)
- **playrooms** - Playroom listingi
- **playroom_images** - Slike playroom-a
- **playroom_amenities** - Amenities za svaki playroom
- **reviews** - Recenzije playroom-a
- **contact_submissions** - Kontakt zahtevi i submissioni

## 5. API Endpoints

### Playrooms

- `GET /api/playrooms` - Lista svih playroom-a
  - Query params: `status`, `location`, `limit`, `offset`
- `GET /api/playrooms/[id]` - Detalji playroom-a
- `POST /api/playrooms` - Kreiranje novog playroom-a

### Contact

- `POST /api/contact` - Slanje kontakt zahteva

## 6. Testiranje

Nakon što ste postavili bazu, možete testirati:

1. Submit playroom kroz `/host` stranicu
2. Proverite podatke u Neon Dashboard-u
3. Podaci će se prikazivati na glavnoj stranici kada se status promeni u 'approved'

## 7. Admin Panel (Opcija)

Možete kreirati admin panel za:
- Odobravanje playroom-a (status: pending → approved)
- Upravljanje korisnicima
- Pregled contact submissiona

## Napomene

- Sve nove playroom submissione imaju status 'pending' dok admin ne odobri
- Images se čuvaju kao URL-ovi (možete dodati file upload kasnije)
- Coordinates se mogu dodati kroz map picker u formi

