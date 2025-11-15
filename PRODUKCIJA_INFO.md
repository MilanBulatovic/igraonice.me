# 📦 Šta je potrebno za produkciju?

## ⚠️ VAŽNO: Ovo NIJE statički sajt!

Tvoja aplikacija koristi **Server-Side Rendering (SSR)** sa React Router v7, što znači da **NE MOŽEŠ** samo da upload-uješ fajlove na statički hosting.

## ✅ Šta je potrebno:

### 1. **Node.js Server** (OBVEZNO)
- Aplikacija mora da radi na Node.js serveru
- Ne može se deploy-ovati na statički hosting (npr. GitHub Pages, Netlify static)
- Potrebno je da server pokreće SSR i API rute

### 2. **Build proces**
```bash
npm run build    # Kreira build/ folder
npm run start    # Pokreće production server
```

### 3. **Environment Variables** (OBVEZNO)
Postavi na serveru:
```bash
DATABASE_URL=postgresql://...     # Neon Database connection
AUTH_SECRET=your-secret-min-32-chars
AUTH_URL=https://your-domain.com
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
NODE_ENV=production
```

### 4. **Database** ✅
- **DA, baza će raditi!** 
- Koristiš **Neon Database** (serverless PostgreSQL)
- Samo treba da postaviš `DATABASE_URL` environment variable
- Neon je cloud-based, ne treba ti lokalna baza
- Baza je već u cloud-u, samo treba connection string

## 🚀 Opcije za deployment:

### **Opcija 1: Vercel** (Preporučeno - najlakše)
```bash
npm i -g vercel
vercel --prod
```
- Automatski detektuje React Router
- Automatski postavlja SSR
- Besplatno za početak
- **LINK:** https://vercel.com

### **Opcija 2: Railway**
```bash
npm i -g @railway/cli
railway up
```
- Jednostavno
- Automatski build i deploy
- **LINK:** https://railway.app

### **Opcija 3: Fly.io**
```bash
fly deploy
```
- Dobro za globalni reach
- **LINK:** https://fly.io

### **Opcija 4: Self-Hosted (VPS)**
Ako imaš svoj server:
```bash
# Na serveru:
git clone <repo>
cd apps/web
npm install
npm run build
npm run start

# Ili sa PM2:
pm2 start npm --name "app" -- start
```

## 📋 Koraci za produkciju:

### **1. Build aplikacije:**
```bash
npm run build
```
Kreira `build/` folder sa:
- `build/client/` - frontend bundle
- `build/server/` - server-side code

### **2. Postavi environment variables:**
Na hosting platformi (Vercel/Railway) postavi:
- `DATABASE_URL` - Neon connection string
- `AUTH_SECRET` - siguran secret (min 32 karaktera)
- `AUTH_URL` - URL tvoje aplikacije
- `CLOUDINARY_*` - Cloudinary credentials
- `NODE_ENV=production`

### **3. Deploy:**
- **Vercel:** `vercel --prod`
- **Railway:** `railway up`
- **Fly.io:** `fly deploy`

### **4. Proveri:**
- [ ] Aplikacija se učitava
- [ ] Login radi
- [ ] Database konekcija radi (playrooms se prikazuju)
- [ ] Image upload radi
- [ ] API endpointi rade

## ❌ Šta NE radi:

- ❌ **Statički hosting** (GitHub Pages, Netlify static) - ne podržava SSR
- ❌ **Samo upload fajlova** - potreban je Node.js server
- ❌ **Bez environment variables** - aplikacija neće raditi

## ✅ Šta radi:

- ✅ **Vercel** - automatski podržava React Router SSR
- ✅ **Railway** - automatski build i deploy
- ✅ **Fly.io** - dobar za globalni reach
- ✅ **VPS sa Node.js** - self-hosted opcija
- ✅ **Neon Database** - već u cloud-u, samo treba connection string

## 🔗 Database (Neon):

- Baza je **već u cloud-u** (Neon)
- Ne treba ti lokalna baza
- Samo treba `DATABASE_URL` environment variable
- Neon automatski upravlja backup-om, scaling-om, itd.

## 💡 Preporuka:

**Za brzi start: Vercel**
1. Instaliraj Vercel CLI: `npm i -g vercel`
2. U projektu: `vercel`
3. Postavi environment variables u Vercel dashboard-u
4. Deploy: `vercel --prod`

Vercel automatski:
- Detektuje React Router
- Build-uje aplikaciju
- Postavlja SSR
- Postavlja API rute
- Daje ti HTTPS domen

---

## 📝 Rezime:

**NE:** Samo upload fajlova na statički server  
**DA:** Node.js server sa SSR (Vercel/Railway/Fly.io)  
**Database:** ✅ Radi automatski sa Neon (samo treba DATABASE_URL)  
**Build:** `npm run build` → `npm run start`

