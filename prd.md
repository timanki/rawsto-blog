# Product Requirements Document (PRD)

## Multilingual Blog & CMS Berbasis Astro dan Cloudflare

**Versi:** 1.0\
**Tanggal:** 29 Desember 2026\
**Status:** Draft untuk persetujuan dan panduan implementasi

------------------------------------------------------------------------

## 1. Ringkasan Produk

Produk ini adalah platform blog multilingual yang dilengkapi Content
Management System (CMS) mandiri. Platform dirancang menggunakan Astro,
TypeScript, Tailwind CSS, dan infrastruktur serverless Cloudflare.

Sistem memungkinkan admin mengelola artikel dalam beberapa bahasa dari
satu dashboard. Setiap terjemahan terhubung dengan satu artikel utama,
tetapi dapat memiliki judul, slug, isi, metadata SEO, dan status
publikasi yang berbeda.

Prioritas produk:

-   Performa tinggi dan HTML yang SEO-friendly.
-   Pengelolaan konten multilingual yang terstruktur.
-   Infrastruktur serverless dengan biaya awal serendah mungkin.
-   Penggunaan Cloudflare Free Plan selama kebutuhan masih berada dalam
    kuota.
-   Arsitektur modular yang dapat dikembangkan tanpa perlu mengganti
    fondasi teknologi.

### 1.1 Tujuan

1.  Menyediakan blog publik dengan dukungan banyak bahasa.
2.  Menyediakan CMS untuk membuat, mengedit, menerjemahkan, dan
    menerbitkan artikel.
3.  Memastikan setiap versi bahasa memiliki URL dan metadata SEO yang
    sesuai.
4.  Menyimpan data terstruktur di Cloudflare D1.
5.  Menyimpan gambar dan aset media di Cloudflare R2.
6.  Men-deploy aplikasi melalui GitHub ke Cloudflare Workers.
7.  Menjaga aplikasi tetap kompatibel dengan batas penggunaan Cloudflare
    Free Plan.

### 1.2 Bukan Tujuan MVP

Hal-hal berikut tidak termasuk kebutuhan wajib versi pertama:

-   Multi-tenant CMS untuk banyak website/domain.
-   Sistem langganan atau pembayaran.
-   Komentar publik dan forum diskusi.
-   Aplikasi mobile native.
-   Workflow editorial kompleks dengan banyak level persetujuan.
-   Terjemahan otomatis berbasis AI.
-   Sistem analitik pengunjung pengganti Google Analytics.
-   Pencarian full-text berskala besar.

Fitur tersebut dapat dipertimbangkan untuk versi berikutnya.

------------------------------------------------------------------------

## 2. Target Pengguna dan Hak Akses

### 2.1 Admin

Admin memiliki akses penuh untuk:

-   Mengelola artikel dan seluruh terjemahannya.
-   Mengelola kategori, tag, dan media.
-   Mengelola bahasa aktif.
-   Mengelola pengguna dan pengaturan website.
-   Mengatur metadata SEO.
-   Menerbitkan, membatalkan publikasi, dan menghapus konten.

### 2.2 Editor / Author

Role ini disiapkan agar dapat digunakan ketika jumlah pengelola konten
bertambah.

Hak akses yang direncanakan:

-   Membuat dan mengedit artikel.
-   Mengelola terjemahan artikel sesuai izin.
-   Mengunggah media.
-   Menyimpan artikel sebagai draft.
-   Tidak dapat mengubah pengaturan sistem atau mengelola akun admin,
    kecuali diberi izin khusus.

Untuk MVP, minimal tersedia satu akun Admin. Role Author dan Editor
dapat diimplementasikan secara sederhana atau diaktifkan setelah fondasi
CMS stabil.

### 2.3 Pengunjung

Pengunjung dapat:

-   Membaca artikel.
-   Melihat artikel berdasarkan kategori dan tag.
-   Berpindah bahasa.
-   Mengakses RSS feed.
-   Mengakses sitemap dan metadata SEO publik.

Pengunjung tidak memerlukan akun.

------------------------------------------------------------------------

## 3. Keputusan Arsitektur

### 3.1 Stack Teknologi

  -----------------------------------------------------------------------
  Komponen                Teknologi               Tanggung jawab
  ----------------------- ----------------------- -----------------------
  Web framework           Astro                   Halaman publik dan
                                                  dashboard CMS

  Bahasa                  TypeScript              Type safety

  CSS                     Tailwind CSS            Styling dan responsive
                                                  layout

  Runtime / hosting       Cloudflare Workers      SSR, API, dan
                                                  server-side logic

  Database                Cloudflare D1           Data konten dan
                                                  konfigurasi

  ORM                     Drizzle ORM             Schema, query, dan
                                                  migration

  Object storage          Cloudflare R2           Gambar dan file media

  Cache                   Cloudflare Cache API    Cache halaman publik
                                                  dan respons tertentu

  Key-value storage       Cloudflare KV           Cache konfigurasi atau
                                                  data yang cocok

  Validasi                Zod                     Validasi input dan data

  CLI                     Wrangler                Development dan
                                                  deployment

  Version control         GitHub                  Source code dan
                                                  workflow
  -----------------------------------------------------------------------

### 3.2 Prinsip Arsitektur

-   Satu aplikasi Astro untuk frontend publik dan dashboard CMS.
-   Astro berjalan di Cloudflare Workers menggunakan adapter resmi.
-   Database diakses melalui Drizzle ORM dan binding D1.
-   File media disimpan di R2, bukan sebagai blob di D1.
-   Halaman publik menggunakan strategi caching yang aman.
-   Operasi admin dan endpoint yang memerlukan autentikasi tidak boleh
    tercache secara publik.
-   Semua perubahan schema database dikelola melalui migration yang
    tersimpan di Git.
-   Hindari ketergantungan pada API Node.js yang tidak kompatibel dengan
    Cloudflare Workers.

### 3.3 Rendering

Strategi yang dipilih adalah hybrid rendering.

  Halaman              Strategi
  -------------------- ----------------------------
  Homepage             SSR dengan caching
  Blog listing         SSR dengan caching
  Detail artikel       SSR dengan caching
  Kategori             SSR dengan caching
  Tag                  SSR dengan caching
  About                Prerender / SSG
  Privacy Policy       Prerender / SSG
  Terms & Conditions   Prerender / SSG
  Sitemap XML          Dynamic
  RSS feed             Dynamic atau cache
  Admin dashboard      SSR, tidak di-cache publik

Halaman konten diambil dari D1 sehingga artikel yang baru diterbitkan
dapat tersedia tanpa rebuild seluruh website.

------------------------------------------------------------------------

## 4. Sistem Multilingual dan URL

### 4.1 Bahasa

Sistem harus mendukung bahasa yang dapat dikonfigurasi dari CMS.

Bahasa awal yang direncanakan:

-   Indonesia (`id`)
-   English (`en`)
-   Español (`es`)

Daftar ini merupakan konfigurasi awal, bukan batas permanen. Admin dapat
mengaktifkan bahasa lain tanpa mengubah struktur database.

Setiap bahasa memiliki:

-   Language code.
-   Nama bahasa.
-   Native name.
-   Status aktif/nonaktif.
-   Penanda bahasa default.

### 4.2 Struktur URL

Gunakan prefix bahasa pada URL.

Contoh:

``` text
example.com/
example.com/id/
example.com/en/
example.com/es/

example.com/id/blog/cara-membuat-website/
example.com/en/blog/how-to-create-a-website/
example.com/es/blog/como-crear-un-sitio-web/

example.com/id/category/tutorial/
example.com/en/category/tutorials/
```

Ketentuan:

1.  Setiap halaman konten memiliki satu bahasa yang jelas.
2.  Slug dapat berbeda antarbahasa.
3.  Slug harus unik dalam ruang lingkup bahasa dan jenis konten yang
    relevan.
4.  Bahasa default dapat menggunakan root `/` atau prefix `/id/`. Untuk
    konsistensi implementasi awal, gunakan prefix bahasa pada seluruh
    halaman, dengan root `/` diarahkan ke bahasa default.
5.  Redirect root harus menggunakan konfigurasi bahasa default, bukan
    menebak bahasa browser secara agresif.
6.  Jika versi terjemahan tidak tersedia, language switcher tidak boleh
    mengarah ke halaman yang tidak ada.
7.  URL lama yang berubah harus dapat diarahkan melalui mekanisme
    redirect.

### 4.3 Relasi Terjemahan

Satu artikel utama dapat memiliki banyak versi bahasa.

Contoh:

  Artikel utama   Bahasa   Slug
  --------------- -------- -------------------------
  1001            id       cara-membuat-website
  1001            en       how-to-create-a-website
  1001            es       como-crear-un-sitio-web

Setiap versi bahasa memiliki konten dan status publikasi sendiri.
Artikel bahasa Indonesia dapat berstatus published sementara terjemahan
Inggris masih draft.

### 4.4 Language Switcher

Language switcher harus:

-   Menampilkan bahasa yang aktif.
-   Mengetahui terjemahan yang tersedia untuk halaman saat ini.
-   Mengarahkan ke URL terjemahan yang sesuai.
-   Tidak menampilkan link rusak untuk terjemahan yang belum tersedia.
-   Memiliki fallback yang jelas, misalnya ke homepage bahasa tujuan.

------------------------------------------------------------------------

## 5. Persyaratan Fungsional Blog Publik

### 5.1 Homepage

Homepage minimal menampilkan:

-   Identitas website dan navigasi.
-   Pilihan bahasa.
-   Artikel terbaru.
-   Area artikel unggulan (opsional).
-   Daftar kategori (opsional).
-   Footer dan navigasi halaman kebijakan.

Konten homepage mengikuti bahasa aktif.

### 5.2 Blog Listing

Halaman listing menampilkan:

-   Judul halaman.
-   Daftar artikel berdasarkan bahasa aktif.
-   Featured image jika tersedia.
-   Judul, excerpt, tanggal publikasi, dan kategori.
-   Pagination.
-   Empty state ketika belum ada artikel.

Artikel draft, scheduled, atau unpublished tidak boleh terlihat oleh
pengunjung publik.

### 5.3 Detail Artikel

Halaman artikel menampilkan:

-   Judul.
-   Excerpt atau ringkasan.
-   Featured image.
-   Isi artikel.
-   Author.
-   Tanggal publikasi dan tanggal pembaruan jika relevan.
-   Kategori dan tag.
-   Breadcrumb.
-   Link ke terjemahan yang tersedia.
-   Metadata SEO dan structured data.

Konten harus dirender dengan aman. HTML dari editor harus disanitasi
atau dibatasi melalui format konten yang tervalidasi.

### 5.4 Kategori

-   Kategori memiliki identitas utama yang sama antarbahasa.
-   Nama dan slug kategori disimpan per bahasa.
-   Kategori dapat memiliki parent category.
-   Halaman kategori hanya menampilkan artikel yang dipublikasikan dalam
    bahasa aktif.
-   Kategori tanpa artikel memiliki empty state atau dapat diarahkan
    sesuai kebijakan SEO.

### 5.5 Tag

-   Tag memiliki identitas utama.
-   Nama dan slug dapat diterjemahkan.
-   Artikel dapat memiliki banyak tag.
-   Halaman tag hanya menampilkan artikel yang published dalam bahasa
    aktif.

### 5.6 Pencarian

Pencarian sederhana dapat disediakan sebagai fitur MVP lanjutan:

-   Mencari judul dan excerpt berdasarkan bahasa aktif.
-   Hasil hanya menampilkan artikel published.
-   Query divalidasi dan dibatasi panjangnya.
-   Implementasi awal dapat menggunakan query D1 terindeks.
-   Jika kebutuhan pencarian meningkat, evaluasi layanan pencarian
    eksternal atau indeks khusus.

------------------------------------------------------------------------

## 6. Persyaratan Fungsional CMS

### 6.1 Authentication

CMS wajib memiliki autentikasi.

Kebutuhan minimum:

-   Login dengan kredensial.
-   Logout.
-   Session yang aman.
-   Password disimpan menggunakan password hashing yang kuat.
-   Proteksi halaman admin dan API.
-   Proteksi terhadap brute-force login.
-   Cookie session menggunakan atribut `HttpOnly`, `Secure`, dan
    `SameSite` yang sesuai.
-   Tidak menyimpan password atau token rahasia di source code.

Implementasi authentication harus menggunakan mekanisme yang kompatibel
dengan Cloudflare Workers. Jangan mengasumsikan library berbasis Node.js
dapat berjalan tanpa pengujian.

### 6.2 Dashboard

Dashboard menampilkan ringkasan:

-   Total artikel.
-   Artikel published.
-   Artikel draft.
-   Artikel berdasarkan bahasa.
-   Artikel yang belum memiliki terjemahan.
-   Aktivitas konten terbaru.

Statistik dapat ditambahkan bertahap dan tidak boleh membuat dashboard
menjalankan query berat yang tidak diperlukan.

### 6.3 Manajemen Artikel

Admin dapat:

-   Membuat artikel baru.
-   Mengedit artikel.
-   Menghapus artikel.
-   Menyimpan draft.
-   Menerbitkan artikel.
-   Membatalkan publikasi.
-   Menjadwalkan publikasi jika dijadikan bagian MVP.
-   Menentukan author.
-   Menentukan featured image.
-   Mengatur kategori dan tag.
-   Melihat preview artikel.

Field artikel utama:

-   ID.
-   Status umum jika diperlukan.
-   Author.
-   Created at.
-   Updated at.

Field terjemahan artikel:

-   Post ID.
-   Language ID.
-   Title.
-   Slug.
-   Excerpt.
-   Content.
-   Featured image reference jika berbeda per bahasa.
-   Status publikasi.
-   Published at.
-   Meta title.
-   Meta description.
-   Canonical URL jika diperlukan.
-   Created at.
-   Updated at.

Status terjemahan minimal:

-   `draft`
-   `published`
-   `scheduled` (opsional untuk MVP)

Status `archived` dapat ditambahkan jika diperlukan.

### 6.4 Manajemen Terjemahan

CMS harus menyediakan tampilan seluruh versi bahasa dalam satu artikel.

Admin dapat:

-   Menambahkan terjemahan.
-   Mengedit terjemahan.
-   Melihat status tiap bahasa.
-   Melihat bahasa yang belum diterjemahkan.
-   Mengubah slug per bahasa.
-   Mengatur SEO metadata per bahasa.
-   Menerbitkan terjemahan secara independen.

Sistem tidak boleh menganggap terjemahan otomatis selalu tersedia atau
selalu benar.

### 6.5 Editor Artikel

Editor yang direkomendasikan: TipTap.

Kebutuhan editor:

-   Heading.
-   Paragraph.
-   Bold dan italic.
-   Ordered dan unordered list.
-   Link.
-   Blockquote.
-   Image.
-   Table.
-   Code block.
-   Horizontal divider.
-   Undo dan redo.
-   Preview konten.

Format penyimpanan konten harus ditentukan sebelum implementasi.
Rekomendasi awal adalah menyimpan struktur JSON TipTap yang tervalidasi,
atau HTML yang sudah disanitasi. Jangan mencampur format tanpa aturan
migrasi.

### 6.6 Media Library

Media disimpan di Cloudflare R2.

Fitur:

-   Upload gambar.
-   Melihat daftar media.
-   Preview gambar.
-   Mengubah alt text.
-   Menghapus media.
-   Memilih featured image.
-   Menyimpan metadata file di D1.

Metadata media minimal:

-   ID.
-   Object key.
-   Original filename.
-   MIME type.
-   File size.
-   Width dan height jika tersedia.
-   Alt text.
-   Uploaded by.
-   Created at.

Persyaratan keamanan:

-   Validasi MIME type dan ukuran file.
-   Jangan hanya mempercayai ekstensi file.
-   Batasi tipe file yang diizinkan.
-   Gunakan object key yang tidak mudah ditebak.
-   Pastikan upload dan delete hanya dapat dilakukan oleh pengguna
    terautentikasi.
-   Jangan mengekspos kredensial R2 ke browser.
-   Tentukan strategi URL publik melalui custom domain atau mekanisme
    delivery yang sesuai.

### 6.7 Manajemen Kategori dan Tag

Admin dapat:

-   Membuat kategori dan tag.
-   Mengedit nama dan slug tiap bahasa.
-   Menentukan parent category.
-   Menghubungkan artikel dengan kategori dan tag.
-   Menghapus kategori atau tag dengan pemeriksaan relasi terlebih
    dahulu.

### 6.8 Pengaturan Website

Pengaturan minimum:

-   Site name.
-   Site description.
-   Default language.
-   Daftar bahasa aktif.
-   Site URL.
-   Logo dan favicon.
-   Default SEO metadata.
-   Social sharing image.
-   Pengaturan pagination.

------------------------------------------------------------------------

## 7. Rancangan Database

Database menggunakan Cloudflare D1 dengan Drizzle ORM.

### 7.1 Tabel Utama

#### `languages`

  Kolom         Keterangan
  ------------- ---------------------------------
  id            Primary key
  code          Kode bahasa unik, misalnya `id`
  name          Nama bahasa
  native_name   Nama asli bahasa
  is_default    Penanda bahasa default
  is_active     Status bahasa
  created_at    Waktu dibuat
  updated_at    Waktu diperbarui

#### `users`

  Kolom           Keterangan
  --------------- ----------------------------
  id              Primary key
  name            Nama pengguna
  email           Email unik
  password_hash   Hash password
  role            Admin, editor, atau author
  is_active       Status akun
  created_at      Waktu dibuat
  updated_at      Waktu diperbarui

#### `posts`

Mewakili identitas artikel utama yang menghubungkan seluruh
terjemahannya.

  Kolom        Keterangan
  ------------ ------------------
  id           Primary key
  author_id    Relasi ke users
  created_at   Waktu dibuat
  updated_at   Waktu diperbarui

#### `post_translations`

  Kolom               Keterangan
  ------------------- -----------------------------
  id                  Primary key
  post_id             Relasi ke posts
  language_id         Relasi ke languages
  title               Judul
  slug                Slug per bahasa
  excerpt             Ringkasan
  content             Isi artikel
  status              Status publikasi
  featured_media_id   Relasi media
  meta_title          SEO title
  meta_description    SEO description
  canonical_url       Canonical override opsional
  published_at        Waktu publikasi
  created_at          Waktu dibuat
  updated_at          Waktu diperbarui

Constraint penting:

-   Unique `(post_id, language_id)`.
-   Unique `(language_id, slug)`.
-   Index untuk `(language_id, status, published_at)`.
-   Index untuk `post_id`.

#### `categories`

  Kolom        Keterangan
  ------------ ---------------------------
  id           Primary key
  parent_id    Parent category, nullable
  created_at   Waktu dibuat
  updated_at   Waktu diperbarui

#### `category_translations`

  Kolom         Keterangan
  ------------- ----------------------
  id            Primary key
  category_id   Relasi ke categories
  language_id   Relasi ke languages
  name          Nama kategori
  slug          Slug kategori

Constraint penting: unique `(category_id, language_id)` dan
`(language_id, slug)`.

#### `tags`

  Kolom        Keterangan
  ------------ ------------------
  id           Primary key
  created_at   Waktu dibuat
  updated_at   Waktu diperbarui

#### `tag_translations`

  Kolom         Keterangan
  ------------- ---------------------
  id            Primary key
  tag_id        Relasi ke tags
  language_id   Relasi ke languages
  name          Nama tag
  slug          Slug tag

#### `post_categories`

Tabel relasi many-to-many antara post dan category. Relasi sebaiknya
menggunakan `post_id` agar kategori yang sama berlaku untuk seluruh
terjemahan artikel, kecuali ada kebutuhan kategori berbeda per bahasa.

#### `post_tags`

Tabel relasi many-to-many antara post dan tag.

#### `media`

Menyimpan metadata file di R2, bukan isi file.

#### `post_revisions`

Menyimpan histori perubahan konten terjemahan. Setiap revision harus
merujuk ke `post_translation_id`.

#### `settings`

Menyimpan konfigurasi website yang dapat diubah dari CMS.

#### `sessions`

Menyimpan session autentikasi jika menggunakan database-backed sessions.
Token session harus disimpan dalam bentuk hash jika desain autentikasi
memungkinkan.

### 7.2 Catatan Desain Database

-   Gunakan foreign key dan unique constraints.
-   Aktifkan foreign key enforcement sesuai konfigurasi D1.
-   Tentukan perilaku delete secara eksplisit.
-   Gunakan integer timestamp atau format waktu yang konsisten.
-   Jangan menyimpan array relasi sebagai string JSON jika relasi
    tersebut perlu dicari atau difilter.
-   Tambahkan index berdasarkan pola query aktual.
-   Hindari query N+1 pada halaman listing.
-   Gunakan pagination berbasis limit dan offset pada tahap awal;
    pertimbangkan cursor pagination jika data membesar.

------------------------------------------------------------------------

## 8. SEO dan Indexability

SEO merupakan kebutuhan inti, bukan fitur tambahan.

### 8.1 Metadata Per Bahasa

Setiap halaman harus memiliki:

-   Title.
-   Meta description.
-   Canonical URL.
-   Open Graph title.
-   Open Graph description.
-   Open Graph image.
-   Twitter/X card metadata.
-   Language attribute pada elemen HTML.

Metadata artikel harus berasal dari terjemahan yang sedang ditampilkan.

### 8.2 Hreflang

Setiap versi artikel yang sudah published harus menampilkan alternate
links untuk seluruh versi bahasa yang published dan memiliki URL valid.

Contoh:

``` html
<link rel="alternate" hreflang="id"
  href="https://example.com/id/blog/artikel/" />

<link rel="alternate" hreflang="en"
  href="https://example.com/en/blog/article/" />

<link rel="alternate" hreflang="x-default"
  href="https://example.com/" />
```

Aturan:

-   Hreflang harus reciprocal.
-   Jangan menautkan versi draft.
-   Canonical setiap terjemahan mengarah ke URL versi bahasa itu
    sendiri, kecuali ada alasan khusus.
-   Jangan mengarahkan semua terjemahan ke canonical bahasa default.

### 8.3 Sitemap

Sediakan XML sitemap yang dapat diakses crawler.

Sitemap harus:

-   Hanya berisi URL publik yang valid.
-   Mengecualikan draft dan unpublished content.
-   Menyediakan alternate language references.
-   Menyertakan `lastmod` jika data pembaruan valid.
-   Memiliki mekanisme pemisahan sitemap jika jumlah URL besar.
-   Tidak menampilkan URL admin atau endpoint privat.

### 8.4 Structured Data

Gunakan JSON-LD yang sesuai:

-   `Organization` atau `WebSite` untuk identitas website.
-   `BreadcrumbList` untuk breadcrumb.
-   `BlogPosting` atau `Article` untuk detail artikel.

Data structured harus konsisten dengan konten yang benar-benar terlihat
di halaman.

### 8.5 RSS dan Robots

-   Sediakan RSS feed per bahasa.
-   `robots.txt` menunjuk ke sitemap.
-   Halaman admin, login, dan endpoint privat tidak boleh diindeks.
-   Jangan mengandalkan robots.txt sebagai pengganti autentikasi.

------------------------------------------------------------------------

## 9. Caching dan Performa

### 9.1 Caching

Caching diterapkan terutama pada halaman publik.

Strategi:

-   Cache halaman artikel dan listing dengan TTL yang terukur.
-   Cache query yang sering digunakan jika sesuai.
-   Invalidasi atau purge cache saat artikel diterbitkan, diperbarui,
    atau dibatalkan publikasinya.
-   Jangan cache respons admin, session, atau data privat.
-   Pastikan cache key membedakan bahasa dan URL.

### 9.2 Optimasi Database

-   Ambil kolom yang diperlukan saja.
-   Gunakan index untuk filter bahasa, status, slug, dan tanggal
    publikasi.
-   Gunakan pagination.
-   Hindari query berulang untuk setiap item listing.
-   Batasi jumlah relasi yang diambil.
-   Gunakan prepared statements melalui Drizzle.
-   Pantau rows read dan rows written D1.

### 9.3 Optimasi Frontend

-   Minimalkan JavaScript client-side.
-   Gunakan komponen Astro untuk konten yang tidak memerlukan
    interaktivitas.
-   Optimalkan ukuran gambar.
-   Gunakan lazy loading untuk gambar non-kritis.
-   Tetapkan width dan height gambar untuk mengurangi layout shift.
-   Gunakan font yang efisien.
-   Hindari mengirim library besar yang tidak dibutuhkan.

------------------------------------------------------------------------

## 10. Keamanan

Persyaratan minimum:

1.  Seluruh halaman admin dilindungi autentikasi.
2.  Semua endpoint mutasi memvalidasi session dan hak akses.
3.  Validasi input menggunakan schema validation.
4.  Proteksi CSRF untuk operasi berbasis cookie session.
5.  Rate limiting untuk login dan endpoint sensitif.
6.  Password menggunakan hash yang kuat.
7.  Secret disimpan melalui Cloudflare secrets, bukan di Git.
8.  Upload media memvalidasi file dan ukuran.
9.  Konten HTML disanitasi sebelum ditampilkan.
10. Query database menggunakan parameter binding.
11. Error produksi tidak menampilkan stack trace atau secret.
12. Gunakan security headers yang sesuai.
13. Backup dan prosedur pemulihan database direncanakan.

Cloudflare Turnstile dapat dipertimbangkan untuk melindungi form login
atau form publik dari bot, tetapi tidak menggantikan autentikasi dan
rate limiting.

------------------------------------------------------------------------

## 11. Deployment dan Environment

### 11.1 Environment

Minimal tersedia:

-   Local development.
-   Preview / staging.
-   Production.

Setiap environment harus memiliki konfigurasi dan binding yang jelas.
Gunakan database D1 terpisah untuk development dan production agar
pengujian tidak mengubah data produksi.

### 11.2 GitHub Workflow

Alur yang direncanakan:

1.  Developer membuat branch.
2.  Perubahan diuji secara lokal.
3.  Pull request dibuat.
4.  Build dan pemeriksaan TypeScript dijalankan.
5.  Preview deployment dilakukan bila tersedia.
6.  Perubahan digabung ke branch production.
7.  Deployment production dijalankan.
8.  Migration production diterapkan melalui langkah deployment yang
    terkontrol.

Migration database production tidak boleh dijalankan sembarangan sebelum
build dan perubahan schema diverifikasi.

### 11.3 Cloudflare Bindings

Binding yang direncanakan:

-   `DB`: D1 database.
-   `MEDIA`: R2 bucket.
-   `CACHE`: KV namespace jika dibutuhkan.

Nama binding harus konsisten antara konfigurasi Wrangler dan kode
TypeScript.

### 11.4 Kompatibilitas Free Plan

MVP harus dioptimalkan untuk Cloudflare Free Plan.

Kuota dan harga dapat berubah; angka terbaru harus diverifikasi di
halaman pricing resmi sebelum deployment atau keputusan biaya.

Hal yang perlu dipantau:

-   Workers requests dan CPU time.
-   D1 rows read, rows written, dan storage.
-   R2 storage dan operasi.
-   KV reads dan writes.
-   Batas ukuran request dan upload.
-   Batas eksekusi dan kompatibilitas runtime.

Sistem tidak boleh mengasumsikan semua layanan Cloudflare memiliki free
allowance tanpa batas. R2 dan layanan tertentu dapat memerlukan
pengaturan billing meskipun penggunaan masih dalam kuota gratis.

------------------------------------------------------------------------

## 12. Non-Functional Requirements

### 12.1 Performance

-   Halaman publik harus ringan dan cepat.
-   Konten utama harus tersedia sebagai HTML yang dapat dibaca crawler.
-   Interaksi client-side hanya digunakan jika diperlukan.
-   Gambar dioptimalkan untuk ukuran dan format yang sesuai.
-   Query database tidak boleh mengambil data berlebihan.

### 12.2 Reliability

-   Error database ditangani dengan fallback yang sesuai.
-   Halaman tidak ditemukan mengembalikan HTTP 404 yang benar.
-   Konten unpublished tidak boleh bocor melalui cache.
-   Deployment dan migration harus dapat dilacak.
-   Tersedia prosedur backup dan restore.

### 12.3 Maintainability

-   TypeScript strict mode.
-   Schema database terpusat.
-   Query dipisahkan dari komponen UI.
-   Komponen reusable.
-   Validasi input terpusat.
-   Environment variables dan bindings terdokumentasi.
-   Migration disimpan di repository.

### 12.4 Accessibility

-   Navigasi dapat digunakan dengan keyboard.
-   Form memiliki label.
-   Gambar memiliki alt text yang sesuai.
-   Kontras warna memadai.
-   Struktur heading semantik.
-   Status dan error form dapat dipahami pembaca layar.

------------------------------------------------------------------------

## 13. Struktur Project yang Direkomendasikan

``` text
multilingual-blog/
├── drizzle/
│   └── migrations/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── blog/
│   │   ├── navigation/
│   │   ├── seo/
│   │   └── ui/
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   ├── BlogLayout.astro
│   │   └── AdminLayout.astro
│   ├── pages/
│   │   ├── [lang]/
│   │   │   ├── index.astro
│   │   │   ├── blog/
│   │   │   │   └── [slug].astro
│   │   │   ├── category/
│   │   │   │   └── [slug].astro
│   │   │   └── tag/
│   │   │       └── [slug].astro
│   │   ├── admin/
│   │   ├── api/
│   │   ├── sitemap.xml.ts
│   │   └── rss.xml.ts
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema/
│   │   └── queries/
│   ├── lib/
│   │   ├── auth/
│   │   ├── i18n/
│   │   ├── seo/
│   │   ├── storage/
│   │   └── validation/
│   ├── middleware.ts
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── drizzle.config.ts
├── wrangler.jsonc
├── tsconfig.json
├── package.json
└── .env.example
```

Struktur dapat disesuaikan mengikuti versi Astro dan adapter Cloudflare
yang digunakan.

------------------------------------------------------------------------

## 14. Tahapan Implementasi

### Phase 1 --- Foundation

-   [ ] Inisialisasi project Astro.
-   [ ] Konfigurasi TypeScript.
-   [ ] Integrasi Tailwind CSS.
-   [ ] Instal dan konfigurasi Cloudflare adapter.
-   [ ] Konfigurasi Wrangler.
-   [ ] Buat D1 database lokal dan production.
-   [ ] Integrasi Drizzle ORM.
-   [ ] Konfigurasi migration.
-   [ ] Verifikasi deployment minimal ke Workers.

**Acceptance criteria:**

-   Project berjalan secara lokal.
-   Project berhasil di-build.
-   Project berhasil dijalankan pada Cloudflare Workers.
-   D1 dapat diakses melalui Drizzle.
-   Migration dapat dijalankan secara lokal dan production.

### Phase 2 --- Database dan Multilingual Core

-   [ ] Buat tabel languages.
-   [ ] Buat tabel users.
-   [ ] Buat tabel posts.
-   [ ] Buat tabel post_translations.
-   [ ] Buat tabel categories dan translations.
-   [ ] Buat tabel tags dan translations.
-   [ ] Buat relasi post_categories dan post_tags.
-   [ ] Buat tabel media dan settings.
-   [ ] Buat query layer.
-   [ ] Buat seed data bahasa awal.

**Acceptance criteria:**

-   Satu artikel dapat memiliki banyak terjemahan.
-   Setiap terjemahan memiliki slug unik per bahasa.
-   Status publikasi dapat berbeda antarbahasa.
-   Query dapat mengambil artikel berdasarkan bahasa dan slug.

### Phase 3 --- Public Blog

-   [ ] Homepage multilingual.
-   [ ] Blog listing.
-   [ ] Detail artikel.
-   [ ] Kategori.
-   [ ] Tag.
-   [ ] Pagination.
-   [ ] Language switcher.
-   [ ] Halaman 404.
-   [ ] Halaman statis.

**Acceptance criteria:**

-   Pengunjung dapat membaca artikel berdasarkan bahasa.
-   Draft tidak terlihat.
-   URL terjemahan bekerja sesuai database.
-   Language switcher hanya mengarah ke terjemahan yang tersedia.

### Phase 4 --- SEO

-   [ ] Dynamic title dan description.
-   [ ] Canonical.
-   [ ] Hreflang.
-   [ ] XML sitemap.
-   [ ] RSS per bahasa.
-   [ ] Robots.txt.
-   [ ] Open Graph.
-   [ ] JSON-LD.
-   [ ] Breadcrumb.

**Acceptance criteria:**

-   Metadata setiap bahasa sesuai konten.
-   Hreflang reciprocal.
-   Sitemap tidak memuat draft.
-   Canonical tidak menggabungkan semua bahasa ke satu URL.

### Phase 5 --- CMS

-   [ ] Login dan logout.
-   [ ] Session management.
-   [ ] Role dan permission dasar.
-   [ ] Dashboard.
-   [ ] CRUD artikel.
-   [ ] Editor TipTap.
-   [ ] Translation manager.
-   [ ] CRUD kategori.
-   [ ] CRUD tag.
-   [ ] Media library.
-   [ ] SEO editor.
-   [ ] Preview artikel.
-   [ ] Publishing workflow.

**Acceptance criteria:**

-   Admin dapat mengelola artikel dari dashboard.
-   Admin dapat mengelola terjemahan secara independen.
-   Media tersimpan di R2.
-   Endpoint mutasi terlindungi.
-   Artikel dapat dipublikasikan dan dibatalkan publikasinya.

### Phase 6 --- Production Readiness

-   [ ] GitHub deployment workflow.
-   [ ] Environment separation.
-   [ ] Production secrets.
-   [ ] Production D1 dan R2.
-   [ ] Cache strategy.
-   [ ] Security headers.
-   [ ] Rate limiting.
-   [ ] Error handling.
-   [ ] Backup dan restore test.
-   [ ] Performance test.
-   [ ] SEO validation.
-   [ ] Monitoring kuota Cloudflare.

**Acceptance criteria:**

-   Deployment dapat diulang.
-   Migration production terkontrol.
-   Halaman publik dapat di-cache dengan aman.
-   Halaman admin tidak tercache publik.
-   Backup dapat dipulihkan.
-   Tidak ada secret di repository.

------------------------------------------------------------------------

## 15. Risiko dan Mitigasi

  -----------------------------------------------------------------------
  Risiko                              Mitigasi
  ----------------------------------- -----------------------------------
  Kuota Free Plan terlampaui          Cache, optimasi query, monitoring,
                                      upgrade bila diperlukan

  Query D1 terlalu berat              Index, pagination, select kolom
                                      seperlunya

  Cache menampilkan konten lama       Cache invalidation saat
                                      publish/update

  Draft bocor melalui cache           Pisahkan cache publik dan respons
                                      privat

  Slug bentrok                        Unique constraint per bahasa

  Terjemahan belum tersedia           Language switcher dengan fallback

  Upload file berbahaya               Validasi MIME, ukuran, dan akses

  Library tidak kompatibel dengan     Verifikasi kompatibilitas sebelum
  Workers                             memilih dependency

  Migration merusak data              Backup dan migration bertahap

  SEO multilingual tidak konsisten    Validasi canonical dan hreflang
                                      otomatis
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 16. Kriteria Selesai MVP

MVP dianggap selesai apabila:

1.  Website dapat diakses melalui Cloudflare Workers.
2.  Database menggunakan D1 dan Drizzle ORM.
3.  Website mendukung minimal bahasa Indonesia, Inggris, dan Spanyol.
4.  Admin dapat login ke CMS.
5.  Admin dapat membuat dan mengedit artikel.
6.  Satu artikel dapat memiliki beberapa terjemahan.
7.  Setiap terjemahan dapat diterbitkan secara independen.
8.  Pengunjung dapat membaca artikel, kategori, dan tag.
9.  Language switcher berfungsi.
10. SEO metadata, canonical, hreflang, dan sitemap tersedia.
11. Gambar dapat diunggah dan disimpan di R2.
12. Draft dan halaman admin tidak dapat diakses secara publik.
13. Project dapat di-deploy dari GitHub.
14. Implementasi tetap kompatibel dengan Free Plan selama kuota tidak
    terlampaui.

------------------------------------------------------------------------

## 17. Dokumentasi dan Referensi Resmi

Dokumentasi yang wajib menjadi acuan implementasi:

-   Astro: https://docs.astro.build/
-   Astro Cloudflare:
    https://docs.astro.build/en/guides/deploy/cloudflare/
-   Cloudflare Workers: https://developers.cloudflare.com/workers/
-   Cloudflare D1: https://developers.cloudflare.com/d1/
-   Cloudflare R2: https://developers.cloudflare.com/r2/
-   Cloudflare KV: https://developers.cloudflare.com/kv/
-   Cloudflare Wrangler:
    https://developers.cloudflare.com/workers/wrangler/
-   Drizzle ORM: https://orm.drizzle.team/docs/get-started/d1-new
-   Tailwind CSS: https://tailwindcss.com/docs
-   TipTap: https://tiptap.dev/docs

Pricing dan batas kuota harus diperiksa kembali pada dokumentasi resmi
sebelum deployment karena dapat berubah.

------------------------------------------------------------------------

## 18. Asumsi dan Keputusan yang Masih Terbuka

Dokumen ini menetapkan baseline teknis, tetapi beberapa pilihan produk
masih perlu dikonfirmasi sebelum implementasi:

  Area             Asumsi awal
  ---------------- ----------------------------------
  Bahasa awal      Indonesia, Inggris, Spanyol
  CMS              Custom CMS dalam aplikasi Astro
  Rendering        Hybrid
  Editor           TipTap
  Platform         Satu website multilingual
  URL              Prefix bahasa
  Database         Satu D1 database per environment
  Media            Cloudflare R2
  Authentication   Admin login dengan session aman
  Deployment       GitHub ke Cloudflare Workers

Keputusan yang belum dikonfirmasi tidak boleh dianggap sebagai
persyaratan final. Perubahan dapat dicatat sebagai revisi PRD sebelum
phase terkait dikerjakan.

------------------------------------------------------------------------

## 19. Prinsip Pengembangan

1.  Bangun fondasi database dan multilingual sebelum membuat CMS
    lengkap.
2.  Utamakan kompatibilitas Cloudflare Workers sejak pemilihan
    dependency.
3.  Hindari overengineering pada MVP.
4.  Jangan menambahkan layanan berbayar sebelum kebutuhan terbukti.
5.  Semua perubahan database harus melalui migration.
6.  Setiap fitur harus memiliki acceptance criteria.
7.  SEO dan keamanan harus menjadi bagian implementasi sejak awal.
8.  Pastikan struktur project mudah dikembangkan dan dipelihara.
9.  Jangan mengorbankan konsistensi data multilingual demi kemudahan UI.
10. Optimalkan penggunaan resource Cloudflare Free Plan tanpa
    mengorbankan keandalan.

**Arah produk:** membangun platform blog multilingual mandiri yang
cepat, SEO-friendly, mudah dikelola, dan dapat berkembang dari satu
website sederhana menjadi CMS konten yang lebih lengkap.
