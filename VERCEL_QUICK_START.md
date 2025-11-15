# 🚀 Vercel Quick Start - Povezivanje Aplikacije

## 📋 Korak po Korak: Deploy tvoje aplikacije na Vercel

### **Korak 1: Instaliraj Vercel CLI**

```bash
npm install -g vercel
```

Ili koristi bez instalacije:
```bash
npx vercel
```

### **Korak 2: Login na Vercel**

```bash
vercel login
```

Otvoriće se browser gde ćeš se ulogovati sa:
- **GitHub** account-om (preporučeno)
- **GitLab** account-om
- **Email**-om

### **Korak 3: Idi u folder aplikacije**

```bash
cd /Users/milanbulatovic/Downloads/create-anything/apps/web
```

### **Korak 4: Deploy aplikacije**

```bash
vercel
```

Vercel će postaviti pitanja:

1. **Set up and deploy "~/Downloads/create-anything/apps/web"?**
   → Pritisni `Y` (Yes)

2. **Which scope?**
   → Izaberi svoj Vercel account

3. **Link to existing project?**
   → Pritisni `N` (No) - kreiraj novi projekat

4. **What's your project's name?**
   → Unesi naziv (npr. `playbnb` ili `playroom-app`)

5. **In which directory is your code located?**
   → Pritisni Enter (koristi `./` - trenutni folder)

6. **Want to override the settings?**
   → Pritisni `N` (No) - koristi default settings

### **Korak 5: Vercel će automatski:**

- ✅ Detektovati React Router
- ✅ Build-ovati aplikaciju
- ✅ Deploy-ovati na preview URL

Dobićeš nešto kao:
```
🔗  Preview: https://playbnb-abc123.vercel.app
```

### **Korak 6: Postavi Environment Variables**

**VAŽNO:** Aplikacija neće raditi bez environment variables!

**Opcija A: Preko Dashboard-a (lakše)**

1. Otvori: https://vercel.com/dashboard
2. Klikni na svoj projekat
3. **Settings** → **Environment Variables**
4. Dodaj sledeće varijable:

   ```
   DATABASE_URL = postgresql://user:password@host:5432/database
   AUTH_SECRET = tvoj-secret-minimum-32-karaktera
   AUTH_URL = https://playbnb-abc123.vercel.app
   CLOUDINARY_CLOUD_NAME = tvoj-cloud-name
   CLOUDINARY_API_KEY = tvoj-api-key
   CLOUDINARY_API_SECRET = tvoj-api-secret
   NODE_ENV = production
   ```

   Za svaku varijablu:
   - Klikni **Add**
   - Unesi **Key** i **Value**
   - Izaberi **Environment**: Production, Preview, Development (ili sve tri)
   - Klikni **Save**

**Opcija B: Preko CLI**

```bash
vercel env add DATABASE_URL production
# Unesi vrednost kada pita

vercel env add AUTH_SECRET production
# Unesi vrednost kada pita

vercel env add AUTH_URL production
# Unesi: https://playbnb-abc123.vercel.app

vercel env add CLOUDINARY_CLOUD_NAME production
vercel env add CLOUDINARY_API_KEY production
vercel env add CLOUDINARY_API_SECRET production
vercel env add NODE_ENV production
```

### **Korak 7: Production Deploy**

Nakon postavljanja environment variables:

```bash
vercel --prod
```

Ili redeploy preko dashboard-a:
- **Deployments** → Klikni na najnoviji deployment → **Redeploy**

### **Korak 8: Proveri da li radi**

Otvori URL koji je dao Vercel:
```
https://playbnb-abc123.vercel.app
```

Proveri:
- [ ] Aplikacija se učitava
- [ ] Login radi
- [ ] Playrooms se prikazuju (database radi)
- [ ] Image upload radi
- [ ] API endpointi rade

## 🔄 Automatski Deploy sa Git-a (Opciono)

### **Setup Git Integration:**

1. **Push kod na GitHub:**
   ```bash
   git add .
   git commit -m "Ready for Vercel"
   git push origin main
   ```

2. **Na Vercel Dashboard:**
   - **Settings** → **Git**
   - **Connect Git Repository**
   - Izaberi svoj GitHub repo
   - Vercel će automatski:
     - Detektovati React Router
     - Postaviti build settings
     - Deploy-ovati na svaki push

3. **Build Settings (automatski):**
   - Framework: React Router
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Install Command: `npm install`

## 📝 Environment Variables - Detalji

### **DATABASE_URL**
```
postgresql://user:password@host:5432/database
```
- Uzmi iz Neon Dashboard-a
- Format: `postgresql://username:password@host.neon.tech/dbname?sslmode=require`

### **AUTH_SECRET**
- Minimum 32 karaktera
- Generiši siguran: `openssl rand -base64 32`
- Ili koristi: https://generate-secret.vercel.app/32

### **AUTH_URL**
- URL tvoje Vercel aplikacije
- Format: `https://tvoj-projekat.vercel.app`
- Bez trailing slash

### **CLOUDINARY_***
- Uzmi iz Cloudinary Dashboard-a
- Settings → API Keys

### **NODE_ENV**
- `production` za production
- `development` za development

## 🔍 Troubleshooting

### **Problem: Build fails**

**Rešenje:**
1. Proveri build logs u Vercel dashboard-u
2. Proveri da li su sve dependencies u `package.json`
3. Proveri da li `package.json` ima build script:
   ```json
   {
     "scripts": {
       "build": "react-router build"
     }
   }
   ```

### **Problem: Environment variables ne rade**

**Rešenje:**
1. Proveri da li su postavljene za `Production` environment
2. Redeploy nakon postavljanja varijabli
3. Proveri da li su imena varijabli tačna (case-sensitive)
4. Proveri da li nema razmaka u vrednostima

### **Problem: Database connection error**

**Rešenje:**
1. Proveri `DATABASE_URL` format
2. Proveri da li Neon database dozvoljava konekcije
3. Proveri SSL settings u Neon (treba `?sslmode=require`)

### **Problem: 404 na API routes**

**Rešenje:**
1. Proveri da li su API rute u `src/app/api/` folderu
2. Proveri build logs
3. Proveri da li React Router detektuje API rute

## ✅ Checklist Pre Deploy-a

- [ ] Instaliran Vercel CLI
- [ ] Login na Vercel
- [ ] Kod je u Git-u (opciono, ali preporučeno)
- [ ] Environment variables su pripremljene
- [ ] Neon Database je spremna
- [ ] Cloudinary credentials su spremni

## ✅ Checklist Posle Deploy-a

- [ ] Aplikacija se učitava
- [ ] Environment variables su postavljene
- [ ] Database konekcija radi
- [ ] Login radi
- [ ] API endpointi rade
- [ ] Image upload radi
- [ ] HTTPS radi (automatski)

## 🎯 Quick Commands

```bash
# Deploy prvi put
vercel

# Production deploy
vercel --prod

# Dodaj environment variable
vercel env add VARIABLE_NAME production

# List environment variables
vercel env ls

# View logs
vercel logs

# Open dashboard
vercel dashboard
```

## 📚 Resursi

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Vercel Docs:** https://vercel.com/docs
- **React Router on Vercel:** https://vercel.com/docs/frameworks/react-router

---

## 💡 Rezime:

1. **`vercel login`** - Login na Vercel
2. **`cd apps/web`** - Idi u folder aplikacije
3. **`vercel`** - Deploy aplikacije
4. **Postavi environment variables** u dashboard-u
5. **`vercel --prod`** - Production deploy
6. **Proveri da li radi** - Otvori URL

**Vreme:** ~10 minuta za prvi deploy!

