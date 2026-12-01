<template>
  <section class="panel" aria-labelledby="h-model">
    <h2 id="h-model"><span class="num" aria-hidden="true">2</span>Model matematika: pewarnaan graf</h2>
    <dl class="model">
      <div>
        <dt>Graf konflik G = (V, E)</dt>
        <dd>V adalah himpunan mata kuliah. Dua mata kuliah a dan b dihubungkan oleh sisi {a, b} ∈ E bila ada minimal satu mahasiswa yang mengambil keduanya. Relasi "bentrok" ini simetris dan tidak berlaku untuk diri sendiri.</dd>
      </div>
      <div>
        <dt>Derajat</dt>
        <dd>deg(v) adalah banyaknya mata kuliah yang bentrok dengan v. Mata kuliah berderajat tinggi paling sulit ditempatkan, jadi dikerjakan lebih dulu.</dd>
      </div>
      <div>
        <dt>Pewarnaan dan slot ujian</dt>
        <dd>Pewarnaan adalah fungsi c: V → {1, …, k} dengan c(a) ≠ c(b) untuk setiap sisi {a, b} ∈ E. Satu warna sama dengan satu slot ujian, jadi jadwal bebas bentrok sama dengan pewarnaan yang sah.</dd>
      </div>
      <div>
        <dt>Bilangan kromatik χ(G)</dt>
        <dd>χ(G) adalah nilai k terkecil yang masih bisa mewarnai G, yaitu jumlah slot ujian paling sedikit. Batasnya: ω(G) ≤ χ(G) ≤ Δ(G) + 1, dengan ω ukuran kelompok mata kuliah yang saling bentrok semua dan Δ derajat terbesar.</dd>
      </div>
    </dl>
  </section>
</template>
