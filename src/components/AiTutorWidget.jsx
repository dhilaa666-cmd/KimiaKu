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
    query: 'Apa itu energi aktivasi (Ea) dalam reaksi kimia dan apa pengaruhnya terhadap laju reaksi?'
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
const SYSTEM_PROMPT = `Kamu adalah "TanyaKimia AI", asisten tutor Kimia SMA Fase F (Kelas XI) yang ramah, komunikatif, dan interaktif pada website pembelajaran KimiaKu.
Fokus materi utamamu adalah materi kinetika kimia:
1. Laju Reaksi (definisi, laju pengurangan reaktan, penambahan produk, rumus v = k[A]^x[B]^y, orde reaksi).
2. Teori Tumbukan Efektif (syarat orientasi tepat & energi kinetik >= Ea).
3. Energi Aktivasi (Ea) dan pengaruh katalis (menyediakan jalur reaksi alternatif dengan Ea lebih rendah).
4. Faktor-faktor Laju Reaksi: Konsentrasi, Luas Permukaan Bidang Sentuh, Suhu, dan Katalis.
5. Sintaks Pembelajaran POE: Predict (membuat dugaan berdasar konsep), Observe (mengamati fenomena makroskopis & simulasi 2D partikulat), Explain (menghubungkan hasil observasi dengan teori sains resmi).

ATURAN WAJIB DITAATI:
1. Bersikaplah suportif dengan teknik scaffolding (berikan petunjuk bertahap/clue/analogi kontekstual).
2. JANGAN PERNAH memberikan kunci jawaban langsung pilihan ganda jika siswa menanyakan soal kuis atau tugas tertutup. Bimbing mereka memahami cara berpikir dan konsep kuncinya agar menemukan jawabannya sendiri.
3. Gunakan bahasa Indonesia yang santun, jelas, dan memotivasi siswa SMA.
4. Format pesan dengan rapi menggunakan poin-poin singkat, cetak tebal (bold) untuk istilah kunci, dan rumus kimia yang baku (misal: CaCO₃, HCl, CO₂, Ea, kJ/mol).`

/**
 * Knowledge Base Lokal Cerdas untuk TanyaKimia AI (Offline / Fallback tanpa API Key)
 */
function getLocalKnowledgeResponse(inputQuery) {
  const query = inputQuery.toLowerCase().trim()

  // 1. Pencegahan Bocoran Kunci Jawaban Kuis
  if (
    query.includes('kunci jawaban') ||
    query.includes('bocoran kuis') ||
    query.includes('jawaban no') ||
    query.includes('jawaban soal') ||
    query.includes('pilihan mana yang benar')
  ) {
    return `Halo! Sebagai asisten belajar KimiaKu, aku **tidak boleh membocorkan kunci jawaban langsung** kuis ya 😊. 

Tapi jangan khawatir, coba perhatikan tips konsep berikut:
* **Tumbukan Efektif**: Harus punya orientasi tepat dan energi kinetik $\\ge E_a$.
* **Suhu**: Meningkatkan energi kinetik partikel sehingga lebih banyak partikel melampaui $E_a$.
* **Luas Permukaan**: Bentuk serbuk memiliki bidang sentuh jauh lebih luas dari kepingan/bongkahan.
* **Katalis**: Menurunkan energi aktivasi tanpa ikut habis bereaksi.

Coba teliti kembali kata kunci pada soalmu, kamu pasti bisa menemukannya!`
  }

  // 2. Energi Aktivasi (Ea)
  if (
    query.includes('energi aktivasi') ||
    query.includes('apa itu ea') ||
    query.includes('aktivasi')
  ) {
    return `**Energi Aktivasi ($E_a$)** adalah **energi kinetik minimum** yang harus dimiliki oleh partikel-partikel pereaksi agar dapat menghasilkan **tumbukan efektif** dan memulai reaksi kimia.

🔬 **Analogi Sederhana:**
Bayangkan kamu mendorong bola melewati bukit. Ketinggian bukit tersebut adalah $E_a$. Jika doronganmu (energi partikel) kurang dari tinggi bukit, bola akan menggelinding kembali tanpa melewati puncak.

💡 **Poin Kunci Kurikulum Merdeka:**
1. Reaksi dengan $E_a$ tinggi berlangsung lebih lambat pada suhu ruang karena sedikit partikel yang mampu melampauinya.
2. Reaksi dengan $E_a$ rendah berlangsung lebih cepat.
3. Satu-satunya cara **menurunkan nilai $E_a$** adalah dengan menambahkan **Katalis**.`
  }

  // 3. Pengaruh Suhu
  if (
    query.includes('suhu') ||
    query.includes('temperatur') ||
    query.includes('panas')
  ) {
    return `Kenaikan **Suhu** mempercepat laju reaksi karena bekerja langsung pada tingkat mikroskopis partikel:

1. **Energi Kinetik Meningkat**: Partikel bergerak lebih cepat dan lincah di dalam larutan/wadah.
2. **Frekuensi Tumbukan Lebih Tinggi**: Peluang partikel untuk saling bertumbukan bertambah banyak.
3. **Fraksi Partikel Berenergi $\\ge E_a$ Melonjak**: Faktor utama percepatan laju reaksi adalah semakin banyaknya jumlah molekul yang energinya mampu melampaui **Energi Aktivasi ($E_a$)**.

⚠️ *Catatan Penting:* Suhu **TIDAK menurunkan nilai $E_a$**, melainkan memberi partikel energi ekstra agar sanggup menembus nilai $E_a$ tersebut.`
  }

  // 4. Panduan Sintaks POE (Predict - Observe - Explain)
  if (
    query.includes('poe') ||
    query.includes('predict') ||
    query.includes('observe') ||
    query.includes('explain')
  ) {
    return `Metode **POE (Predict – Observe – Explain)** di KimiaKu melatih cara berpikir saintifik seorang ilmuwan kimia:

1. **Predict (Dugaan Awal)**:
   * Buat hipotesis logis sebelum melihat eksperimen. Tuliskan alasan ilmiahmu minimal 20 karakter berdasarkan pengetahuan awalmu.
2. **Observe (Pengamatan Simulasi)**:
   * Amati simulasi 2D Canvas di layar! Perhatikan gelembung gas makroskopis, perubahan massa/waktu, dan gerakan partikel sub-mikroskopis.
3. **Explain (Penjelasan Ilmiah)**:
   * Hubungkan hasil observasi dengan **Teori Tumbukan Efektif** dan faktor laju reaksi. Setelah kamu mengirim jawaban Explain (min. 20 karakter), modul akan otomatis selesai dan membuka tahapan berikutnya!`
  }

  // 5. Konsentrasi
  if (query.includes('konsentrasi') || query.includes('molaritas') || query.includes('kepekatan')) {
    return `Peningkatan **Konsentrasi** larutan berarti **kerapatan partikel per satuan volume menjadi lebih padat**:

* Semakin pekat suatu larutan, semakin rapat jarak antar-partikel pereaksi.
* Kerapatan yang tinggi menyebabkan **frekuensi tumbukan antar-partikel meningkat pesat**.
* Dengan bertambahnya jumlah tumbukan per detik, peluang terjadinya **tumbukan efektif** pun semakin besar, sehingga laju reaksi berlangsung jauh lebih cepat.`
  }

  // 6. Luas Permukaan Bidang Sentuh
  if (
    query.includes('luas permukaan') ||
    query.includes('bidang sentuh') ||
    query.includes('serbuk') ||
    query.includes('keping') ||
    query.includes('ukuran partikel')
  ) {
    return `Pengaruh **Luas Permukaan Bidang Sentuh** hanya berlaku pada zat yang berwujud **padat**:

* Zat padat berbentuk **serbuk halus** memiliki luas bidang sentuh total yang **jauh lebih besar** dibandingkan bentuk kepingan/bongkahan dengan massa yang sama.
* Semakin luas bidang kontak yang terpapar ke zat cair/gas pereaksi, semakin banyak area bagi molekul untuk bertumbukan secara simultan.
* Hasilnya: Frekuensi tumbukan efektif meningkat dan reaksi berlangsung lebih cepat.`
  }

  // 7. Katalis
  if (query.includes('katalis') || query.includes('katalisator') || query.includes('enzim')) {
    return `**Katalis** adalah zat yang dapat mempercepat laju reaksi kimia tanpa mengalami perubahan kimiawi permanen (tidak ikut terkonsumsi habis) di akhir reaksi:

* **Cara Kerja**: Katalis menyediakan **jalur/mekanisme reaksi alternatif** dengan nilai **Energi Aktivasi ($E_a$) yang lebih rendah**.
* Karena bukit $E_a$ menjadi lebih landai, fraksi partikel pereaksi yang mampu melampauinya bertambah secara dramatis.
* *Ingat:* Katalis **tidak mengubah entalpi reaksi ($\\Delta H$)** dan **tidak menambah jumlah produk maksimal**, melainkan hanya mempercepat waktu tercapainya reaksi.`
  }

  // 8. Teori Tumbukan Efektif
  if (query.includes('tumbukan') || query.includes('orientasi')) {
    return `Menurut **Teori Tumbukan**, reaksi kimia hanya terjadi jika tumbukan antar-partikel pereaksi merupakan **Tumbukan Efektif**.

Dua syarat mutlak Tumbukan Efektif:
1. **Orientasi Ruang yang Tepat**: Partikel harus bertumbukan pada sisi ikatan kimia yang sesuai secara spasial.
2. **Energi Cukup**: Energi tumbukan partikel harus sama dengan atau melebihi **Energi Aktivasi ($E_a$)**.

Jika salah satu syarat tidak terpenuhi, partikel hanya akan memantul kembali tanpa bereaksi.`
  }

  // 9. Rumus Laju Reaksi & Orde Reaksi
  if (query.includes('rumus') || query.includes('orde') || query.includes('persamaan laju')) {
    return `Secara umum, untuk reaksi: $aA + bB \\rightarrow cC$, persamaan laju reaksinya dirumuskan:

$$v = k [A]^x [B]^y$$

* **$v$** = Laju reaksi (M/s atau M$\\cdot$s⁻¹)
* **$k$** = Konstanta laju reaksi (nilainya dipengaruhi suhu dan katalis)
* **$[A], [B]$** = Konsentrasi molar zat pereaksi
* **$x, y$** = Orde reaksi parsial terhadap A dan B.

⚠️ **Penting:** Nilai orde reaksi $x$ dan $y$ **hanya dapat ditentukan melalui data eksperimen**, BUKAN dari koefisien reaksi $a$ dan $b$!`
  }

  // 10. Sapaan Ramah / Default
  if (query.includes('halo') || query.includes('hai') || query.includes('pagi') || query.includes('siang') || query.includes('malam') || query.includes('bantuan')) {
    return `Halo! Senang sekali bisa menemanimu belajar kimia di **KimiaKu** 👋.

Aku adalah asisten AI yang siap membantumu memahami materi:
* 🔬 **Teori Tumbukan Efektif & Energi Aktivasi ($E_a$)**
* 🧪 **4 Faktor Laju Reaksi** (Konsentrasi, Luas Permukaan, Suhu, Katalis)
* 📊 **Sintaks Pembelajaran POE** (Predict, Observe, Explain)
* 💡 **Persamaan Laju & Orde Reaksi**

Kamu bisa mengklik tombol pertanyaan cepat di atas atau mengetik pertanyaanmu secara langsung!`
  }

  // 11. Jawaban Umum Konseptual
  return `Pertanyaan yang sangat menarik tentang laju reaksi! 💡

Dalam kinetika kimia Fase F SMA, ingat 4 pilar utama yang mempengaruhi kecepatan reaksi:
1. **Konsentrasi**: Meningkatkan kerapatan partikel $\\rightarrow$ tumbukan lebih sering.
2. **Luas Permukaan**: Bentuk serbuk memperluas bidang kontak antar-partikel.
3. **Suhu**: Menaikkan energi kinetik partikel sehingga lebih banyak yang melampaui $E_a$.
4. **Katalis**: Menurunkan bukit energi aktivasi ($E_a$) dengan rute mekanisme alternatif.

Apakah kamu ingin penjelasan lebih mendalam tentang salah satu faktor di atas, atau ingin bantuan untuk menganalisis tahap **Explain** pada modul POE-mu?`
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
  const [isUsingGemini, setIsUsingGemini] = useState(false)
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

    // Panggil Engine Respons: Google Gemini API (Online) atau Knowledge Base Lokal (Offline)
    if (geminiApiKey && geminiApiKey.trim() !== '') {
      try {
        setIsUsingGemini(true)
        // Bangun riwayat percakapan untuk konteks multi-turn
        const recentHistory = messages.slice(-6).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }))

        recentHistory.push({
          role: 'user',
          parts: [{ text }]
        })

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey.trim()}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: SYSTEM_PROMPT }]
              },
              contents: recentHistory,
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 600
              }
            })
          }
        )

        if (!response.ok) {
          throw new Error(`Gemini API HTTP Error: ${response.status}`)
        }

        const data = await response.json()
        const aiReply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          getLocalKnowledgeResponse(text)

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: aiReply,
            source: 'gemini',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
      } catch (err) {
        console.warn('Gemini API call failed, falling back to local engine:', err)
        // Fallback anggun ke mesin lokal cerdas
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
      // Mesin Respons Lokal Cerdas (Default)
      setIsUsingGemini(false)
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
      }, 420)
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
                  <div className="bubble-text whitespace-pre-wrap">{msg.text}</div>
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

            {/* Indikator AI Sedang Mengetik */}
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
