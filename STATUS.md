# Circle Developer Grants — STATUS (15 Des 2026 ~07:55 WIB)

Belum submit aplikasi, belum buat akun portal, Rp0. User: KYC/screening
dilewati dulu ("Yg pke kyc lwt dlu") — finalist screening hanya bila terpilih,
keputusan user saat itu.

## Rules terverifikasi (circle.com/grant, dibaca 15 Des 2026)
- Gratis apply, rolling tanpa deadline, portal circle.questbook.app.
- Grant $10.000–$100.000 USDC (FAQ lama: mulai $5.000 early-stage), kebanyakan
  $10–20rb, cair per milestone disetujui, bukan di muka.
- Wajib: working product (bukan ide/deck), roadmap peran Arc + produk Circle,
  ≥1 integrasi Circle bisa didemo video (tidak punya bukan auto-gugur tapi
  berbobot). Arc harus jadi settlement layer USDC.
- Fokus: agentic economic activity, stablecoin FX, P2P, treasury, prediction
  markets, lending. Traction diprioritaskan; ≥$25rb butuh traction terbukti.
- Indonesia tidak dilarang di halaman resmi. Finalis wajib "applicable
  screenings" sebelum lanjut — flag KYC, jangan submit tanpa keputusan user
  soal itu. Tidak email tanya payout.

## MVP jadi: AgentPay (repo lokal, commit 07f9014)
Agent-to-agent USDC escrow di Arc: buyer agent escrow USDC → worker submit
proof hash → release; refund lewat deadline.
- contracts/AgentEscrow.sol (4.013 byte) + MockUSDC.sol untuk tes lokal.
- src/agentpay.mjs CLI Arc testnet (chain 5042002 terverifikasi live via RPC
  rpc.testnet.arc.io, USDC 0x3600…0000, gas = USDC).
- Tes lokal LULUS: create→fund→submit→release, wrong-worker ditolak, refund.
- Wallet testnet burner: buyer 0xFB57a09d5AB85A56000F3d1872159d2a7Eb3562b,
  worker 0x9efB8654bfA6Cc8F0685E36E5834A2bf422A4016 (key di .keys/ chmod 600,
  gitignored, jangan tampilkan). Saldo 0 USDC.
- Faucet API faucet.circle.com enum blockchain=ARC benar tapi kena
  reCAPTCHA — klaim harus via browser (parent), gratis 20 USDC/2 jam.
- APPLICATION-DRAFT.md: ask $10.000, 3 milestone $2.500/$3.500/$4.000,
  jujur pre-launch tanpa traction. VIDEO-SCRIPT.md siap rekam 2 menit.

## Sisa langkah parent/user
1. Browser: faucet.circle.com → USDC → Arc Testnet → kirim ke buyer address
   di atas (reCAPTCHA mungkin langkah user bila browser gagal).
2. `cd ~/workspace/circle-grant && node src/agentpay.mjs deploy` lalu demo
   create/submit/release 1 USDC, catat tx + alamat kontrak di sini.
3. Push repo ke GitHub Eday25 (publik), rekam+upload video demo YouTube.
4. Isi placeholder APPLICATION-DRAFT.md, lalu keputusan user: submit portal
   Questbook (akun bhokete) + terima risiko finalist screening/KYC bila lolos.
   Jangan submit sebelum 1–3 beres (integrasi terdemo = syarat berbobot).

## Update 15 Des 2026 ~08:00 WIB — deploy + demo + repo + video BERES
- Faucet 20 USDC masuk buyer (tx 0xae73d919...f0dd). Saldo akhir buyer
  18.467148 USDC, worker 1.498608 USDC.
- AgentEscrow DEPLOYED Arc testnet: 0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661
  https://explorer.testnet.arc.io/address/0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661
- Lifecycle 1 USDC penuh: create 0x9cb2d082423191baadeba97069da5524367c450df9db10489f3e36b8148fddba
  (fund tx tidak dicetak CLI), proof 0x18653ffe79c4ffaee7c08f5758721146e36153f2d6ddabdda4b9da02c3a17e72,
  release 0x722e54f31a43b2cad9e944660b2150e17e9e8961495e6f0bfa84094b3d119083.
  Job #1 state Released. Log: demo-log.txt.
- Repo publik: https://github.com/Eday25/agentpay-arc (commit b7ea041).
- Video demo agentpay-demo.mp4 49 detik 720p voiceover Inggris + subtitle.
  BELUM upload YouTube — subagent tidak bisa browser; paket siap di
  YOUTUBE-UPLOAD.md, parent upload publik @edisulistiyanto4807 lalu isi URL
  ke APPLICATION-DRAFT.md.
- Portal grant TIDAK disubmit (finalist screening/KYC nunggu keputusan user).
