/**
 * Data Soal Kuis Diagnostik Laju Reaksi (SMA Kelas XI Fase F)
 * Menguji 5 konsep dasar dan miskonsepsi umum laju reaksi:
 * 1. Konsep tumbukan efektif
 * 2. Pengaruh luas permukaan
 * 3. Pengaruh konsentrasi
 * 4. Pengaruh suhu
 * 5. Pengaruh katalis
 */

export const DIAGNOSTIK_SOAL = [
  {
    id: 'diag-1',
    topik: 'Konsep Tumbukan Efektif',
    pertanyaan:
      'Menurut teori tumbukan, tidak semua tumbukan antarpartikel pereaksi dapat menghasilkan zat produk. Syarat utama terjadinya tumbukan efektif adalah...',
    opsi: [
      'Partikel pereaksi harus memiliki massa jenis yang sama besar saat bertumbukan.',
      'Partikel pereaksi harus bertumbukan dengan energi kinetik minimal sebesar energi aktivasi (Ea) dan memiliki orientasi yang tepat.',
      'Reaksi harus berlangsung pada suhu tinggi dan selalu menggunakan bantuan katalis.',
      'Semua partikel pereaksi harus berada dalam fase gas agar dapat bergerak bebas.',
      'Energi kinetik partikel harus lebih kecil daripada energi aktivasi agar tumbukan tidak merusak ikatan.'
    ],
    jawabanBenar: 'B',
    pembahasan:
      'Tumbukan efektif hanya terjadi apabila partikel pereaksi bertumbukan dengan arah/orientasi ruang yang tepat serta memiliki energi kinetik minimal sama dengan atau lebih besar daripada energi aktivasi (Ea) untuk memutus ikatan lama dan membentuk ikatan baru.'
  },
  {
    id: 'diag-2',
    topik: 'Pengaruh Luas Permukaan',
    pertanyaan:
      'Sebanyak 5 gram serbuk batu kapur (CaCO3) dan 5 gram kepingan batu kapur masing-masing direaksikan dengan larutan HCl 1 M berlebih pada suhu kamar. Manakah pernyataan yang paling tepat mengenai laju kedua reaksi tersebut?',
    opsi: [
      'Keduanya bereaksi dengan laju yang sama karena massa CaCO3 dan konsentrasi HCl sama.',
      'Kepingan CaCO3 bereaksi lebih cepat karena strukturnya lebih padat sehingga tumbukan lebih kuat.',
      'Serbuk CaCO3 bereaksi lebih cepat karena memiliki luas permukaan bidang sentuh lebih besar sehingga frekuensi tumbukan meningkat.',
      'Serbuk CaCO3 bereaksi lebih cepat karena energi aktivasi reaksi serbuk lebih rendah daripada kepingan.',
      'Keduanya tidak menghasilkan perbedaan laju karena jumlah mol CaCO3 yang bereaksi identik.'
    ],
    jawabanBenar: 'C',
    pembahasan:
      'Memperkecil ukuran zat padat menjadi serbuk akan memperluas permukaan bidang sentuh antara partikel CaCO3 dan larutan HCl. Akibatnya, frekuensi tumbukan antarpartikel meningkat sehingga laju reaksi menjadi lebih cepat, meskipun energi aktivasi dan jumlah mol zat sama.'
  },
  {
    id: 'diag-3',
    topik: 'Pengaruh Konsentrasi',
    pertanyaan:
      'Ketika konsentrasi larutan pereaksi dinaikkan dari 0,5 M menjadi 2,0 M pada suhu tetap, laju reaksi meningkat secara signifikan. Penjelasan sub-mikroskopis yang tepat untuk peristiwa ini adalah...',
    opsi: [
      'Kenaikan konsentrasi menurunkan energi aktivasi reaksi sehingga lebih banyak produk terbentuk.',
      'Kenaikan konsentrasi memperbesar energi kinetik rata-rata setiap partikel pereaksi.',
      'Kenaikan konsentrasi memperbesar ukuran molekul pereaksi sehingga mudah bertumbukan.',
      'Kenaikan konsentrasi memperbanyak jumlah partikel per satuan volume sehingga peluang terjadinya tumbukan efektif meningkat.',
      'Kenaikan konsentrasi mengubah reaksi endotermik menjadi eksotermik secara spontan.'
    ],
    jawabanBenar: 'D',
    pembahasan:
      'Peningkatan konsentrasi berarti jumlah partikel zat terlarut per satuan volume bertambah rapat. Jarak antarpartikel menjadi lebih dekat sehingga frekuensi tumbukan (termasuk tumbukan efektif) meningkat dan reaksi berlangsung lebih cepat.'
  },
  {
    id: 'diag-4',
    topik: 'Pengaruh Suhu',
    pertanyaan:
      'Mengapa kenaikan suhu sistem reaksi umumnya mempercepat laju reaksi kimia secara drastis?',
    opsi: [
      'Suhu tinggi menurunkan nilai energi aktivasi (Ea) reaksi menjadi mendekati nol.',
      'Suhu tinggi meningkatkan energi kinetik rata-rata partikel sehingga proporsi partikel yang melampaui energi aktivasi (Ea) bertambah banyak.',
      'Suhu tinggi mengurangi jumlah tumbukan antarpartikel agar hanya tumbukan searah yang terjadi.',
      'Suhu tinggi bertindak sebagai katalis yang ikut bereaksi membentuk produk akhir.',
      'Suhu tinggi memperbesar luas permukaan zat cair dan gas di dalam wadah reaksi.'
    ],
    jawabanBenar: 'B',
    pembahasan:
      'Kenaikan suhu TIDAK menurunkan energi aktivasi (Ea). Pemanasan meningkatkan energi kinetik rata-rata partikel sehingga lebih banyak partikel memiliki energi >= Ea. Hal ini menyebabkan jumlah tumbukan efektif meningkat tajam.'
  },
  {
    id: 'diag-5',
    topik: 'Pengaruh Katalis',
    pertanyaan:
      'Pernyataan yang paling tepat mengenai cara kerja katalis dalam mempercepat laju reaksi adalah...',
    opsi: [
      'Katalis ikut bereaksi dan habis terpakai menjadi bagian permanen dari produk.',
      'Katalis menaikkan suhu campuran reaksi sehingga partikel bergerak lebih cepat.',
      'Katalis memperbanyak jumlah partikel pereaksi dengan cara menaikkan konsentrasi larutan.',
      'Katalis mengubah posisi kesetimbangan kimia agar produk yang dihasilkan lebih banyak.',
      'Katalis menyediakan jalur reaksi alternatif dengan energi aktivasi (Ea) yang lebih rendah dan terbentuk kembali di akhir reaksi.'
    ],
    jawabanBenar: 'E',
    pembahasan:
      'Katalis mempercepat laju reaksi dengan menyediakan mekanisme atau jalur reaksi alternatif yang memiliki energi aktivasi (Ea) lebih rendah. Katalis dapat terlibat dalam tahap antara, namun akan diperoleh kembali secara utuh pada akhir reaksi tanpa ikut habis.'
  }
]

export function getDiagnosticCategory(score) {
  if (score === 100) {
    return {
      label: 'Pemahaman Sangat Baik',
      description: 'Selamat! Anda menguasai seluruh konsep dasar tumbukan dan faktor laju reaksi tanpa miskonsepsi.',
      tone: 'excellent'
    }
  }
  if (score >= 80) {
    return {
      label: 'Pemahaman Baik',
      description: 'Pemahaman Anda sudah kuat. Tinjau kembali satu konsep yang masih keliru pada ulasan di bawah.',
      tone: 'good'
    }
  }
  if (score >= 60) {
    return {
      label: 'Cukup Baik — Perlu Penguatan',
      description: 'Sebagian konsep dasar sudah dipahami, namun masih ada miskonsepsi yang perlu diperkuat.',
      tone: 'moderate'
    }
  }
  return {
    label: 'Perlu Penguatan Konsep',
    description: 'Disarankan mempelajari ulang Modul POE (tumbukan, luas permukaan, konsentrasi, suhu, dan katalis) lalu ulangi kuis.',
    tone: 'needs-work'
  }
}
