# 🌐 Custom Domain Setup na Vercel

## 📋 Korak po Korak: Povezivanje svog domena

### **Korak 1: Deploy aplikacije na Vercel**

Prvo deploy-uj aplikaciju (ako već nisi):
```bash
vercel --prod
```

Dobićeš URL: `https://tvoj-projekat.vercel.app`

### **Korak 2: Dodaj domen u Vercel**

**Opcija A: Preko Dashboard-a (lakše)**

1. Idi na https://vercel.com/dashboard
2. Otvori svoj projekt
3. **Settings** → **Domains**
4. Klikni **Add Domain**
5. Unesi svoj domen (npr. `playbnb.com` ili `www.playbnb.com`)
6. Klikni **Add**

**Opcija B: Preko CLI**

```bash
vercel domains add playbnb.com
```

### **Korak 3: Vercel će dati DNS records**

Nakon dodavanja domena, Vercel će prikazati DNS records koje treba da postaviš:

**Primer DNS records koje će dati:**

```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

ILI

```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

### **Korak 4: Postavi DNS u svom DNS provider-u**

Idi u svoj DNS provider (gde si kupio domen):
- **Namecheap**
- **Cloudflare**
- **GoDaddy**
- **Google Domains**
- **Bilo koji drugi**

**Kako postaviti DNS:**

#### **Ako koristiš Cloudflare (preporučeno):**

1. Login na Cloudflare
2. Izaberi svoj domen
3. **DNS** → **Records**
4. Dodaj records koje je dao Vercel:

   **Za root domain (playbnb.com):**
   ```
   Type: CNAME
   Name: @
   Target: cname.vercel-dns.com
   Proxy: Off (ili Orange Cloud OFF)
   ```

   **Za www (www.playbnb.com):**
   ```
   Type: CNAME
   Name: www
   Target: cname.vercel-dns.com
   Proxy: Off (ili Orange Cloud OFF)
   ```

#### **Ako koristiš Namecheap:**

1. Login na Namecheap
2. **Domain List** → Izaberi domen
3. **Advanced DNS**
4. Dodaj records:

   **Za root domain:**
   ```
   Type: CNAME Record
   Host: @
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

   **Za www:**
   ```
   Type: CNAME Record
   Host: www
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

#### **Ako koristiš GoDaddy:**

1. Login na GoDaddy
2. **My Products** → **DNS**
3. **Records** → **Add**
4. Dodaj CNAME records koje je dao Vercel

### **Korak 5: Sačekaj DNS propagaciju**

- DNS propagacija traje **5 minuta do 48 sati**
- Obično je **15-30 minuta**
- Možeš proveriti status: https://dnschecker.org

### **Korak 6: Vercel automatski postavlja SSL**

- Vercel automatski kreira SSL sertifikat
- HTTPS će raditi automatski
- Nema potrebe za dodatnom konfiguracijom

### **Korak 7: Proveri da li radi**

Nakon propagacije:
1. Otvori `https://tvoj-domen.com` u browser-u
2. Trebalo bi da vidiš tvoju aplikaciju
3. HTTPS treba da radi automatski

## 🔧 Različite opcije za domen

### **Opcija 1: Root domain (playbnb.com)**

```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

**ILI** (ako CNAME ne radi za root):

```
Type: A
Name: @
Value: 76.76.21.21
```

### **Opcija 2: www subdomain (www.playbnb.com)**

```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### **Opcija 3: Oba (root + www)**

Postavi oba:
- Root domain: `playbnb.com`
- www: `www.playbnb.com`

Vercel automatski redirect-uje jedan na drugi.

## ⚙️ Vercel Domain Settings

U Vercel dashboard-u možeš:

1. **Redirect www to root** (ili obrnuto)
2. **Settings** → **Domains** → Configure
3. Izaberi redirect opciju

## 🔍 Troubleshooting

### **Problem: DNS ne propagira**

**Rešenje:**
- Sačekaj do 48 sati (obično 15-30 min)
- Proveri da li su DNS records tačno postavljeni
- Proveri na https://dnschecker.org

### **Problem: SSL sertifikat ne radi**

**Rešenje:**
- Vercel automatski postavlja SSL (može potrajati do 24h)
- Proveri u Vercel dashboard-u: Settings → Domains → SSL status
- Ako ne radi, kontaktiraj Vercel support

### **Problem: CNAME ne radi za root domain**

**Rešenje:**
- Neki DNS provideri ne dozvoljavaju CNAME za root
- Koristi A record umesto CNAME:
  ```
  Type: A
  Name: @
  Value: 76.76.21.21
  ```
- Ili koristi ALIAS/ANAME record (ako je dostupan)

### **Problem: Cloudflare Proxy blokira**

**Rešenje:**
- U Cloudflare DNS records, isključi Proxy (Orange Cloud OFF)
- CNAME mora biti "DNS only" (siva ikona, ne narandžasta)

## 📝 Primer: Cloudflare Setup

1. **Login na Cloudflare**
2. **DNS** → **Records**
3. **Add record:**

   **Record 1:**
   ```
   Type: CNAME
   Name: @
   Target: cname.vercel-dns.com
   Proxy status: DNS only (siva ikona)
   TTL: Auto
   ```

   **Record 2:**
   ```
   Type: CNAME
   Name: www
   Target: cname.vercel-dns.com
   Proxy status: DNS only (siva ikona)
   TTL: Auto
   ```

4. **Sačekaj propagaciju** (15-30 min)
5. **Proveri:** `https://tvoj-domen.com`

## 📝 Primer: Namecheap Setup

1. **Login na Namecheap**
2. **Domain List** → Izaberi domen
3. **Advanced DNS**
4. **Add New Record:**

   **Record 1:**
   ```
   Type: CNAME Record
   Host: @
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

   **Record 2:**
   ```
   Type: CNAME Record
   Host: www
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

5. **Save**
6. **Sačekaj propagaciju**

## ✅ Checklist

- [ ] Deploy aplikacije na Vercel
- [ ] Dodaj domen u Vercel dashboard
- [ ] Kopiraj DNS records iz Vercel-a
- [ ] Postavi DNS records u DNS provider-u
- [ ] Sačekaj DNS propagaciju (15-30 min)
- [ ] Proveri da li domen radi
- [ ] Proveri da li HTTPS radi

## 🔗 Resursi

- **Vercel Domains Docs:** https://vercel.com/docs/concepts/projects/domains
- **DNS Checker:** https://dnschecker.org
- **Cloudflare Docs:** https://developers.cloudflare.com/dns/

---

## 💡 Rezime:

1. **Dodaj domen u Vercel** (Settings → Domains)
2. **Kopiraj DNS records** koje daje Vercel
3. **Postavi DNS u svom provider-u** (Cloudflare/Namecheap/GoDaddy)
4. **Sačekaj propagaciju** (15-30 min)
5. **SSL automatski** - Vercel postavlja HTTPS

**Vreme:** ~30 minuta ukupno (većinom čekanje DNS propagacije)

