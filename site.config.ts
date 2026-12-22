import { NavItem, CompanyProfile, CaseStudy, NewsItem } from './types';

const CONTACT_EMAIL = 'contact@regalocom.net';
export const JASRAC_RELATION_LABEL = 'JASRACへの管理委託';
const BRAND_POSITIONING = {
  homepageOffer:
    'YouTubeチャンネルに合わせたオリジナルBGMを、制作費・月額費なしで作ります。そのBGMを使った動画の著作権使用料は、管理団体から当社に分配された額の80%を、チャンネル運営者の方にお支払いします。',
  homepageOtherServices:
    'ほかに、YouTube動画の企画・投稿と、進捗共有やレポート作成の自動化を行っています。こちらは作業範囲と費用をお見積りしてから始めます。',
  companySummary:
    '株式会社Regaloは京都府長岡京市を拠点に、BGM制作、音楽出版、YouTube・SNS運用、業務自動化を行っています。',
  crossFunctionalLabel: '音楽・動画・制作進行に対応',
  serviceDetailEyebrow: 'SERVICE',
  footerTagline: 'BGM制作、音楽出版、YouTube・SNS運用、業務自動化を行っています。',
} as const;

export const companyProfile: CompanyProfile = {
  brandName: 'Regalo',
  legalName: '株式会社Regalo',
  representative: '塩田玲央',
  phone: '070-9131-7882',
  address: '〒617-0813 京都府長岡京市井ノ内南内畑11-14',
  established: '2024年6月10日',
  capital: '100万円',
  corporateNumber: '4130001077277',
  partnerBanks: ['住信SBIネット銀行', 'GMOあおぞら銀行', 'みずほ銀行'],
  business: [
    '音楽出版・BGM制作',
    'YouTube・SNS運用',
    '制作進行・業務自動化',
  ],
  contactEmail: CONTACT_EMAIL,
};

export const cases: CaseStudy[] = [
  {
    serviceSlug: 'music-publishing',
    title: 'BGMの利用条件を一覧化',
    clientType: 'YouTube・BGM運用',
    challenge: '契約書や楽曲情報が分散し、動画ごとの利用条件を確認するのに時間がかかる。',
    scope: '対象の楽曲、権利者、契約、使う場所を調べ、台帳と公開前チェック表を作る。',
    outcome: '楽曲と利用条件を台帳にまとめ、公開前に見る項目と担当者を文書にする。',
    results: ['対象楽曲と契約資料を一覧化', '利用条件の確認項目を設定', '公開前の確認担当を明記'],
    deliverables: ['楽曲・契約情報の台帳', '利用条件チェック表', '公開前の確認手順'],
    sample: {
      name: '楽曲・契約情報の台帳',
      columns: ['曲名', '権利者', '使う場所', '確認日'],
      rows: [
        ['朝の散歩道', '当社', '本編・Shorts', '12/01'],
        ['夜のキッチン', '作曲者と契約', '本編のみ', '12/03'],
        ['週末ドライブ', '確認中', '—', '—'],
      ],
    },
  },
  {
    serviceSlug: 'sns-management',
    title: 'YouTubeの制作・投稿管理',
    clientType: 'YouTube運用',
    challenge: '企画・制作・承認・投稿を誰が担当するのかがあいまいで、公開後の数字も記録できていない。',
    scope: '投稿計画と担当・承認の手順を決め、公開後の数字を定例レポートにまとめる。',
    outcome: '企画から投稿までの担当と、公開後に見る数字を文書にする。',
    results: ['投稿計画と担当を明記', '承認手順を設定', '公開後の指標を記録'],
    deliverables: ['投稿計画表', '制作・承認手順', '定例レポートの雛形'],
    sample: {
      name: '投稿計画表',
      columns: ['公開日', '企画', '担当', '状態'],
      rows: [
        ['12/20', '年末のまとめ', '制作A', '台本の確認待ち'],
        ['12/27', '視聴者の質問', '制作B', '編集中'],
        ['01/03', '新年の目標', '未定', '企画のみ'],
      ],
    },
  },
  {
    serviceSlug: 'workflow-automation',
    title: '制作進行の共有・通知を自動化',
    clientType: '制作進行',
    challenge: '素材の置き場所、進捗、確認依頼が複数のツールに分かれていて、連絡を手作業でしている。',
    scope: 'Google Drive、Google Sheets、Discordをどうつなぐかを決め、進捗と確認依頼の通知を設定する。',
    outcome: '素材の置き場所、進捗の更新方法、通知の条件を決めて共有する。',
    results: ['素材の保存先を整理', '進捗の更新方法を設定', '確認依頼の通知条件を設定'],
    deliverables: ['共有フォルダの構成表', '進捗管理シート', '通知条件の一覧', '運用手順書'],
    sample: {
      name: '通知条件の一覧',
      columns: ['いつ', '何を', '誰に'],
      rows: [
        ['進捗が「確認待ち」になったら', '確認依頼', '確認担当'],
        ['締切の前日', '締切の連絡', '制作担当'],
        ['毎週月曜 9:00', '先週の集計', 'チーム全員'],
      ],
    },
  },
];

export const newsItems: NewsItem[] = [
  { date: '2026.12.18', title: 'ホームページのデザインを刷新' },
  {
    date: '2026.12.12',
    title: 'YouTubeチャンネル向けBGM提供の仕組みと条件を記事で公開',
    href: '/articles/bgm-revenue-share-how-we-work/',
  },
  { date: '2026.11.27', title: 'ホームページの構成を更新' },
  { date: '2026.10.19', title: '会社情報にACRCloudとの事業協力を掲載' },
  {
    date: '2026.08.15',
    title: '法人向け事業案内、発注前のFAQ、法務ページを更新',
  },
  {
    date: '2026.03.30',
    title: 'クラウドワークス公式メディア「クラウドソーシングTimes」に掲載',
    href: 'https://crowdworks.jp/times/interview/28780/',
  },
  { date: '2026.02.18', title: '業務自動化・制作進行支援を開始' },
  { date: '2025.12.08', title: '音楽著作権管理者養成講座を修了' },
  { date: '2025.04.12', title: 'ホームページリニューアル' },
];

export const siteConfig = {
  companyName: 'Regalo',
  companyNameEn: 'Regalo Inc.',
  contactEmail: CONTACT_EMAIL,
  contactFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdbqMVhTDUHcfhnrv5Vj96aBF9WhyAwysTfmG9CdgElhrGm1A/viewform',
  representativeProfile:
    '株式会社Regalo代表の塩田玲央です。京都府長岡京市を拠点に、音楽出版、YouTube・SNS運用、制作進行を行っています。2025年度に日本音楽出版社協会が主催する音楽著作権管理者養成講座を修了しました。',
  verificationLinks: {
    corporateRegistry:
      'https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=4130001077277',
    mediaCoverage: 'https://crowdworks.jp/times/interview/28780/',
    trainingProgram: 'https://mpaj.or.jp/news/17695',
  },
  businessCooperation: {
    acrCloud: {
      href: 'https://www.acrcloud.com/',
      logo: '/images/partners/acrcloud-logo.png',
    },
  },
  siteTitle: 'Regalo | 音楽出版・BGM制作・YouTube運用・業務自動化',
  siteDescription:
    '株式会社Regaloは京都府長岡京市を拠点に、BGM制作、音楽出版、YouTube・SNS運用、業務自動化を行っています。',
  positioning: BRAND_POSITIONING,
  companyProfile,
  cases,
  newsItems,
  navItems: [
    { label: 'ホーム', href: '/' },
    { label: '音楽出版・BGM制作', href: '/services/music-publishing/' },
    { label: 'YouTube・SNS', href: '/services/sns-management/' },
    { label: '制作進行・自動化', href: '/services/workflow-automation/' },
    { label: '会社情報', href: '/company' },
  ] as NavItem[],
};
