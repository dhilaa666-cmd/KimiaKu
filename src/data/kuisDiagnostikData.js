/**
 * Data 5 Soal Kuis Diagnostik KimiaKu
 * Khusus menguji konsep dasar dan miskonsepsi Laju Reaksi:
 * 1. Teori Tumbukan Efektif
 * 2. Pengaruh Luas Permukaan Bidang Sentuh
 * 3. Pengaruh Konsentrasi Pereaksi
 * 4. Pengaruh Suhu Sistem
 * 5. Pengaruh Katalis
 *
 * Setiap soal memiliki opsi A, B, C, D, E beserta kunci dan pembahasan.
 */

export const kuisDiagnostik5Soal = [
  {
    id: 'diag-1',
    topik: 'Teori Tumbukan Efektif',
    indikator: 'Menganalisis syarat terjadinya tumbukan efektif antarpartikel pereaksi',
    pertanyaan:
      'Menurut Teori Tumbukan (Collision Theory), tidak semua benturan antarpartikel pereaksi menghasilkan zat hasil reaksi (produk). Syarat mutlak agar suatu tumbukan dapat menghasilkan reaksi kimia (tumbukan efektif) adalah...',
    opsi: [
      { key: 'A', text: 'Partikel pereaksi harus berada dalam wujud gas murni dengan tekanan sangat tinggi.' },
      { key: 'B', text: 'Partikel bertumbukan dengan orientasi/arah ruang yang tepat serta memiliki energi kinetik minimal sebesar energi aktivasi (E ≥ Ea).' },
      { key: 'C', text: 'Partikel bertumbukan dengan kecepatan maksimum mendekati kecepatan cahaya tanpa hambatan wadah.' },
      { key: 'D', text: 'Reaksi harus melepaskan seluruh energi ikatan dalam bentuk percikan cahaya atau kalor eksoterm.' },
      { key: 'E', text: 'Jumlah mol partikel zat pereaksi harus sama persis dengan jumlah mol zat produk yang dihasilkan.' }
    ],
    kunci: 'B',
    jawabanBenar: 'B',
    kunciIndex: 1,
    miskonsepsi: 'Siswa sering menganggap bahwa setiap tumbukan yang keras pasti menghasilkan reaksi kimia.',
    pembahasan:
      'Dua syarat mutlak tumbukan efektif adalah: (1) Syarat Energi: partikel memiliki energi kinetik yang cukup untuk melampaui bukit energi aktivasi (E ≥ Ea). (2) Syarat Orientasi/Geometri: partikel bertumbukan dengan arah atau orientasi ruang yang tepat agar ikatan kimia lama dapat terputus dan ikatan baru dapat terbentuk.'
  },
  {
    id: 'diag-2',
    topik: 'Luas Permukaan Bidang Sentuh',
    indikator: 'Menjelaskan pengaruh ukuran partikel terhadap laju reaksi secara sub-mikroskopis',
    pertanyaan:
      'Dua buah cangkang telur dengan massa masing-masing 2 gram direaksikan dengan 20 mL larutan HCl 1 M. Cangkang A dibiarkan berupa kepingan besar, sedangkan Cangkang B dihaluskan menjadi serbuk halus. Cangkang B bereaksi jauh lebih cepat dan menghasilkan gelembung CO₂ lebih lebat karena...',
    opsi: [
      { key: 'A', text: 'Serbuk cangkang telur memiliki massa jenis yang lebih kecil sehingga mengapung di larutan.' },
      { key: 'B', text: 'Bentuk serbuk dapat menurunkan energi aktivasi reaksi penguraian kalsium karbonat.' },
      { key: 'C', text: 'Bentuk serbuk memiliki total luas bidang sentuh yang jauh lebih besar sehingga frekuensi tumbukan antarpartikel meningkat.' },
      { key: 'D', text: 'Bentuk serbuk meningkatkan energi kinetik rata-rata ion H⁺ di dalam larutan asam.' },
      { key: 'E', text: 'Bentuk serbuk menghasilkan kalor reaksi yang jauh lebih tinggi daripada kepingan besar.' }
    ],
    kunci: 'C',
    jawabanBenar: 'C',
    kunciIndex: 2,
    miskonsepsi: 'Miskonsepsi umum: mengira membagi zat menjadi serbuk akan menurunkan energi aktivasi (Ea) atau mengubah energi kinetik.',
    pembahasan:
      'Pada reaksi heterogen (padat-cair), reaksi hanya terjadi pada permukaan zat padat yang bersentuhan dengan cairan. Memperkecil ukuran partikel menjadi serbuk memperluas total luas permukaan bidang sentuh yang terpapar langsung ke zat pereaksi, sehingga frekuensi terjadinya tumbukan efektif per satuan waktu meningkat drastis.'
  },
  {
    id: 'diag-3',
    topik: 'Konsentrasi Pereaksi',
    indikator: 'Menghubungkan kerapatan partikel per satuan volume dengan frekuensi tumbukan',
    pertanyaan:
      'Pita magnesium (Mg) dengan panjang dan massa yang sama dimasukkan ke dalam dua tabung reaksi: Tabung 1 berisi HCl 0,5 M dan Tabung 2 berisi HCl 2,0 M. Reaksi pada Tabung 2 berlangsung jauh lebih cepat. Alasan sub-mikroskopis yang paling tepat adalah...',
    opsi: [
      { key: 'A', text: 'Larutan HCl 2,0 M memiliki kerapatan partikel ion H⁺ per satuan volume yang lebih besar sehingga frekuensi tumbukan antarpartikel meningkat.' },
      { key: 'B', text: 'Konsentrasi yang lebih tinggi membuat partikel ion H⁺ bergerak dengan kecepatan dua kali lipat lebih cepat.' },
      { key: 'C', text: 'Peningkatan konsentrasi menurunkan bukit energi aktivasi reaksi pembentukan gas H₂.' },
      { key: 'D', text: 'Konsentrasi yang lebih tinggi mengubah nilai perubahan entalpi (ΔH) reaksi menjadi lebih eksotermik.' },
      { key: 'E', text: 'Pita magnesium larut lebih cepat karena asam pekat merusak struktur inti atom magnesium.' }
    ],
    kunci: 'A',
    jawabanBenar: 'A',
    kunciIndex: 0,
    miskonsepsi: 'Miskonsepsi umum: mengira kenaikan konsentrasi mempercepat gerak partikel (kecepatan partikel ditentukan oleh suhu, bukan konsentrasi).',
    pembahasan:
      'Peningkatan konsentrasi berarti memperbanyak jumlah partikel zat terlarut (ion H⁺) di dalam volume larutan yang sama (kerapatan meningkat). Akibatnya, jarak antarpartikel semakin dekat dan kemungkinan terjadinya tumbukan antarpartikel per detik menjadi lebih sering, memperbesar peluang tumbukan efektif. Konsentrasi TIDAK mengubah kecepatan gerak partikel (energi kinetik) dan TIDAK menurunkan energi aktivasi (Ea).'
  },
  {
    id: 'diag-4',
    topik: 'Pengaruh Suhu Sistem',
    indikator: 'Menganalisis kaitan suhu, energi kinetik rata-rata, dan fraksi partikel berenergi ≥ Ea',
    pertanyaan:
      'Kenaikan suhu sebesar 10 °C pada reaksi kimia umumnya menyebabkan laju reaksi meningkat menjadi dua hingga tiga kali lipat lebih cepat. Penyebab utama peningkatan laju reaksi akibat kenaikan temperatur ini adalah...',
    opsi: [
      { key: 'A', text: 'Kenaikan suhu menurunkan nilai energi aktivasi (Ea) sehingga reaksi lebih mudah melompati rintangan energi.' },
      { key: 'B', text: 'Kenaikan suhu menaikkan energi kinetik rata-rata partikel sehingga persentase (fraksi) partikel dengan energi ≥ Ea melonjak drastis.' },
      { key: 'C', text: 'Kenaikan suhu memperbesar ukuran volume wadah sehingga partikel lebih leluasa bergerak.' },
      { key: 'D', text: 'Kenaikan suhu mengubah reaksi endotermik secara instan menjadi reaksi eksotermik murni.' },
      { key: 'E', text: 'Kenaikan suhu menghilangkan gaya tolak elektrostatik antarawan elektron partikel saat bertumbukan.' }
    ],
    kunci: 'B',
    jawabanBenar: 'B',
    kunciIndex: 1,
    miskonsepsi: 'Miskonsepsi terpopuler: mengira kenaikan suhu menurunkan energi aktivasi (Ea). Nilai Ea reaksi adalah konstan tanpa katalis!',
    pembahasan:
      'Suhu adalah ukuran energi kinetik rata-rata partikel. Berdasarkan kurva distribusi Maxwell-Boltzmann, peningkatan suhu menggeser kurva energi ke kanan, sehingga jumlah (fraksi) partikel yang memiliki energi kinetik sama dengan atau melebihi energi aktivasi (E ≥ Ea) bertambah secara eksponensial. Faktor fraksi partikel berenergi cukup inilah pemicu utama melipatgandanya laju reaksi. Energi aktivasi (Ea) nilainya tetap konstan dan tidak dipengaruhi suhu.'
  },
  {
    id: 'diag-5',
    topik: 'Pengaruh Katalis',
    indikator: 'Menjelaskan mekanisme kerja katalis dalam menurunkan energi aktivasi reaksi',
    pertanyaan:
      'Larutan hidrogen peroksida (H₂O₂) pada suhu kamar terurai sangat lambat. Namun saat ditambahkan sedikit serbuk MnO₂ atau larutan FeCl₃, timbul buih gelembung gas O₂ yang sangat lebat seketika tanpa perlu dipanaskan. Peran katalis dalam fenomena tersebut adalah...',
    opsi: [
      { key: 'A', text: 'Menaikkan suhu larutan secara tiba-tiba sehingga molekul H₂O₂ terurai dengan spontan.' },
      { key: 'B', text: 'Bertindak sebagai reaktan utama yang habis terkonsumsi untuk menghasilkan oksigen tambahan.' },
      { key: 'C', text: 'Menyediakan rute/mekanisme reaksi alternatif yang membutuhkan energi aktivasi (Ea) lebih rendah.' },
      { key: 'D', text: 'Mempercepat gerak molekul pereaksi sehingga energi kinetik rata-rata molekul meningkat setara pemanasan.' },
      { key: 'E', text: 'Mengubah nilai entalpi reaksi (ΔH) sehingga posisi kesetimbangan bergeser ke arah produk.' }
    ],
    kunci: 'C',
    jawabanBenar: 'C',
    kunciIndex: 2,
    miskonsepsi: 'Miskonsepsi umum: mengira katalis bekerja dengan cara menambah panas, menambah energi kinetik, atau habis bereaksi.',
    pembahasan:
      'Katalis mempercepat reaksi dengan cara menyediakan jalur atau mekanisme reaksi alternatif (sering kali membentuk senyawa perantara/kompleks teraktivasi baru) yang memiliki energi aktivasi (Ea) lebih rendah daripada jalur reaksi tanpa katalis. Dengan rintangan energi yang lebih rendah pada suhu yang sama, persentase partikel yang mampu bertumbukan efektif menjadi jauh lebih banyak. Katalis tidak terkonsumsi permanen, tidak mengubah energi kinetik, dan tidak mengubah entalpi reaksi (ΔH).'
  }
]

export function getDiagnosticCategory(score) {
  if (score === 100) {
    return {
      label: 'Pemahaman Sangat Baik',
      badge: 'Pemahaman Sangat Baik',
      description: 'Selamat! Anda menguasai seluruh konsep dasar tumbukan dan faktor laju reaksi tanpa miskonsepsi.',
      tone: 'excellent',
      color: '#059669',
      bgColor: '#ecfdf5',
      borderColor: '#a7f3d0'
    }
  }
  if (score >= 80) {
    return {
      label: 'Pemahaman Baik',
      badge: 'Pemahaman Baik',
      description: 'Pemahaman Anda sudah kuat. Tinjau kembali satu konsep yang masih keliru pada ulasan di bawah.',
      tone: 'good',
      color: '#059669',
      bgColor: '#ecfdf5',
      borderColor: '#a7f3d0'
    }
  }
  if (score >= 60) {
    return {
      label: 'Cukup Baik — Perlu Penguatan',
      badge: 'Pemahaman Cukup / Moderat',
      description: 'Sebagian konsep dasar sudah dipahami, namun masih ada miskonsepsi yang perlu diperkuat.',
      tone: 'moderate',
      color: '#d97706',
      bgColor: '#fffbeb',
      borderColor: '#fde68a'
    }
  }
  return {
    label: 'Perlu Penguatan Konsep',
    badge: 'Perlu Penguatan Konsep',
    description: 'Disarankan mempelajari ulang Modul POE (tumbukan, luas permukaan, konsentrasi, suhu, dan katalis) lalu ulangi kuis.',
    tone: 'needs-work',
    color: '#e11d48',
    bgColor: '#fff1f2',
    borderColor: '#fecdd3'
  }
}

export default kuisDiagnostik5Soal
