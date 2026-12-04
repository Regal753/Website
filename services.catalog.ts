import { Bot, Music, Youtube } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface ServiceDetailSection {
  title: string;
  points: string[];
}

interface ServiceCaseItem {
  title: string;
  summary: string;
}

interface ServicePricingModel {
  summary: string;
  items: string[];
}

interface ServiceProcessStep {
  title: string;
  description: string;
}

interface ServiceMediaAssets {
  listImage: string;
  galleryImages: string[];
}

interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceCatalogItem {
  slug: string;
  title: string;
  description: string;
  items: string[];
  icon: LucideIcon;
  color: string;
  detailLead: string;
  detailSummary: string;
  detailSections: ServiceDetailSection[];
  caseHighlights: ServiceCaseItem[];
  pricing: ServicePricingModel;
  processSteps: ServiceProcessStep[];
  audience: string[];
  intakeItems: string[];
  boundaries: string[];
  faqs: ServiceFaqItem[];
  techStack: string[];
  media: ServiceMediaAssets;
}

const serviceCatalogBase: ServiceCatalogItem[] = [
  {
    slug: 'sns-management',
    title: 'YouTube・SNS運用',
    description:
      'YouTubeを中心に、動画の企画から投稿、公開後の振り返りまでを担当します。',
    items: ['動画の企画・台本', '制作進行', '投稿管理', '公開後の分析'],
    icon: Youtube,
    color: 'from-red-500 to-red-600',
    detailLead:
      '動画の企画と台本、制作の進行、投稿の管理を行います。公開後は再生数などの数字を見て、次の企画に生かします。',
    detailSummary:
      'どの工程をRegaloが受け持つかは、チャンネルの今の状況と社内の体制を伺って決めます。',
    detailSections: [
      {
        title: '主な提供内容',
        points: [
          '動画の企画と台本づくり、制作担当への依頼',
          'タイトルとサムネイルのチェックと記録',
          '投稿予定と承認状況の管理',
          '公開後の数字の集計と、定例での報告',
        ],
      },
      {
        title: '対応課題',
        points: [
          '企画から公開まで、誰が作って誰がOKを出すのかを決めたい',
          '投稿の結果を毎回記録して、あとから振り返れるようにしたい',
          '制作会社とのやり取りを、一つの進行表にまとめたい',
        ],
      },
    ],
    caseHighlights: [
      {
        title: '企画から投稿までの担当を明記',
        summary: '投稿計画表に、担当者・確認者・締切を書き込む。',
      },
      {
        title: '公開後の数字を定例レポートに残す',
        summary: '見る数字と報告日を決め、投稿ごとの結果を記録する。',
      },
    ],
    pricing: {
      summary: '投稿本数、お任せいただく範囲、報告の頻度を伺ってから、作業内容と費用をお見積りします。',
      items: [
        '開始時: チャンネルの現状確認、投稿計画、担当・承認手順の作成',
        '月次運用: 企画進行、投稿管理、数値集計、定例報告',
        '追加業務: 撮影・編集の進行管理、追加レポート、担当者向け説明',
      ],
    },
    processSteps: [
      { title: '現状確認', description: '今の運用状況と目標、担当の体制、普段見ている数字を伺います。' },
      { title: '運用手順の作成', description: '企画の方針、制作の手順、投稿計画を作ります。' },
      { title: '運用・振り返り', description: '投稿を管理し、公開後の数字を追います。' },
      { title: '定例報告', description: '結果と、次に打つ手をご報告します。' },
    ],
    audience: [
      'YouTubeの企画・制作・投稿を、複数人で分担している企業',
      '企画から公開後の振り返りまで、やり方をそろえたい企業',
      '社内の担当者と外部の制作者で、役割をはっきり分けたい企業',
    ],
    intakeItems: [
      '対象のチャンネルと、今の投稿状況',
      '目標と普段見ている数字、希望の投稿本数',
      '社内外の担当者と、今の制作の流れ',
    ],
    boundaries: [
      'お任せいただく範囲と報告の頻度は、運用状況を伺ってから決めます。',
      '再生回数や登録者数などの成果は保証できません。',
    ],
    faqs: [
      {
        question: 'YouTube以外のSNSにも対応できますか？',
        answer: 'YouTubeが中心です。ほかのSNSは、今の運用状況や投稿本数、必要な制作工程を伺ってからご案内します。',
      },
      {
        question: '社内担当者や既存の制作会社と一緒に進められますか？',
        answer: 'はい。企画・制作・確認・投稿・振り返りのどこを誰が持つかを決め、今の体制に合わせて進めます。',
      },
      {
        question: '報告内容と頻度はどのように決まりますか？',
        answer: '見ている数字、投稿本数、定例会の有無を伺い、レポートの項目と頻度をお見積りと一緒にお出しします。',
      },
    ],
    techStack: ['YouTube Analytics', 'Google Sheets', 'Looker Studio', 'Discord'],
    media: {
      listImage: 'images/services/sns-cover.webp',
      galleryImages: [
        'images/services/sns-gallery-1.webp',
        'images/services/sns-gallery-2.webp',
      ],
    },
  },
  {
    slug: 'music-publishing',
    title: '音楽出版・BGM制作',
    description:
      'BGMの制作と、楽曲の権利者や契約内容の整理を行います。動画で使うときの利用条件のチェックも手伝います。',
    items: ['BGM制作', '楽曲・契約情報の整理', '利用条件の確認', '公開前の確認手順'],
    icon: Music,
    color: 'from-brand-primary-500 to-brand-primary-600',
    detailLead:
      'BGMを制作し、楽曲ごとの権利者や契約内容を台帳にまとめます。動画などで使う前に何をチェックすればよいか、その手順も作ります。',
    detailSummary:
      'まず対象の楽曲と使い道、お手元の契約書類を見せていただいてから始めます。',
    detailSections: [
      {
        title: '主な提供内容',
        points: [
          '楽曲ごとの権利者、契約、利用先を台帳に記録',
          '本編用・Shorts用など、使い道に合わせたBGMの制作',
          '利用条件のチェック項目と担当者の設定',
          '公開前チェック表と、台帳の更新手順の作成',
        ],
      },
      {
        title: '対応課題',
        points: [
          '楽曲の情報と契約書が、別々の場所にある',
          '動画ごとに利用条件をチェックする手順が決まっていない',
          '作ったBGMの用途やバージョン違いを、一覧で見られない',
        ],
      },
    ],
    caseHighlights: [
      {
        title: '公開前の権利チェックの手順を作る',
        summary: '楽曲・契約の台帳と、公開前チェック表を作る。',
      },
      {
        title: '用途別のBGMを納品',
        summary: '本編、Shortsなど、用途に合わせた長さと形式で納品する。',
      },
    ],
    pricing: {
      summary: '制作する曲数、管理する曲数、使い道を伺ってから、作業内容と費用をお見積りします。',
      items: [
        '初期整備: 対象楽曲と契約資料の確認、台帳・チェック表の作成',
        'BGM制作: 用途・長さ・納品形式を決めて制作',
        '継続管理: 台帳の更新と、利用条件・登録情報の定期チェック',
      ],
    },
    processSteps: [
      { title: '要件確認', description: '使い道、制作の条件、管理する楽曲を伺います。' },
      { title: 'BGM制作・管理設計', description: 'BGMを制作し、権利情報をチェックする手順を作ります。' },
      { title: '運用開始', description: '台帳とチェック手順を、実際の運用で使い始めます。' },
      { title: '定期チェック', description: '登録情報、利用状況、台帳を定期的に見直します。' },
    ],
    audience: [
      'YouTubeなどでBGMを使う法人・制作会社',
      '楽曲・権利者・契約・利用条件の情報が、ばらばらになっている企業',
      '公開前のチェック手順と、誰が責任を持つかを決めたい企業',
    ],
    intakeItems: [
      '対象の楽曲、使う場所、使う期間が分かる資料',
      '権利者・管理団体・今の契約に関する資料',
      '今のチェック方法と、管理台帳があるかどうか',
    ],
    boundaries: [
      'Regaloが手伝うのは、権利情報・契約情報・チェック手順の整理です。',
      '利用を許可するかどうかや使用料は、権利者や管理団体が決めます。',
      '個別の案件について法的な判断はしません。権利侵害がないことの保証もしていません。',
    ],
    faqs: [
      {
        question: 'Regaloが楽曲の利用許諾を判断しますか？',
        answer: 'いいえ。Regaloは権利者・契約・利用条件の情報と、チェックの手順を整えます。利用を許可するかどうかや使用料は、権利者や管理団体が決めます。',
      },
      {
        question: '資料が整理できていなくても相談できますか？',
        answer: 'はい。対象の楽曲、使う場所、今の契約、今のチェック方法について分かるところから伺い、足りない情報を洗い出します。',
      },
      {
        question: '契約書や管理台帳はどのように共有しますか？',
        answer: 'はじめのお問い合わせでは概要だけお送りください。契約書や台帳などの資料は、こちらから返信したあとで共有方法をお伝えします。',
      },
    ],
    techStack: ['Google Sheets', 'Google Drive', '契約管理台帳', '公開前チェック表'],
    media: {
      listImage: 'images/services/music-cover.webp',
      galleryImages: [
        'images/services/music-gallery-1.webp',
        'images/services/music-gallery-2.webp',
      ],
    },
  },
  {
    slug: 'workflow-automation',
    title: '制作進行・業務自動化',
    description:
      'レポート作成や進捗の連絡など、くり返しの作業を自動化します。',
    items: ['進捗共有', 'レポート作成', '通知・確認依頼', '業務の自動化'],
    icon: Bot,
    color: 'from-cyan-500 to-cyan-600',
    detailLead:
      'レポートの作成、進捗の共有、確認依頼の送信など、毎回手でやっている作業を自動化します。',
    detailSummary:
      '今使っているツールと仕事の流れを伺い、どこを自動にするかを決めます。',
    detailSections: [
      {
        title: '主な提供内容',
        points: [
          '週次・月次レポートの集計と共有',
          'Drive・Sheets・Discordの間での進捗通知',
          '締切の通知と確認依頼の送信',
          '運用を始めたあとの点検項目と、変更手順の作成',
        ],
      },
      {
        title: '対応課題',
        points: [
          '同じ数字を、毎週手で転記している',
          '素材の置き場所と進捗表が、別々になっている',
          '確認依頼や催促を、手で送っている',
        ],
      },
    ],
    caseHighlights: [
      {
        title: '定例レポートの集計・共有を自動化',
        summary: '集計のしかた、出力の形式、共有先を決めて設定する。',
      },
      {
        title: '進行通知と確認依頼を自動化',
        summary: '通知の条件、送り先、確認の手順を決めて設定する。',
      },
    ],
    pricing: {
      summary: '自動化したい作業、今使っているシステム、保守の範囲を伺ってから、作業内容と費用をお見積りします。',
      items: [
        '開始時: 今の作業と、使っているツールの把握',
        '構築: レポート集計、進捗通知、確認依頼の設定',
        '運用後: 動作確認、変更対応、手順書の更新',
      ],
    },
    processSteps: [
      { title: '現状確認', description: '今の作業手順、担当者、使っているシステムを伺います。' },
      { title: '要件定義', description: '自動化する範囲、通知の条件、確認の手順を決めます。' },
      { title: '構築・試行', description: '設定して動作を確かめ、実際の業務で試します。' },
      { title: '運用開始', description: '本番で動かし、動作と変更点を定期的に点検します。' },
    ],
    audience: [
      '進捗・素材・確認依頼が、複数のツールに散らばっている企業',
      'レポート作成や定例の連絡にかかる手間を減らしたい企業',
      '小さな作業から、少しずつ自動化したい企業',
    ],
    intakeItems: [
      '今の作業手順と、使っているシステム',
      '自動化したい作業と、その頻度・担当者',
      '通知の送り先、確認する人、うまくいかないときの対応',
    ],
    boundaries: [
      'どこまで自動化できるかは、今のシステムの仕様と権限を見て決めます。',
      '本番で使う前に試運転と動作確認を行い、変更の手順を文書にします。',
    ],
    faqs: [
      {
        question: '現在使っているツールを変更する必要がありますか？',
        answer: '変えなくてかまいません。今の作業手順と権限を伺い、今のツールのまま進められる部分と、変えたほうがよい部分を分けてご案内します。',
      },
      {
        question: '一部の作業だけでも自動化できますか？',
        answer: 'はい。定例レポート、通知、確認依頼などに対象を絞って試し、動くことを確かめてから本番に移します。',
      },
      {
        question: '導入後の変更や保守にも対応できますか？',
        answer: 'はい。対象のシステム、点検の頻度、変更への対応範囲を伺い、運用後の内容もお見積りに含めてお出しします。',
      },
    ],
    techStack: ['Google Drive API', 'Google Sheets API', 'Discord Bot', 'n8n / GCP'],
    media: {
      listImage: 'images/services/ai-cover.webp',
      galleryImages: [
        'images/services/ai-gallery-1.webp',
        'images/services/ai-gallery-2.webp',
      ],
    },
  },
];

const servicePriority = new Map(
  ['music-publishing', 'sns-management', 'workflow-automation'].map((slug, index) => [slug, index]),
);

export const serviceCatalog: ServiceCatalogItem[] = [...serviceCatalogBase].sort(
  (a, b) =>
    (servicePriority.get(a.slug) ?? Number.MAX_SAFE_INTEGER) -
    (servicePriority.get(b.slug) ?? Number.MAX_SAFE_INTEGER),
);

const legacySlugMap: Record<string, string> = {
  'sns-operations': 'sns-management',
  'music-publishing-bgm': 'music-publishing',
  'bgm-production': 'music-publishing',
  'rights-management': 'music-publishing',
  'ai-marketing-strategy': 'workflow-automation',
};

export const getServiceBySlug = (slug: string): ServiceCatalogItem | undefined => {
  const slugWithoutHtml = slug.replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '');
  const normalizedSlug = legacySlugMap[slugWithoutHtml] || slugWithoutHtml;
  return serviceCatalog.find((service) => service.slug === normalizedSlug);
};
