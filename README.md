# Simple CRUD Fullstack (Split Frontend dan Backend)

Project ini adalah aplikasi CRUD sederhana dengan pemisahan frontend dan backend, sehingga keduanya bisa dideploy di node atau server yang berbeda.

## Teknologi

- Backend: Express.js
- Frontend: Vite + Vanilla JavaScript
- Penyimpanan data: file JSON (`backend/src/db.json`)
- Format ID data baru: ULID

## Fitur Utama

- CRUD item (create, read, update, delete)
- ID item baru menggunakan ULID (contoh: `01KQXNYHXKY9C8RVRPSR0JZEWD`)
- Log transaksi di frontend:
  - Tampil di panel "Log Transaksi Frontend"
  - Tampil juga di browser console
- Log transaksi di backend:
  - Ringkasan request (`method`, `url`, `status`, `duration`)
  - Log hasil transaksi per aksi CRUD (berhasil/gagal)

## Struktur Folder Aktual

```txt
demo-project/
├─ .gitignore
├─ README.md
├─ backend/
│  ├─ .env.example
│  ├─ Dockerfile
│  ├─ package.json
│  └─ src/
│     ├─ app.js
│     ├─ server.js
│     ├─ db.json
│     ├─ controllers/
│     ├─ repositories/
│     └─ routes/
└─ frontend/
   ├─ .env.example
   ├─ Dockerfile
   ├─ index.html
   ├─ nginx.conf
   ├─ package.json
   ├─ vite.config.js
   └─ src/
      ├─ main.js
      └─ style.css
```

## Menjalankan di Lokal

### 1) Jalankan Backend

```bash
cd backend
# Linux/macOS: cp .env.example .env
# Windows (PowerShell): Copy-Item .env.example .env
npm install
npm run dev
```

Default backend URL: `http://localhost:3000`

Setelan environment backend:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

### 2) Jalankan Frontend

```bash
cd frontend
# Linux/macOS: cp .env.example .env
# Windows (PowerShell): Copy-Item .env.example .env
npm install
npm run dev
```

Default frontend URL: `http://localhost:5173`

Setelan environment frontend:

```env
VITE_API_URL=http://localhost:3000/api
```

Jika backend dideploy di node lain, ganti `VITE_API_URL` dengan domain atau IP backend tersebut.

## Endpoint API

- `GET /api/items`
- `GET /api/items/:id`
- `POST /api/items`
- `PUT /api/items/:id`
- `DELETE /api/items/:id`

Contoh payload create atau update:

```json
{
  "title": "Belajar fullstack",
  "description": "Pisah deployment frontend backend"
}
```

## Deploy Terpisah dengan Docker

### Backend

```bash
cd backend
docker build -t crud-backend .
docker run -d -p 3000:3000 --name crud-backend crud-backend
```

### Frontend

Pastikan nilai `VITE_API_URL` sudah menunjuk ke backend production sebelum build.

```bash
cd frontend
docker build -t crud-frontend .
docker run -d -p 8080:80 --name crud-frontend crud-frontend
```

Akses frontend di `http://localhost:8080`.

## Contoh Output Log

### Frontend (Browser Console)

Contoh log saat transaksi berhasil:

```txt
[FRONTEND] POST /items BERHASIL - Item baru: Barang Baru
[FRONTEND] GET /items BERHASIL - Total data: 3
[FRONTEND] PUT /items/:id BERHASIL - Item 01KQXNYHXKY9C8RVRPSR0JZEWD diperbarui.
```

Contoh log saat transaksi gagal:

```txt
[FRONTEND] DELETE /items/:id GAGAL - Item tidak ditemukan.
[FRONTEND] VALIDASI FORM GAGAL - Title wajib diisi.
```

Selain di console, riwayat transaksi frontend juga tampil di panel "Log Transaksi Frontend" pada halaman aplikasi.

### Backend (Terminal Server)

Contoh log ringkasan request:

```txt
[BACKEND][BERHASIL] POST /api/items - 201 (8ms)
[BACKEND][BERHASIL] GET /api/items - 200 (2ms)
[BACKEND][GAGAL] GET /api/items/abc123 - 404 (1ms)
```

Contoh log hasil transaksi CRUD:

```txt
[BACKEND][TRANSAKSI][BERHASIL] POST /api/items - Item baru 01KQXNYHXKY9C8RVRPSR0JZEWD
[BACKEND][TRANSAKSI][BERHASIL] DELETE /api/items/:id - Item 01KQXNYHXKY9C8RVRPSR0JZEWD dihapus
[BACKEND][TRANSAKSI][GAGAL] PUT /api/items/:id - ID abc123 tidak ditemukan
```

## Catatan

- Data lama dengan format ID non-ULID tetap bisa dibaca dan diupdate.
- Data baru yang dibuat setelah update akan menggunakan ULID.
- Untuk production yang lebih andal, sebaiknya ganti penyimpanan JSON ke database seperti PostgreSQL atau MySQL.
