# 🚀 Vercel Deployment Guide

## 💰 Besplatni Plan (Hobby Plan)

### ✅ Šta je BESPLATNO uključeno:

1. **Hosting**
   - Besplatno hosting za projekte
   - Automatski HTTPS (SSL sertifikat)
   - Globalni CDN (brzo učitavanje širom sveta)
   - Automatski deployment sa Git-a

2. **Build & Deploy**
   - Besplatni build proces
   - Automatski deployment na svaki push u Git
   - Preview deployments (za svaki PR)
   - Rollback opcija

3. **Bandwidth & Requests**
   - **100GB bandwidth** mesečno (dovoljno za početak)
   - **Unlimited requests** (API pozivi)
   - **100 build minutes** mesečno

4. **Features**
   - Environment variables
   - Custom domains (možeš dodati svoj domen)
   - Analytics (osnovni)
   - Logs i error tracking

### ⚠️ Ograničenja besplatnog plana:

- **100GB bandwidth** mesečno (obično dovoljno za 10k-50k posetilaca)
- **100 build minutes** mesečno (obično dovoljno za 50-100 build-ova)
- **Serverless functions** - 10 sekundi max execution time
- **Edge functions** - ograničene

### 💡 Za tvoju aplikaciju:

**Besplatni plan je DOVOLJAN za:**
- ✅ Početak projekta
- ✅ Testiranje
- ✅ Mala do srednja aplikacija
- ✅ Do ~10,000 posetilaca mesečno

**Kada bi trebao Pro plan ($20/mesec):**
- Preko 100GB bandwidth mesečno
- Više build minuta
- Duže serverless function execution
- Priority support

## 📋 Korak po Korak: Deploy na Vercel

### **Korak 1: Instaliraj Vercel CLI**

```bash
npm install -g vercel
```

Ili koristi `npx` bez instalacije:
```bash
npx vercel
```

### **Korak 2: Login na Vercel**

```bash
vercel login
```

Otvoriće se browser gde ćeš se ulogovati sa:
- GitHub account-om
- GitLab account-om
- Email-om

### **Korak 3: Deploy aplikacije**

U projektu (`apps/web` folder):
```bash
cd /Users/milanbulatovic/Downloads/create-anything/apps/web
vercel
```

Vercel će pitati:
1. **Set up and deploy?** → `Y` (Yes)
2. **Which scope?** → Izaberi svoj account
3. **Link to existing project?** → `N` (No, kreiraj novi)
4. **Project name?** → `playbnb` (ili bilo koji naziv)
5. **Directory?** → `./` (trenutni folder)
6. **Override settings?** → `N` (No, koristi default)

### **Korak 4: Postavi Environment Variables**

Nakon prvog deploy-a, Vercel će dati URL aplikacije.

**Postavi environment variables:**

**Opcija A: Preko CLI**
```bash
vercel env add DATABASE_URL
vercel env add AUTH_SECRET
vercel env add AUTH_URL
vercel env add CLOUDINARY_CLOUD_NAME
vercel env add CLOUDINARY_API_KEY
vercel env add CLOUDINARY_API_SECRET
vercel env add NODE_ENV
```

Za svaku varijablu će pitati:
- **Value?** → Unesi vrednost
- **Environment?** → Izaberi `Production`, `Preview`, `Development`

**Opcija B: Preko Dashboard-a (lakše)**
1. Idi na https://vercel.com/dashboard
2. Otvori svoj projekt
3. Settings → Environment Variables
4. Dodaj sve varijable:
   - `DATABASE_URL` = `postgresql://...`
   - `AUTH_SECRET` = `tvoj-secret-min-32-chars`
   - `AUTH_URL` = `https://tvoj-projekat.vercel.app`
   - `CLOUDINARY_CLOUD_NAME` = `...`
   - `CLOUDINARY_API_KEY` = `...`
   - `CLOUDINARY_API_SECRET` = `...`
   - `NODE_ENV` = `production`

### **Korak 5: Redeploy sa environment variables**

```bash
vercel --prod
```

Ili redeploy preko dashboard-a (Settings → Redeploy)

### **Korak 6: Proveri da li radi**

1. Otvori URL koji je dao Vercel: `https://tvoj-projekat.vercel.app`
2. Proveri:
   - [ ] Aplikacija se učitava
   - [ ] Login radi
   - [ ] Playrooms se prikazuju (database radi)
   - [ ] Image upload radi
   - [ ] API endpointi rade

## 🔄 Automatski Deploy sa Git-a

### **Setup Git Integration:**

1. **Push kod na GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Ready for production"
   git push origin main
   ```

2. **Na Vercel Dashboard:**
   - Settings → Git
   - Connect Git Repository
   - Izaberi svoj repo
   - Vercel će automatski:
     - Detektovati React Router
     - Postaviti build settings
     - Deploy-ovati na svaki push

3. **Build Settings (automatski detektovano):**
   - **Framework Preset:** React Router
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`
   - **Root Directory:** `./` (ili `apps/web` ako je monorepo)

## 📝 Vercel Configuration (vercel.json)

Ako treba custom konfiguracija, kreiraj `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "installCommand": "npm install",
  "framework": null,
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

**Ali obično NIJE potrebno** - Vercel automatski detektuje React Router!

## 🔗 Custom Domain (Opciono)

1. **Na Vercel Dashboard:**
   - Settings → Domains
   - Add Domain
   - Unesi svoj domen (npr. `playbnb.com`)

2. **Postavi DNS:**
   - Vercel će dati DNS records
   - Dodaj ih u svoj DNS provider (npr. Cloudflare, Namecheap)

3. **SSL automatski:**
   - Vercel automatski postavlja HTTPS
   - Besplatno SSL sertifikat

## 📊 Monitoring & Analytics

### **Besplatno uključeno:**
- **Analytics** - osnovni metrics (page views, visitors)
- **Logs** - server logs
- **Error Tracking** - osnovni error tracking

### **Dostupno:**
- Real-time logs u dashboard-u
- Performance metrics
- Build logs

## 💰 Cene (2024)

### **Hobby Plan (Besplatno):**
- ✅ Besplatno
- ✅ 100GB bandwidth/mesec
- ✅ 100 build minutes/mesec
- ✅ Unlimited projects
- ✅ Custom domains
- ✅ HTTPS

### **Pro Plan ($20/mesec):**
- ✅ Sve iz Hobby plana
- ✅ 1TB bandwidth/mesec
- ✅ 6000 build minutes/mesec
- ✅ Priority support
- ✅ Advanced analytics

### **Enterprise Plan:**
- Custom pricing
- Dedicated support
- SLA guarantees

## 🎯 Za tvoju aplikaciju:

**Besplatni plan je SAVRŠEN za:**
- ✅ Početak
- ✅ Testiranje
- ✅ Mala do srednja aplikacija
- ✅ Do ~10,000 posetilaca mesečno

**Kada bi trebao Pro:**
- Preko 100GB bandwidth
- Više build minuta
- Business projekat

## ⚡ Quick Start:

```bash
# 1. Install
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
cd apps/web
vercel

# 4. Postavi environment variables u dashboard-u

# 5. Production deploy
vercel --prod
```

## 🔍 Troubleshooting:

### **Problem: Build fails**
- Proveri da li su sve dependencies instalirane
- Proveri `package.json` scripts
- Proveri build logs u Vercel dashboard-u

### **Problem: Environment variables ne rade**
- Proveri da li su postavljene za `Production` environment
- Redeploy nakon postavljanja varijabli
- Proveri da li su imena varijabli tačna

### **Problem: Database connection error**
- Proveri `DATABASE_URL` format
- Proveri da li Neon database dozvoljava konekcije sa Vercel IP-ova
- Proveri SSL settings u Neon

### **Problem: API routes ne rade**
- Proveri da li su API rute u `src/app/api/` folderu
- Proveri da li React Router detektuje API rute
- Proveri logs u Vercel dashboard-u

## 📚 Resursi:

- **Vercel Docs:** https://vercel.com/docs
- **React Router on Vercel:** https://vercel.com/docs/frameworks/react-router
- **Pricing:** https://vercel.com/pricing

---

## ✅ Rezime:

**Besplatno?** ✅ DA - Hobby plan je besplatno  
**Šta dobijaš?** Hosting, HTTPS, CDN, automatski deploy  
**Ograničenja?** 100GB bandwidth/mesec (dovoljno za početak)  
**Za tvoju app?** ✅ SAVRŠENO za početak!

