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
      fontSize: {
        // 最小の文字は13px。12pxは小さすぎて読みにくいので、text-xs を13pxに引き上げる
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
      },
      colors: {
        // 白地に紺の文字と帯。差し色は真鍮色1つだけ。背景は3色：基本・交互の節・カード
        paper: {
          DEFAULT: '#ffffff',
          alt: '#f4f5f6',
          card: '#ffffff',
        },
        slate: {
          50: '#f6f7f8',
          100: '#eef0f2',
          200: '#dde1e5',
          300: '#c4cad1',
          400: '#97a0aa',
          500: '#6b7580',
          600: '#4f5a66',
          700: '#37414d',
          800: '#252e38',
          900: '#18202a',
          950: '#0f151c',
        },
        brand: {
          // 主色は紺。ボタン・リンク・帯に使う
          primary: {
            50: '#eef3f8',
            100: '#d9e4ef',
            200: '#b3c8dd',
            300: '#86a5c4',
            400: '#5a80a8',
            500: '#3d6390',
            600: '#2a4d78',
            700: '#1b3a5f',
            800: '#132b49',
            900: '#0c1f36',
          },
          // 差し色の真鍮色。英字の小見出しと、お金の流れの到着点など要所だけ
          accent: {
            50: '#faf6ec',
            100: '#f3ead0',
            200: '#e7d49f',
            300: '#d9bb6c',
            400: '#c9a347',
            500: '#b38b30',
            600: '#977326',
            700: '#795b20',
            800: '#5c451a',
            900: '#433214',
          },
          night: '#0f2440',
          // フッター用の一段暗い紺。直前の紺の帯とつながって見えないようにする
          'night-deep': '#0a1930',
          ink: '#15202c',
          muted: '#4f5a66',
        },
      },
    },
  },
  plugins: [],
};
