# Penjadwal Ujian Bebas Bentrok

Program untuk tugas **Struktur Diskret, poin 4 (Program atau aplikasi)**. Aplikasi web yang menerapkan model **pewarnaan graf** untuk menyelesaikan satu masalah: menjadwalkan ujian tanpa bentrok dengan jumlah slot sesedikit mungkin.

Versi yang sudah tayang: <https://reksy747.github.io/model-diskrit-tugas/>

## Masalah dan model

**Masalah.** Beberapa mata kuliah akan diujikan. Ada mahasiswa yang mengambil lebih dari satu mata kuliah, jadi dua mata kuliah tidak boleh diujikan di slot yang sama bila ada mahasiswa yang sama. Berapa slot paling sedikit yang dibutuhkan, dan mata kuliah mana di slot mana?

**Model.** Graf konflik G = (V, E):
- V adalah himpunan mata kuliah.
- {a, b} ∈ E bila ada minimal satu mahasiswa yang mengambil a dan b (relasi simetris, tanpa gelang).
- Jadwal bebas bentrok adalah **pewarnaan** c: V → {1, …, k} dengan c(a) ≠ c(b) untuk setiap {a, b} ∈ E. Satu warna sama dengan satu slot.
- Jumlah slot paling sedikit adalah **bilangan kromatik** χ(G).

## Input, proses, output

| | Isi |
|---|---|
| **Input** | Tabel mata kuliah dan mahasiswa yang mengambilnya (dipisah koma atau baris baru). Tersedia contoh data fiktif. |
| **Proses** | (1) graf konflik dibentuk: titik, sisi, derajat; (2) pewarnaan **Welsh–Powell** langkah demi langkah; (3) pencarian lengkap (backtracking) untuk jumlah slot minimum. |
| **Output** | Tabel slot, gambar graf dengan nomor slot di tiap titik, jumlah slot minimum, dan pengecekan "tidak ada bentrok". |

Algoritma:
- **Welsh–Powell** (cepat, tidak selalu minimum): urutkan mata kuliah dari derajat terbesar (seri menurut nama), lalu beri tiap mata kuliah slot terkecil yang belum dipakai tetangganya.
- **Pencarian lengkap**: mencoba k = 1, 2, … dengan runut-balik sampai ada pewarnaan sah. Hanya dijalankan untuk **16 mata kuliah atau kurang**. Di atas itu, hasil Welsh–Powell dipakai dan layar menulis "belum tentu minimum".

Batas input: 2 sampai 30 mata kuliah, nama maksimal 60 karakter, maksimal 200 mahasiswa per mata kuliah.

## Cara menjalankan

Butuh [Bun](https://bun.sh). Jangan pakai `npm` atau `node`.

Aplikasi ini bagian dari satu proyek bersama portofolio, jadi semua perintah dijalankan dari **akar proyek** (folder yang berisi `package.json`):

```sh
bun install
bun run dev
```

Lalu buka <http://localhost:5173/model-diskrit-tugas/>.

Perintah lain:

```sh
bun test            # semua tes, termasuk uji model di tests/discret/ (graf, pewarnaan, validasi, penjadwalan, tata letak, gaya)
bun run build       # hasil build ke dist/ (alamat tugas ini ada di dist/model-diskrit-tugas/)
bun run preview     # lihat hasil build, lalu buka /model-diskrit-tugas/
```

## Struktur folder

```
src/discret/model/       graph.js (graf konflik), coloring.js (Welsh–Powell, pencarian lengkap),
                         schedule.js (solve), input.js (parse dan validasi), layout.js (gambar graf)
src/discret/components/  tampilan: input, model, proses, graf, tabel jadwal
src/discret/data/sample.js   contoh data fiktif
src/views/DiscretView.vue    halaman tugas ini (dimuat hanya saat alamatnya dibuka)
src/styles/discret.scss      gaya, semuanya di bawah .discret supaya tidak memengaruhi portofolio
tests/discret/           bun test
```

Logika model ada di `src/discret/model` dan murni JavaScript, terpisah dari tampilan Vue.

## Catatan

- Data contoh adalah **fiktif**. Semua perhitungan berjalan di browser; tidak ada data yang dikirim atau disimpan.
- Welsh–Powell tidak selalu menemukan jumlah slot minimum. Contoh: 17 mata kuliah berantai (setiap pasangan berurutan berbagi satu mahasiswa) bisa mendapat 3 slot padahal 2 cukup. Karena itu pencarian lengkap dipakai untuk input kecil.
