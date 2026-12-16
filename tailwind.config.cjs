module.exports = {
  content: [
    './index.html',
    './App.tsx',
    './index.tsx',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
    './services.catalog.ts',
    './site.config.ts',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Regalo Corporate Sans"',
          '"Noto Sans JP"',
          '"Hiragino Sans"',
          '"Yu Gothic"',
          'Meiryo',
          'sans-serif',
        ],
      },
      colors: {
        // 白地に墨色の文字。色は朱の差し色1つだけ。背景は3色：基本・交互の節・カード
        paper: {
          DEFAULT: '#ffffff',
          alt: '#f3f3f1',
          card: '#ffffff',
        },
        slate: {
          50: '#f8f8f7',
          100: '#f1f1ef',
          200: '#e3e3e0',
          300: '#cfcfcb',
          400: '#a2a29d',
          500: '#74746f',
          600: '#565652',
          700: '#3d3d3a',
          800: '#2a2a28',
          900: '#1b1b1a',
          950: '#111110',
        },
        brand: {
          // 主色は墨。ボタン・リンク・強調に使う
          primary: {
            50: '#f3f3f1',
            100: '#e7e7e4',
            200: '#cfcfcb',
            300: '#a2a29d',
            400: '#74746f',
            500: '#565652',
            600: '#3d3d3a',
            700: '#1b1b1a',
            800: '#000000',
            900: '#000000',
          },
          // 差し色の朱。お金の流れの到着点など、1画面に1か所だけ
          accent: {
            50: '#fdf1ee',
            100: '#fae0d9',
            200: '#f3bcae',
            300: '#ea917c',
            400: '#de6449',
            500: '#cc4529',
            600: '#b5381f',
            700: '#932d19',
            800: '#742414',
            900: '#561b0f',
          },
          night: '#141413',
          ink: '#1b1b1a',
          muted: '#565652',
        },
      },
    },
  },
  plugins: [],
};
