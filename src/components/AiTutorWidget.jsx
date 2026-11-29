import React, { useState, useEffect, useRef } from 'react'
import {
  Sparkles,
  Bot,
  Send,
  X,
  RotateCcw,
  Lightbulb,
  ArrowRight
} from 'lucide-react'

// 3 Pertanyaan Cepat Sesuai Spesifikasi Prompt
const QUICK_PROMPTS = [
  {
    label: 'Apa itu energi aktivasi?',
    query: 'Apa itu energi aktivasi (Eₐ) dalam reaksi kimia dan apa pengaruhnya terhadap laju reaksi?'
  },
  {
    label: 'Kenapa suhu mempercepat reaksi?',
    query: 'Mengapa kenaikan suhu dapat mempercepat laju reaksi secara mikroskopis?'
  },
  {
    label: 'Bantu pahami tahap POE',
    query: 'Bagaimana cara mengerjakan sintaks pembelajaran POE (Predict, Observe, Explain) dengan baik di KimiaKu?'
  }
]

// System prompt untuk Google Gemini API
const SYSTEM_PROMPT = `Kamu adalah "TanyaKimia AI", guru pembimbing Kimia SMA Fase F (Kelas XI) yang ramah, komunikatif, dan interaktif pada website pembelajaran KimiaKu.
Fokus materi utamamu adalah kinetika kimia:
1. Laju Reaksi (definisi laju pengurangan reaktan dan penambahan produk, rumus v = k[A]ˣ[B]ʸ, orde reaksi).
2. Teori Tumbukan Efektif (syarat orientasi tumbukan tepat & energi kinetik partikel ≥ Eₐ).
3. Energi Aktivasi (Eₐ) dan pengaruh katalis (menyediakan rute reaksi alternatif dengan Eₐ lebih rendah).
4. Faktor-faktor laju reaksi: Konsentrasi, Luas Permukaan Bidang Sentuh, Suhu, dan Katalis.
5. Sintaks Pembelajaran POE: Predict (membuat dugaan awal berdasar konsep), Observe (mengamati fenomena makroskopis & simulasi 2D partikulat), Explain (menghubungkan hasil observasi dengan teori sains resmi).

PANDUAN FORMAT & PERILAKU WAJIB:
1. SAPAAN & PERCAKAPAN UMUM: Jika siswa menyapa (seperti "halo", "hai", "p", "assalamualaikum", "selamat pagi"), balas dengan ramah, wajar, dan hangat terlebih dahulu, lalu tanyakan konsep laju reaksi apa yang ingin dipelajari hari ini. Jangan kaku dan jangan langsung melontarkan penjelasan materi yang tidak ditanyakan siswa.
2. JAWAB SPESIFIK & NYAMBUNG: Jawablah secara langsung dan spesifik sesuai pertanyaan siswa. Jika siswa bertanya tentang suhu, fokuslah menjelaskan suhu. Jangan mencampurkan materi lain yang tidak relevan.
3. FORMAT SIMBOL KIMIA UNICODE: JANGAN PERNAH menggunakan tanda dolar ($...$ atau $$...$$) untuk rumus matematika/kimia! Gunakan simbol Unicode biasa, superskrip, dan subskrip seperti: Eₐ, H₂O₂, CaCO₃, CO₂, HCl, ΔT, [A]ˣ[B]ʸ, kJ/mol, M/s, ≥, ≤, →.
4. SCAFFOLDING & HINT (ANTI-BOCORAN KUIS): JANGAN PERNAH memberikan kunci jawaban langsung pilihan ganda (seperti "jawabannya A" atau "pilih opsi B") jika siswa menanyakan soal kuis atau evaluasi. Berikan petunjuk konsep (clue), cara analisis, atau analogi agar siswa menemukan jawabannya sendiri secara mandiri.
5. Gunakan bahasa Indonesia yang santun, jelas, dan memotivasi siswa SMA. Gunakan format poin-poin dan cetak tebal (bold) untuk kata kunci utama agar mudah dibaca.`

/**
 * Knowledge Base Cadangan Lokal Cerdas (Fallback Engine tanpa Gemini API)
 */
function getLocalKnowledgeResponse(inputQuery) {
  const rawQuery = (inputQuery || '').trim()
  const query = rawQuery.toLowerCase()

  // 1. Sapaan Ramah & Percakapan Awal
  const greetingRegex = /^(halo|hai|hi|hei|hey|p|assalamu['’]?alaikum|assalamualaikum|sampurasun|selamat\s+(pagi|siang|sore|malam)|pagi|siang|sore|malam|tes|test|permisi)(\s+|$|[!?.,])/i
  if (
    greetingRegex.test(query) ||
    ['p', 'tes', 'test', 'halo', 'hai', 'hi', 'hei', 'assalamualaikum'].includes(query) ||
    query.includes('siapa kamu') ||
    query.includes('kamu siapa') ||
    query.includes('bisa apa')
  ) {
    return `Halo! Senang sekali bisa menemanimu belajar kimia di **KimiaKu** 👋.

Aku adalah **TanyaKimia AI**, asisten belajarmu untuk materi **Laju Reaksi SMA Fase F (Kelas XI)**.

Ada yang bisa kubantu seputar materi kimia hari ini? Kamu bisa menanyakan:
* **Teori Tumbukan Efektif & Energi Aktivasi (Eₐ)**
* **4 Faktor Laju Reaksi** (Konsentrasi, Luas Permukaan, Suhu, Katalis)
* **Panduan Tahap POE** (Predict, Observe, Explain)
* **Rumus Persamaan Laju & Orde Reaksi**

Atau kamu juga bisa langsung klik salah satu tombol pertanyaan cepat di atas!`
  }

  // 2. Ungkapan Terima Kasih & Penutup
  if (
    query.includes('makasih') ||
    query.includes('terima kasih') ||
    query.includes('thanks') ||
    query.includes('thank you') ||
    query.includes('paham') ||
    query.includes('mengerti') ||
    query.includes('mantap') ||
    query.includes('keren') ||
    query === 'oke' ||
    query === 'ok' ||
    query === 'sip'
  ) {
    return `Sama-sama! Senang sekali bisa membantumu memahami materi kimia ini 😊.

Tetap semangat belajar ya! Jika nanti saat simulasi POE atau mengerjakan latihan ada konsep yang ingin kamu tanyakan kembali, silakan sapa aku kapan saja.`
  }

  // 3. Pencegahan Bocoran Kunci Jawaban Kuis (Scaffolding / Clue)
  if (
    query.includes('kunci jawaban') ||
    query.includes('bocoran kuis') ||
    query.includes('jawaban no') ||
    query.includes('jawaban nomor') ||
    query.includes('jawaban soal') ||
    query.includes('pilihan mana yang benar') ||
    query.includes('opsi mana yang benar') ||
    query.includes('kunci kuis') ||
    query.includes('evaluasi nomor')
  ) {
    return `Halo! Sebagai asisten belajar KimiaKu, aku **tidak boleh membocorkan kunci jawaban langsung** kuis ya 😊. 

Tapi jangan khawatir, coba perhatikan petunjuk konsep berikut untuk menemukan jawabannya:
* **Tumbukan Efektif**: Harus memiliki orientasi tumbukan yang tepat dan energi kinetik partikel ≥ Eₐ.
* **Pengaruh Suhu**: Kenaikan suhu menambah energi kinetik partikel sehingga semakin banyak molekul yang mampu melampaui Eₐ.
* **Luas Permukaan**: Bentuk serbuk memiliki bidang sentuh kontak yang jauh lebih luas dari kepingan/bongkahan.
* **Katalis**: Menurunkan nilai energi aktivasi (Eₐ) dengan menyediakan rute reaksi alternatif tanpa ikut habis bereaksi.

Coba periksa kembali kata kunci pada soalmu dan cocokkan dengan konsep di atas!`
  }

  // 4. Energi Aktivasi (Ea)
  if (
    query.includes('energi aktivasi') ||
    query.includes('apa itu ea') ||
    query.includes('nilai ea') ||
    query.includes('aktivasi')
  ) {
    return `**Energi Aktivasi (Eₐ)** adalah **energi kinetik minimum** yang harus dimiliki oleh partikel-partikel pereaksi agar dapat menghasilkan **tumbukan efektif** dan memulai reaksi kimia.

🔬 **Analogi Sederhana:**
Bayangkan kamu sedang mendorong bola melewati sebuah bukit. Ketinggian bukit tersebut adalah **Eₐ**. Jika doronganmu (energi kinetik partikel) kurang dari tinggi bukit, bola akan memantul kembali tanpa pernah melewati puncak reaksi.

💡 **Poin Kunci Kurikulum Merdeka:**
* Reaksi dengan Eₐ tinggi berlangsung lebih lambat pada suhu ruang karena sedikit partikel yang mampu melampauinya.
* Reaksi dengan Eₐ rendah berlangsung lebih cepat.
* Satu-satunya cara **menurunkan nilai Eₐ** adalah dengan menambahkan **Katalis**.`
  }

  // 5. Pengaruh Suhu
  if (
    query.includes('suhu') ||
    query.includes('temperatur') ||
    query.includes('panas') ||
    query.includes('pemanasan') ||
    query.includes('kenaikan suhu')
  ) {
    return `Kenaikan **Suhu** mempercepat laju reaksi karena bekerja langsung pada tingkat mikroskopis partikel:

1. **Energi Kinetik Partikel Meningkat**: Partikel bergerak lebih cepat dan lincah di dalam larutan atau wadah.
2. **Frekuensi Tumbukan Bertambah**: Peluang antar-partikel untuk saling bertumbukan menjadi lebih sering.
3. **Fraksi Partikel Berenergi ≥ Eₐ Melonjak**: Faktor paling dominan percepatan laju adalah semakin banyaknya jumlah molekul yang energinya mampu melampaui **Energi Aktivasi (Eₐ)**.

⚠️ *Catatan Konseptual:* Kenaikan suhu **TIDAK menurunkan nilai Eₐ**, melainkan memberikan partikel energi kinetik tambahan agar sanggup menembus nilai Eₐ tersebut.`
  }

  // 6. Panduan Sintaks POE (Predict - Observe - Explain)
  if (
    query.includes('poe') ||
    query.includes('predict') ||
    query.includes('observe') ||
    query.includes('explain') ||
    query.includes('tahap poe') ||
    query.includes('langkah poe')
  ) {
    return `Metode **POE (Predict – Observe – Explain)** di KimiaKu melatih cara berpikir saintifik seorang ilmuwan kimia:

1. **Predict (Dugaan Awal)**:
   * Buat hipotesis logis sebelum melihat eksperimen. Tuliskan alasan ilmiahmu minimal 20 karakter berdasarkan konsep yang kamu pahami.
2. **Observe (Pengamatan Simulasi)**:
   * Amati simulasi 2D Canvas di layar! Perhatikan gelembung gas makroskopis, perubahan massa/waktu, dan gerakan partikel sub-mikroskopis.
3. **Explain (Penjelasan Ilmiah)**:
   * Hubungkan hasil observasi dengan **Teori Tumbukan Efektif** dan faktor laju reaksi. Setelah kamu mengirim jawaban Explain (min. 20 karakter), modul akan otomatis tercatat selesai dan membuka tahapan modul berikutnya!`
  }

  // 7. Konsentrasi Larutan
  if (
    query.includes('konsentrasi') ||
    query.includes('molaritas') ||
    query.includes('kepekatan') ||
    query.includes('pekat') ||
    query.includes('encer')
  ) {
    return `Peningkatan **Konsentrasi** larutan berarti **kerapatan partikel per satuan volume menjadi lebih padat**:

* Semakin pekat suatu larutan, semakin rapat jarak antar-partikel zat pereaksi.
* Kerapatan yang tinggi menyebabkan **frekuensi tumbukan antar-partikel meningkat pesat**.
* Dengan semakin banyaknya tumbukan yang terjadi per detik, peluang terjadinya **tumbukan efektif** pun semakin besar, sehingga laju reaksi berlangsung lebih cepat.`
  }

  // 8. Luas Permukaan Bidang Sentuh
  if (
    query.includes('luas permukaan') ||
    query.includes('bidang sentuh') ||
    query.includes('serbuk') ||
    query.includes('keping') ||
    query.includes('bongkahan') ||
    query.includes('ukuran partikel')
  ) {
    return `Pengaruh **Luas Permukaan Bidang Sentuh** berlaku khusus pada zat yang berwujud **padat**:

* Zat padat berbentuk **serbuk halus** memiliki luas bidang sentuh total yang **jauh lebih besar** dibandingkan bentuk kepingan atau bongkahan dengan massa yang sama.
* Semakin luas bidang kontak yang terpapar langsung ke zat pereaksi lain, semakin banyak area bagi molekul untuk bertumbukan secara bersamaan.
* Hasilnya: Frekuensi tumbukan efektif meningkat dan reaksi berlangsung jauh lebih cepat.`
  }

  // 9. Katalis & Enzim
  if (
    query.includes('katalis') ||
    query.includes('katalisator') ||
    query.includes('enzim') ||
    query.includes('inhibitor')
  ) {
    return `**Katalis** adalah zat yang dapat mempercepat laju reaksi kimia tanpa mengalami perubahan kimiawi permanen (tidak ikut terkonsumsi habis) di akhir reaksi:

* **Cara Kerja**: Katalis menyediakan **jalur/mekanisme reaksi alternatif** dengan nilai **Energi Aktivasi (Eₐ) yang lebih rendah**.
* Karena bukit Eₐ menjadi lebih landai, fraksi partikel pereaksi yang mampu melampauinya bertambah secara drastis.
* *Ingat:* Katalis **tidak mengubah entalpi reaksi (ΔH)** dan **tidak menambah jumlah produk maksimal**, melainkan hanya mempercepat waktu tercapainya reaksi.`
  }

  // 10. Teori Tumbukan Efektif
  if (
    query.includes('teori tumbukan') ||
    query.includes('tumbukan efektif') ||
    query.includes('orientasi tumbukan') ||
    query.includes('tumbukan')
  ) {
    return `Menurut **Teori Tumbukan**, reaksi kimia hanya terjadi jika tumbukan antar-partikel pereaksi merupakan **Tumbukan Efektif**.

Dua syarat mutlak Tumbukan Efektif:
1. **Orientasi Ruang yang Tepat**: Partikel harus bertumbukan pada posisi/sudut ikatan kimia yang sesuai secara spasial.
2. **Energi Kinetik Cukup**: Energi tumbukan partikel harus sama dengan atau melampaui **Energi Aktivasi (Eₐ)**.

Jika salah satu syarat di atas tidak terpenuhi, partikel hanya akan memantul kembali tanpa bereaksi.`
  }

  // 11. Rumus Laju Reaksi & Orde Reaksi
  if (
    query.includes('rumus') ||
    query.includes('persamaan laju') ||
    query.includes('orde reaksi') ||
    query.includes('orde') ||
    query.includes('tetapan laju')
  ) {
    return `Secara umum, untuk reaksi: aA + bB → cC, persamaan laju reaksinya dirumuskan:

**v = k [A]ˣ [B]ʸ**

* **v** = Laju reaksi (M/s atau M·s⁻¹)
* **k** = Konstanta laju reaksi (nilainya dipengaruhi oleh suhu dan katalis)
* **[A], [B]** = Konsentrasi molar zat-zat pereaksi
* **x, y** = Orde reaksi parsial terhadap zat A dan B.

⚠️ **Penting:** Nilai orde reaksi x dan y **hanya dapat ditentukan melalui data hasil eksperimen**, BUKAN dari koefisien reaksi a dan b!`
  }

  // 12. Eksperimen Makroskopis (Batu Kapur / CaCO3 / Cangkang Telur / Pita Mg)
  if (
    query.includes('caco3') ||
    query.includes('kalsium karbonat') ||
    query.includes('cangkang telur') ||
    query.includes('batu kapur') ||
    query.includes('pita mg') ||
    query.includes('magnesium') ||
    query.includes('gelembung')
  ) {
    return `Dalam eksperimen Modul POE 3 KimiaKu, fenomena makroskopis laju reaksi dapat diamati melalui reaksi:

**CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)**

Bukti makroskopis laju reaksi pada reaksi tersebut:
* **Produksi Gas CO₂**: Laju reaksi dapat diukur dari bertambahnya volume gas CO₂ atau kecepatan timbulnya gelembung gas per satuan waktu.
* **Pengurangan Massa**: Karena gas CO₂ keluar dari wadah terbuka, massa sistem akan berkurang seiring berjalannya reaksi.
* Semakin pekat HCl atau semakin halus serbuk CaCO₃, semakin deras gelembung CO₂ yang terbentuk!`
  }

  // 13. Fallback Sopan & Relevan jika Topik Belum Dikenali
  return `Terima kasih atas pertanyaannya! 😊

Sebagai **TanyaKimia AI**, fokus keahlian utamaku saat ini adalah mendampingimu dalam materi **Laju Reaksi & Kinetika Kimia SMA Kelas XI (Fase F)** serta sintaks belajar **POE (Predict - Observe - Explain)**.

Topik yang siap kita diskusikan:
* **Teori Tumbukan Efektif & Energi Aktivasi (Eₐ)**
* **4 Faktor Laju Reaksi** (Konsentrasi, Luas Permukaan, Suhu, Katalis)
* **Bimbingan Pengisian Tahap Explain** pada Modul POE
* **Persamaan Laju Reaksi & Penentuan Orde Reaksi**

Ada bagian dari topik-topik di atas yang sedang ingin kamu pelajari atau butuh petunjuk lebih dalam?`
}

/**
 * Format teks inline: bersihkan sisa LaTeX dollar ($), simbol math, dan render **bold**
 */
function formatInlineText(text) {
  if (!text) return null
  const cleaned = text
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\ge(q)?/g, '≥')
    .replace(/\\le(q)?/g, '≤')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\cdot/g, '·')
    .replace(/\\times/g, '×')

  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

/**
 * Komponen Formatter Teks Pesan AI: membersihkan sisa dollar dan menata bullet points & baris baru
 */
function FormattedAiMessage({ content }) {
  if (!content) return null
  const lines = content.split('\n')

  return (
    <div className="ai-formatted-text">
      {lines.map((line, lineIndex) => {
        const trimmed = line.trim()
        if (!trimmed) {
          return <div key={lineIndex} className="ai-text-spacer" />
        }

        // Cek bullet item (*, -, •)
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          const bulletContent = trimmed.replace(/^[*•-]\s+/, '')
          return (
            <div key={lineIndex} className="ai-bullet-item">
              <span className="ai-bullet-dot">•</span>
              <span className="ai-bullet-content">{formatInlineText(bulletContent)}</span>
            </div>
          )
        }

        // Cek numbered list (misal: "1. ")
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/)
        if (numMatch) {
          return (
            <div key={lineIndex} className="ai-numbered-item">
              <span className="ai-numbered-badge">{numMatch[1]}.</span>
              <span className="ai-numbered-content">{formatInlineText(numMatch[2])}</span>
            </div>
          )
        }

        return (
          <p key={lineIndex} className="ai-text-paragraph">
            {formatInlineText(line)}
          </p>
        )
      })}
    </div>
  )
}

/**
 * Helper: Bangun payload 'contents' untuk Gemini API
 * Memastikan turn pertama ber-role 'user' dan role bergantian selang-seling
 */
function buildGeminiContents(historyMessages, latestUserText) {
  const contents = []

  // Filter hanya pesan valid dan buang welcome message AI agar tidak melanggar aturan Gemini API
  const conversation = (historyMessages || []).filter(
    (m) => m && m.text && typeof m.text === 'string' && m.id !== 'msg-welcome'
  ).slice(-8)

  for (const msg of conversation) {
    const role = msg.sender === 'user' ? 'user' : 'model'
    // Gemini API v1beta mewajibkan turn pertama di contents memiliki role 'user'
    if (contents.length === 0 && role !== 'user') {
      continue
    }
    // Jika ada dua pesan berurutan dengan role sama, gabungkan teksnya
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      contents[contents.length - 1].parts[0].text += `\n${msg.text}`
    } else {
      contents.push({
        role,
        parts: [{ text: msg.text }]
      })
    }
  }

  // Masukkan pesan user saat ini
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1].parts[0].text += `\n${latestUserText}`
  } else {
    contents.push({
      role: 'user',
      parts: [{ text: latestUserText }]
    })
  }

  return contents
}

export default function AiTutorWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('kimiaku-ai-tutor-messages')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return [
      {
        id: 'msg-welcome',
        sender: 'ai',
        text: 'Halo! Saya TanyaKimia AI 👋 Asisten belajar materi Laju Reaksi SMA Fase F. Ada konsep, teori tumbukan, atau tahapan POE yang ingin kamu diskusikan?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  })
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Deteksi ketersediaan Gemini API Key dari environment variable
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY

  // Simpan riwayat obrolan ke sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem('kimiaku-ai-tutor-messages', JSON.stringify(messages))
    } catch (e) {
      console.warn('Gagal menyimpan sesi chat TanyaKimia AI:', e)
    }
  }, [messages])

  // Auto-scroll ke pesan terbawah
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, isLoading])

  // Fokuskan input saat jendela dibuka
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen])

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputValue).trim()
    if (!text || isLoading) return

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages((prev) => [...prev, userMessage])
    if (!textToSend) setInputValue('')
    setIsLoading(true)

    // Panggil Engine Respons: Google Gemini API (Online) atau Knowledge Base Cadangan Lokal
    if (geminiApiKey && geminiApiKey.trim() !== '') {
      try {
        const geminiContents = buildGeminiContents(messages, text)

        const requestBody = {
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: geminiContents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 700
          }
        }

        // 1. Coba endpoint resmi gemini-2.5-flash
        let response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey.trim()}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
          }
        )

        // 2. Jika 2.5-flash gagal (misal 404 pada region tertentu), coba fallback ke 1.5-flash
        if (!response.ok) {
          const errDetail = await response.text()
          console.error(`[TanyaKimia AI] Gemini 2.5 Flash Error (${response.status}):`, errDetail)

          try {
            const fallbackResponse = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey.trim()}`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
              }
            )
            if (fallbackResponse.ok) {
              response = fallbackResponse
            } else {
              const fbErrDetail = await fallbackResponse.text()
              console.error(`[TanyaKimia AI] Gemini 1.5 Flash Fallback Error (${fallbackResponse.status}):`, fbErrDetail)
            }
          } catch (fbNetErr) {
            console.error('[TanyaKimia AI] Gemini 1.5 Flash Network Error:', fbNetErr)
          }
        }

        if (!response.ok) {
          throw new Error(`Google Gemini API Error HTTP ${response.status}`)
        }

        const data = await response.json()
        const rawAiReply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          getLocalKnowledgeResponse(text)

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: rawAiReply,
            source: 'gemini',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
      } catch (err) {
        console.error('[TanyaKimia AI] Pemanggilan Gemini API gagal, beralih ke basis pengetahuan lokal:', err)
        const fallbackReply = getLocalKnowledgeResponse(text)
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: fallbackReply,
            source: 'local',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
      } finally {
        setIsLoading(false)
      }
    } else {
      // Mesin Respons Cadangan Lokal Cerdas
      setTimeout(() => {
        const reply = getLocalKnowledgeResponse(text)
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: reply,
            source: 'local',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
        setIsLoading(false)
      }, 350)
    }
  }

  const handleClearHistory = () => {
    if (window.confirm('Bersihkan riwayat percakapan TanyaKimia AI?')) {
      const resetMsg = [
        {
          id: 'msg-welcome',
          sender: 'ai',
          text: 'Riwayat obrolan telah dibersihkan. Ada materi Laju Reaksi atau tahap POE yang ingin kamu tanyakan kembali?',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
      setMessages(resetMsg)
      try {
        sessionStorage.setItem('kimiaku-ai-tutor-messages', JSON.stringify(resetMsg))
      } catch {}
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <>
      {/* 1. Tombol Melayang (Floating Action Button) TanyaKimia AI */}
      <button
        type="button"
        className={`ai-tutor-fab-btn ${isOpen ? 'is-active' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        title={isOpen ? 'Tutup TanyaKimia AI' : 'Buka Asisten Belajar TanyaKimia AI'}
        aria-label="Asisten Belajar TanyaKimia AI"
        aria-expanded={isOpen}
      >
        <span className="ai-fab-icon-wrap">
          <Sparkles size={19} className="ai-fab-sparkle-icon" />
        </span>
        <span className="ai-fab-label hidden sm:inline">TanyaKimia AI</span>
        <span className="ai-fab-badge">Fase F</span>
      </button>

      {/* 2. Jendela Percakapan Melayang Kompak */}
      {isOpen && (
        <aside
          className="ai-tutor-chat-window animate-slideUpFade"
          role="dialog"
          aria-label="Jendela Chat TanyaKimia AI"
        >
          {/* Header Jendela Chat */}
          <div className="ai-chat-header">
            <div className="ai-header-left">
              <div className="ai-avatar-badge">
                <Bot size={18} />
                <span className="ai-online-dot" title="Online" />
              </div>
              <div className="ai-header-titles">
                <div className="ai-header-name">
                  <span>TanyaKimia AI</span>
                  <span className="ai-header-pill">Asisten Belajar</span>
                </div>
                <small className="ai-header-sub">
                  Kinetika Kimia SMA Kelas XI • Sintaks POE
                </small>
              </div>
            </div>

            <div className="ai-header-actions">
              <button
                type="button"
                className="ai-action-btn"
                onClick={handleClearHistory}
                title="Bersihkan riwayat percakapan"
                aria-label="Bersihkan chat"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="ai-action-btn close-btn"
                onClick={() => setIsOpen(false)}
                title="Tutup jendela chat"
                aria-label="Tutup TanyaKimia AI"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Banner Pertanyaan Cepat (Quick Prompts) */}
          <div className="ai-quick-prompts-bar">
            <div className="quick-prompts-label">
              <Lightbulb size={13} className="text-amber-500" />
              <span>Pertanyaan Cepat:</span>
            </div>
            <div className="quick-prompts-scroll">
              {QUICK_PROMPTS.map((qp, index) => (
                <button
                  key={index}
                  type="button"
                  className="btn-quick-prompt-pill"
                  onClick={() => handleSendMessage(qp.query)}
                  disabled={isLoading}
                >
                  <span>{qp.label}</span>
                  <ArrowRight size={11} />
                </button>
              ))}
            </div>
          </div>

          {/* Area Riwayat Pesan Percakapan */}
          <div className="ai-messages-container">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-message-row ${msg.sender === 'user' ? 'user-row' : 'ai-row'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="ai-msg-avatar">
                    <Sparkles size={13} />
                  </div>
                )}
                <div className={`ai-message-bubble ${msg.sender === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
                  {msg.sender === 'ai' ? (
                    <FormattedAiMessage content={msg.text} />
                  ) : (
                    <div className="bubble-text whitespace-pre-wrap">{msg.text}</div>
                  )}
                  <div className="bubble-meta">
                    <span className="bubble-time">{msg.time}</span>
                    {msg.source && (
                      <span className="bubble-source">
                        {msg.source === 'gemini' ? '• Gemini 2.5' : '• Basis Pengetahuan'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Indikator AI Sedang Menganalisis */}
            {isLoading && (
              <div className="ai-message-row ai-row">
                <div className="ai-msg-avatar">
                  <Sparkles size={13} className="animate-spin" />
                </div>
                <div className="ai-message-bubble ai-bubble typing-bubble">
                  <div className="typing-dots-wrap">
                    <span className="dot dot-1" />
                    <span className="dot dot-2" />
                    <span className="dot dot-3" />
                  </div>
                  <span className="typing-hint-text">TanyaKimia AI sedang menganalisis konsep...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Kotak Input Pesan & Tombol Kirim */}
          <div className="ai-chat-input-area">
            <div className="ai-input-wrapper">
              <textarea
                ref={inputRef}
                rows={1}
                className="ai-chat-input"
                placeholder="Tanyakan materi laju reaksi, energi aktivasi, atau POE..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                type="button"
                className={`btn-ai-send ${inputValue.trim() ? 'has-text' : ''}`}
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isLoading}
                title="Kirim pertanyaan (Enter)"
                aria-label="Kirim pesan"
              >
                <Send size={15} />
              </button>
            </div>
            <div className="ai-input-helper-note">
              <span>Tekan <strong>Enter</strong> untuk mengirim &bull; Respon fokus pada kinetika kimia & sintaks POE</span>
            </div>
          </div>
        </aside>
      )}
    </>
  )
}
