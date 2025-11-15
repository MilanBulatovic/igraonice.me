# Checkpoint: Cloudinary Upload Integration

**Datum:** 2024-11-15  
**Status:** ✅ SVE RADI - Cloudinary upload funkcionalan

## Šta je implementirano

### 1. Cloudinary Integration
- **Paket:** `cloudinary` instaliran
- **Environment Variables:**
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
- **Free Tier:** 25GB storage mesečno

### 2. Upload Endpoint
- **Fajl:** `src/app/api/upload/route.js`
- **Metoda:** POST
- **Autentifikacija:** Zahteva autentifikovanog korisnika (`requireAuth`)
- **Validacija:**
  - Tip fajla: samo `image/*` i `video/*`
  - Veličina: max 10MB za slike, 50MB za video
- **Upload:** Koristi Cloudinary SDK sa:
  - Folder: `playbnb`
  - Unique filename: `${user.id}_${Date.now()}`
  - Resource type: `auto` za slike, `video` za video
- **Response:** Vraća URL, publicId, metapodatke (width, height, bytes, format, itd.)

### 3. Frontend Upload Logic
- **Fajl:** `src/app/host/page.jsx`
- **Workflow:**
  1. Korisnik bira fajlove → čuvaju se u `imageFiles` state
  2. Na submit → upload svih fajlova na Cloudinary pre slanja forme
  3. Cloudinary vraća URL-ove → čuvaju se u `uploadedImageUrls` array
  4. Forma se šalje sa `images: uploadedImageUrls` (array Cloudinary URL-ova)
  5. Backend čuva URL-ove u `playroom_images` tabelu

### 4. Fetch Interceptor Fix
- **Fajl:** `src/app/root.tsx` i `src/__create/fetch.ts`
- **Problem:** Interceptor je postavljao `Content-Type: application/json` i prebriše `multipart/form-data`
- **Rešenje:** Dodata provera `!(init.body instanceof FormData)` da se ne menja Content-Type za FormData

### 5. Database Schema
- **Tabela:** `playroom_images`
- **Polja:**
  - `playroom_id` (FK)
  - `image_url` (Cloudinary URL)
  - `image_order` (redosled slika)

## Workflow

```
1. Korisnik bira slike/video
   ↓
2. handleSubmit() → Upload na Cloudinary
   ↓
3. Cloudinary vraća URL-ove
   ↓
4. Forma se šalje sa images: [url1, url2, ...]
   ↓
5. Backend čuva u playroom_images tabelu
   ↓
6. Frontend prikazuje sa Cloudinary URL-ova
```

## Validacija

### Obavezna polja:
- ✅ Playroom name *
- ✅ Location *
- ✅ Address *
- ✅ Description *
- ✅ Age range *
- ✅ Capacity *
- ✅ Price per hour *
- ✅ Host name *
- ✅ Phone number *
- ✅ At least one image/video

### Upload validacija:
- ✅ File type: `image/*` ili `video/*`
- ✅ File size: max 10MB (images), 50MB (videos)
- ✅ Authentication required

## Testiranje

✅ Upload radi - Cloudinary vraća URL-ove  
✅ URL-ovi se čuvaju u bazi  
✅ Slike se prikazuju na frontendu  
✅ Sve polja su validirana i obavezna

## Napomene

- Cloudinary free tier: 25GB storage mesečno
- URL-ovi su u formatu: `https://res.cloudinary.com/{cloud_name}/image/upload/v{version}/playbnb/{public_id}.{format}`
- Slike su organizovane u `playbnb/` folder
- Jedinstveni nazivi: `${user.id}_${Date.now()}`

