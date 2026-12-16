import React from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from './SectionHeading';

const faqs = [
  {
    question: '初回相談はどこまで無料ですか？',
    answer:
      '最初のヒアリングで、今の状況とご希望を伺うところまでは無料です。対象の曲数や資料の状態を見たうえで、必要な作業・期間・費用を、作業の前にお見積りします。',
  },
  {
    question: '資料が揃っていなくても相談できますか？',
    answer:
      'はい。対象のYouTubeチャンネルや楽曲名など、分かるところからで大丈夫です。お手元の情報を見たうえで、足りない資料と次に調べることを洗い出します。',
  },
  {
    question: 'JASRACやNexToneとの契約があっても相談できますか？',
    answer:
      'はい。今の登録・契約の状況と楽曲の使い方を伺い、追加で調べるべき点を洗い出します。申請や手続きが別に必要な場合は、その分を別途お見積りします。',
  },
  {
    question: 'YouTube以外の利用や、他社BGMも対象ですか？',
    answer:
      'ご相談いただけます。権利関係・契約内容・使う場所を伺ったうえで、お手伝いできる範囲と、ほかに調べる必要がある点をお伝えします。',
  },
  {
    question: '法的判断や権利侵害がないことまで保証できますか？',
    answer:
      'いいえ。Regaloが行うのは、権利情報・契約・運用資料の整理と、チェック手順づくりまでです。個別の案件について法的な判断はせず、権利侵害がないことの保証もしていません。法的な判断が必要なときは、弁護士などの専門家に聞くべきことをまとめます。',
  },
] as const;

const BusinessFAQ: React.FC = () => {
  return (
    <section id="faq" className="bg-paper-alt py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading size="sub"
          eyebrow="FAQ"
          title="発注前のご質問"
          lead="費用、必要な資料、BGMの権利について、お問い合わせの前によく聞かれることをまとめました。"
        />

        <div className="max-w-4xl space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group overflow-hidden rounded-lg border border-slate-200 bg-paper-card open:border-brand-primary-200"
            >
              <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold leading-6 text-slate-900 marker:content-none md:px-6">
                <span>{faq.question}</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all group-open:rotate-180 group-open:bg-brand-primary-50 group-open:text-brand-primary-700">
                  <ChevronDown className="h-4 w-4" />
                </span>
              </summary>
              <div className="border-t border-slate-100 px-5 py-5 text-sm leading-7 text-slate-600 md:px-6">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>

      </div>
    </section>
  );
};

export default BusinessFAQ;
