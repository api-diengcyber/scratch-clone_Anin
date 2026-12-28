// Konfigurasi Tailwind CDN (harus dimuat SETELAH cdn.tailwindcss.com)
//
// TEMA HIJAU — gaya dashboard "UStudy" versi hijau.
// Semua class lama (sky-*, blue-*, indigo-*, cyan-*, violet-*) yang dipakai di
// index.html & file .js dipetakan ke palet hijau di bawah, jadi seluruh halaman
// ikut berubah warna tanpa mengedit class satu per satu.
//   jade  = hijau utama (brand)
//   teal  = hijau kebiruan (pendamping)
//   lime  = hijau muda (aksen kecil)
//   sage  = netral abu-hijau (menggantikan slate)
// Font hanya 2: Plus Jakarta Sans (UI) dan JetBrains Mono (khusus kode).
// amber / rose / emerald tetap dipakai sebagai warna status (peringatan, bahaya, sukses).

const jade = {
  50:  '#F4F6FB',
  100: '#E5EDFF',
  200: '#C7D7FE',
  300: '#93B4FD',
  400: '#6B9BFF',
  500: '#3B82F6',
  600: '#0049E8',
  700: '#0042CC',
  800: '#0C1330',
  900: '#0C1330',
  950: '#050E2A',
};
const teal = {
  50:  '#EFF3FC',
  100: '#D0DCF7',
  200: '#7BA5FF',
  300: '#5087FF',
  400: '#2268FF',
  500: '#0050FD',
  600: '#0048E4',
  700: '#0043D5',
  800: '#122154',
  900: '#121E44',
  950: '#050D28',
};
// Netral abu-hijau: menggantikan slate bawaan Tailwind (yang kebiruan) supaya teks, garis,
// dan permukaan mode gelap di SEMUA halaman senada dengan dashboard.
const sage = {
  50:  '#F3F5F9',
  100: '#E7EAF3',
  200: '#DADCE5',
  300: '#BDC1CE',
  400: '#8A90A3',
  500: '#62687C',
  600: '#4A4F5F',
  700: '#373B49',
  800: '#121B37',
  900: '#0B1021',   // permukaan kartu mode gelap
  950: '#070A15',   // latar halaman mode gelap
};
const lime = {
  50:  '#E8EEFC',
  100: '#97B8FF',
  200: '#75A0FF',
  300: '#4B84FF',
  400: '#8DB4FF',
  500: '#0D59FF',
  600: '#004CF0',
  700: '#0046DC',
  800: '#0042CF',
  900: '#19254D',
  950: '#08102A',
};

tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        jade,
        slate: sage,
        sky: jade,
        blue: jade,
        indigo: teal,
        cyan: teal,
        violet: lime,
        purple: lime,
        cyber: {
          50: jade[50],
          100: jade[100],
          500: jade[600],
          600: jade[700],
          accent: jade[400],
        },
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(16, 29, 70, 0.06), 0 4px 6px -2px rgba(16, 29, 70, 0.03)',
        'soft-hover': '0 14px 30px -8px rgba(0, 66, 208, 0.16), 0 4px 6px -2px rgba(16, 29, 70, 0.05)',
        'card': '0 1px 2px rgba(16, 29, 70, 0.04), 0 12px 28px -14px rgba(16, 29, 70, 0.10)',
        'card-hover': '0 16px 34px -10px rgba(0, 73, 232, 0.20), 0 4px 6px -2px rgba(16, 29, 70, 0.05)',
        'glow-sky': '0 0 22px -3px rgba(0, 80, 253, 0.35)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
};
