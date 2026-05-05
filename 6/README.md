# Restorāns Atlas — eksāmena projekts

Projekts ir restorāna tīmekļa vietne ar reģistrāciju, pieslēgšanos, lietotāju lomām, administratora paneli, ēdienu pārvaldību un galdiņu rezervācijām.

## Tehnoloģijas

- HTML, CSS, JavaScript
- Node.js + Express
- MySQL
- bcrypt paroles šifrēšanai
- JWT lietotāja sesijai

## Datu bāzes tabulas

- `roles` — lietotāju lomas (`admin`, `user`)
- `users` — lietotāji
- `dishes` — ēdienu kartītes
- `bookings` — galdiņu rezervācijas

## Palaišana

1. Instalē Node.js un MySQL.
2. MySQL programmā izpildi `database.sql`.
3. Projekta mapē izveido `.env` failu pēc `.env.example` parauga.
4. Instalē bibliotēkas:

```bash
npm install
```

5. Palaid serveri:

```bash
npm start
```

6. Atver pārlūkā:

```text
http://localhost:3000
```

## Admin konts

Serveris automātiski izveido administratoru, ja tāds vēl nav datu bāzē.

- E-pasts: `admin@atlas.lv`
- Parole: `admin123`

## Funkcionalitāte

- lietotāju reģistrācija
- pieslēgšanās ar e-pastu un paroli
- lomas: parasts lietotājs un administrators
- administratora panelis redzams tikai administratoram
- ēdienu pievienošana un dzēšana
- rezervāciju izveide
- rezervāciju statusa maiņa
- rezervāciju dzēšana
- meklēšana ēdienu kartītēs
