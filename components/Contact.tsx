import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Check,
  Clock3,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Paperclip,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { ContactFormState, SectionId } from '../types';
import { siteConfig } from '../site.config';
import { trackEvent } from '../utils/analytics';

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  type: '',
  message: '',
};

// 事業ごとに1つずつ。受付Worker（contact-worker）は語句でGoogleフォームの種別へ振り分けるため、
// 「権利」の選択肢には YouTube・BGM の語を入れない
const INQUIRY_TYPE_OPTIONS = [
  '音楽出版・BGM制作について',
  '楽曲の権利情報・利用条件の確認について',
  'YouTube・SNS運用について',
  '制作進行・業務自動化について',
  'その他・まだ決まっていない',
] as const;

const INQUIRY_TYPE_PRESETS: Record<string, (typeof INQUIRY_TYPE_OPTIONS)[number]> = {
  'music-rights-review': '楽曲の権利情報・利用条件の確認について',
};

const CONTACT_HOURS = '電話受付 9:00-20:00（フォームは24時間受付）';
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const AUTORESPONSE_MESSAGE =
  'お問い合わせありがとうございます。内容を確認のうえ、原則1営業日以内にご連絡いたします。';
const GENERIC_SUBMIT_ERROR =
  'このフォームからは送信できませんでした。入力した内容は消えていません。下のボタンから、メールかGoogleフォームでお送りください。';
const DEFAULT_CONTACT_ENDPOINT = 'https://contact-api.regalocom.net';
const CONFIGURED_CONTACT_ENDPOINT = (
  import.meta.env.VITE_CONTACT_ENDPOINT || DEFAULT_CONTACT_ENDPOINT
).trim();
const CONTACT_HEALTH_TIMEOUT_MS = 4500;

const CONTACT_PROMISES = ['原則1営業日以内に返信', '初回相談無料', 'フォームは24時間受付'] as const;
const COMMON_ISSUES = [
  '何を頼めばいいか、まだ決まっていない',
  'SNS運用と権利情報のチェックを、別々の人が担当している',
  '制作進行や情報共有が、特定の担当者頼みになっている',
] as const;

type ContactFieldErrorKey = 'name' | 'email' | 'type' | 'message' | 'consent' | 'attachments';
type ContactFieldErrors = Partial<Record<ContactFieldErrorKey, string>>;
type ContactEndpointState = 'checking' | 'available' | 'unavailable';

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const Contact: React.FC = () => {
  const location = useLocation();
  const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [contactEndpointState, setContactEndpointState] = useState<ContactEndpointState>(
    CONFIGURED_CONTACT_ENDPOINT ? 'checking' : 'unavailable'
  );
  const [supportsAttachments, setSupportsAttachments] = useState(false);
  const hasTrackedSubmitSuccess = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const typeInputRef = useRef<HTMLSelectElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const consentInputRef = useRef<HTMLInputElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const successBannerRef = useRef<HTMLDivElement>(null);

  const companyPhoneDisplay =
    (siteConfig.companyProfile.phone || '').trim() || '現在準備中（メールでお問い合わせください）';
  const companyPhoneHref = companyPhoneDisplay.replace(/[^\d+]/g, '');

  const attachmentSummary = useMemo(() => {
    if (attachments.length === 0) return 'なし';
    return attachments.map((file) => `${file.name} (${formatBytes(file.size)})`).join(', ');
  }, [attachments]);

  const totalAttachmentBytes = useMemo(
    () => attachments.reduce((sum, file) => sum + file.size, 0),
    [attachments]
  );

  const isSubmitted = useMemo(() => {
    const byQuery = new URLSearchParams(location.search).get('submitted') === '1';
    return hasSubmitted || byQuery;
  }, [hasSubmitted, location.search]);

  useEffect(() => {
    const presetKey = new URLSearchParams(location.search).get('type');
    if (!presetKey) return;
    const preset = INQUIRY_TYPE_PRESETS[presetKey];
    if (!preset) return;
    setForm((previous) => ({ ...previous, type: preset }));
  }, [location.search]);

  const contactEndpoint = CONFIGURED_CONTACT_ENDPOINT;

  useEffect(() => {
    if (!contactEndpoint) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), CONTACT_HEALTH_TIMEOUT_MS);
    let isCurrent = true;

    const verifyContactEndpoint = async () => {
      try {
        const response = await fetch(contactEndpoint, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal,
        });
        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        const payload = contentType.includes('application/json')
          ? await response.json().catch(() => null)
          : null;

        if (isCurrent) {
          const isAvailable = response.ok && payload?.ok === true && payload?.accepting === true;
          setContactEndpointState(isAvailable ? 'available' : 'unavailable');
          setSupportsAttachments(isAvailable && payload?.supportsAttachments === true);
        }
      } catch (_error) {
        if (isCurrent) {
          setContactEndpointState('unavailable');
          setSupportsAttachments(false);
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    void verifyContactEndpoint();
    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [contactEndpoint]);

  const nextUrl = useMemo(() => {
    const configuredSiteUrl = (import.meta.env.VITE_SITE_URL || '').trim();
    const origin =
      configuredSiteUrl ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://www.regalocom.net');
    const baseOrigin = origin.replace(/\/$/, '');
    const baseUrl = import.meta.env.BASE_URL || '/';
    return new URL(`${baseUrl}contact?submitted=1`, `${baseOrigin}/`).toString();
  }, []);

  const mailSubject = useMemo(
    () => `[お問い合わせ] ${form.type} / ${form.name || 'お名前未入力'}`,
    [form.name, form.type]
  );

  const fallbackMailHref = useMemo(() => {
    const body = [
      `お名前: ${form.name || '-'}`,
      `会社名: ${company || '-'}`,
      `メールアドレス: ${form.email || '-'}`,
      `電話番号: ${phone || '-'}`,
      `お問い合わせ種別: ${form.type}`,
      '',
      'お問い合わせ内容:',
      form.message || '-',
    ].join('\n');
    return `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
  }, [company, form.email, form.message, form.name, form.type, mailSubject, phone]);

  const clearFieldError = (key: ContactFieldErrorKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const focusFirstInvalidField = (errors: ContactFieldErrors) => {
    if (errors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (errors.email) {
      emailInputRef.current?.focus();
      return;
    }
    if (errors.type) {
      typeInputRef.current?.focus();
      return;
    }
    if (errors.message) {
      messageInputRef.current?.focus();
      return;
    }
    if (errors.attachments) {
      attachmentInputRef.current?.focus();
      return;
    }
    if (errors.consent) {
      consentInputRef.current?.focus();
      return;
    }
    errorSummaryRef.current?.focus();
  };

  const updateField = (key: keyof ContactFormState, value: string) => {
    if (key === 'name' || key === 'email' || key === 'type' || key === 'message') {
      clearFieldError(key);
    }
    setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    clearFieldError('attachments');
    setError('');
    setAttachments(Array.from(event.target.files || []));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    trackEvent('contact_submit_attempt', {
      inquiry_type: form.type,
      has_attachment: attachments.length > 0,
    });

    const nextFieldErrors: ContactFieldErrors = {};
    if (!form.name.trim()) nextFieldErrors.name = 'お名前を入力してください。';
    if (!form.email.trim()) {
      nextFieldErrors.email = 'メールアドレスを入力してください。';
    } else if (emailInputRef.current && !emailInputRef.current.checkValidity()) {
      nextFieldErrors.email = 'メールアドレスの形式を確認してください。';
    }
    if (!form.type) nextFieldErrors.type = 'お問い合わせ種別を選択してください。';
    if (!form.message.trim()) nextFieldErrors.message = 'お問い合わせ内容を入力してください。';
    if (!consent) nextFieldErrors.consent = 'プライバシーポリシーと利用規約への同意が必要です。';
    if (supportsAttachments && totalAttachmentBytes > MAX_ATTACHMENT_BYTES) {
      nextFieldErrors.attachments = '添付ファイルの合計サイズは10 MB以内にしてください。';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('入力内容を確認してください。');
      trackEvent('contact_submit_blocked', {
        reason: 'validation_error',
        fields: Object.keys(nextFieldErrors).join(','),
      });
      window.requestAnimationFrame(() => focusFirstInvalidField(nextFieldErrors));
      return;
    }

    if (!contactEndpoint || contactEndpointState !== 'available') {
      setError(GENERIC_SUBMIT_ERROR);
      trackEvent('contact_submit_blocked', {
        reason: 'contact_api_unavailable',
      });
      return;
    }

    setIsSubmitting(true);
    const formElement = event.currentTarget;

    try {
      const payload = new FormData(formElement);
      let isSuccess = false;
      let failureReason = 'unknown';
      let failureStatus: number | undefined;

      const primaryResponse = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: payload,
      });
      const primaryContentType = (primaryResponse.headers.get('content-type') || '').toLowerCase();

      if (primaryContentType.includes('application/json')) {
        const primaryJson = await primaryResponse.json().catch(() => null);
        if (primaryResponse.ok && (primaryJson?.ok ?? true)) {
          isSuccess = true;
        } else {
          failureReason = primaryJson?.error || 'api_error';
          failureStatus = primaryResponse.status;
        }
      } else {
        failureReason = 'invalid_api_response';
        failureStatus = primaryResponse.status;
      }

      if (!isSuccess) {
        setError(GENERIC_SUBMIT_ERROR);
        trackEvent('contact_submit_failed', {
          reason: failureReason,
          status: failureStatus,
          endpoint: contactEndpoint,
        });
        return;
      }

      setHasSubmitted(true);
      hasTrackedSubmitSuccess.current = false;
      trackEvent('contact_submit_success', {
        inquiry_type: form.type,
        has_attachment: attachments.length > 0,
      });
      setError('');
      setFieldErrors({});
      setForm(INITIAL_FORM);
      setCompany('');
      setPhone('');
      setAttachments([]);
      setConsent(false);
      formElement.reset();
    } catch (_error) {
      setError(GENERIC_SUBMIT_ERROR);
      trackEvent('contact_submit_failed', {
        reason: 'network_error',
        endpoint: contactEndpoint,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isSubmitted && !hasTrackedSubmitSuccess.current) {
      trackEvent('contact_submit_success_view');
      hasTrackedSubmitSuccess.current = true;
    }
  }, [isSubmitted]);

  useEffect(() => {
    if (error) {
      errorSummaryRef.current?.focus();
    }
  }, [error]);

  useEffect(() => {
    if (isSubmitted) {
      successBannerRef.current?.focus();
    }
  }, [isSubmitted]);

  return (
    <section
      id={SectionId.CONTACT}
      className="bg-paper pt-28 pb-20 md:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-300 pb-8">
          <p className="text-xs font-semibold tracking-[0.12em] text-brand-primary-700">CONTACT</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-brand-ink md:text-5xl">お問い合わせ</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
            音楽、YouTube、制作進行についてのご相談を受け付けています。頼みたいことがまだ固まっていなくても、分かる範囲でお送りください。
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
            {CONTACT_PROMISES.map((item) => <span key={item} className="border-l-2 border-brand-primary-700 pl-3">{item}</span>)}
          </div>
        </div>

        {isSubmitted && (
          <div
            ref={successBannerRef}
            role="status"
            aria-live="polite"
            tabIndex={-1}
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4"
          >
            <p className="text-sm font-semibold text-emerald-800">お問い合わせを受け付けました。</p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-900/90">
              原則1営業日以内にご連絡します。お急ぎの場合はお電話でも受け付けています。
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {companyPhoneHref && (
                <a
                  href={`tel:${companyPhoneHref}`}
                  onClick={() => trackEvent('phone_click', { placement: 'contact_success_banner' })}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
                >
                  <Phone className="h-4 w-4" />
                  電話する（{companyPhoneDisplay}）
                </a>
              )}
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                トップへ戻る
              </Link>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_300px]">
          <div className="border-t-2 border-brand-ink bg-paper-card p-5 md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-brand-ink">
                {contactEndpointState === 'available' ? 'お問い合わせフォーム' : 'お問い合わせはこちら'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {contactEndpointState === 'available'
                  ? supportsAttachments
                    ? '送信いただいた内容を読んだうえで、担当からご連絡します。添付ファイルも一緒に送れます。'
                    : '送信いただいた内容を読んだうえで、担当からご連絡します。契約書や管理台帳などの資料は、最初の返信のあとで共有方法をお伝えします。'
                  : 'Googleフォーム、メール、電話で受け付けています。ご都合のよい方法をお選びください。'}
              </p>
            </div>

            {contactEndpointState !== 'available' ? (
              <div
                data-contact-fallback="active"
                role="status"
                className="border-t border-slate-300 pt-5"
              >
                <p className="text-xs font-semibold tracking-widest text-brand-primary-700">
                  {contactEndpointState === 'checking' ? 'フォームを準備中' : '受付中の連絡方法'}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-brand-ink">
                  Googleフォームから送信できます
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  別のタブでRegaloの問い合わせフォームが開きます。原則1営業日以内にお返事します。
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={siteConfig.contactFormUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() =>
                      trackEvent('external_link_click', {
                        platform: 'google_form',
                        placement: 'contact_primary_fallback',
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 bg-brand-primary-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-800"
                  >
                    <FileText className="h-4 w-4" />
                    Googleフォームで問い合わせる
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a
                    href={fallbackMailHref}
                    className="inline-flex items-center justify-center gap-2 border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-slate-50"
                  >
                    <Mail className="h-4 w-4" />
                    メールで問い合わせる
                  </a>
                </div>
                <p className="mt-4 text-xs leading-6 text-slate-600">
                  契約書や管理台帳などの資料は、最初の返信のあとで共有方法をお伝えします。
                </p>
              </div>
            ) : (
            <form
              data-contact-form="primary"
              action={contactEndpoint}
              method="POST"
              encType="multipart/form-data"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <input type="hidden" name="_subject" value={mailSubject} />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_next" value={nextUrl} />
              <input type="hidden" name="_autoresponse" value={AUTORESPONSE_MESSAGE} />
              <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

              <div className="border-t border-slate-300 py-5">
                <p className="text-sm font-semibold text-slate-600">基本情報</p>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">お名前 *</span>
                    <input
                      ref={nameInputRef}
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      autoComplete="name"
                      aria-invalid={fieldErrors.name ? 'true' : 'false'}
                      aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                      required
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-error" className="mt-2 text-xs font-medium text-red-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </label>

                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">会社名</span>
                    <input
                      type="text"
                      name="company"
                      value={company}
                      onChange={(event) => setCompany(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      autoComplete="organization"
                    />
                  </label>

                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">メールアドレス *</span>
                    <input
                      ref={emailInputRef}
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      autoComplete="email"
                      inputMode="email"
                      spellCheck={false}
                      aria-invalid={fieldErrors.email ? 'true' : 'false'}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      required
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" className="mt-2 text-xs font-medium text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </label>

                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">電話番号</span>
                    <input
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      autoComplete="tel"
                      inputMode="tel"
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-300 py-5">
                <p className="text-sm font-semibold text-slate-600">相談内容</p>
                <div className="mt-4 space-y-4">
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">お問い合わせ種別 *</span>
                    <select
                      ref={typeInputRef}
                      name="inquiry_type"
                      value={form.type}
                      onChange={(event) => updateField('type', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      aria-invalid={fieldErrors.type ? 'true' : 'false'}
                      aria-describedby={fieldErrors.type ? 'contact-type-error' : undefined}
                      required
                    >
                      <option value="" disabled>
                        選択してください
                      </option>
                      {INQUIRY_TYPE_OPTIONS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                    {fieldErrors.type && (
                      <p id="contact-type-error" className="mt-2 text-xs font-medium text-red-600">
                        {fieldErrors.type}
                      </p>
                    )}
                  </label>

                  <label className="block text-sm">
                    <span className="font-medium text-slate-700">お問い合わせ内容 *</span>
                    <textarea
                      ref={messageInputRef}
                      name="message"
                      value={form.message}
                      onChange={(event) => updateField('message', event.target.value)}
                      rows={7}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                      aria-invalid={fieldErrors.message ? 'true' : 'false'}
                      aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                      required
                    />
                    {fieldErrors.message && (
                      <p id="contact-message-error" className="mt-2 text-xs font-medium text-red-600">
                        {fieldErrors.message}
                      </p>
                    )}
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-300 py-5">
                <p className="text-sm font-semibold text-slate-600">
                  {supportsAttachments ? '添付と同意' : '確認と同意'}
                </p>
                <div className="mt-4 space-y-4">
                  {supportsAttachments && (
                    <label className="block text-sm">
                    <span className="font-medium text-slate-700">添付ファイル（任意）</span>
                    <input
                      ref={attachmentInputRef}
                      type="file"
                      name="attachment"
                      multiple
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.png,.jpg,.jpeg,.webp,.mp4,.mov"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-slate-700"
                      aria-invalid={fieldErrors.attachments ? 'true' : 'false'}
                      aria-describedby={fieldErrors.attachments ? 'contact-attachments-error' : undefined}
                    />
                    <div className="mt-2 flex items-start gap-2 text-xs text-slate-600">
                      <Paperclip className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>添付ファイルの合計は10MB以内で送信してください。</span>
                    </div>
                    {fieldErrors.attachments && (
                      <p id="contact-attachments-error" className="mt-2 text-xs font-medium text-red-600">
                        {fieldErrors.attachments}
                      </p>
                    )}
                    {attachments.length > 0 && (
                      <p className="mt-2 text-xs text-slate-600">選択中: {attachmentSummary}</p>
                    )}
                    </label>
                  )}

                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-4">
                    <input
                      ref={consentInputRef}
                      type="checkbox"
                      name="consent"
                      checked={consent}
                      onChange={(event) => {
                        clearFieldError('consent');
                        setError('');
                        setConsent(event.target.checked);
                      }}
                      className="peer sr-only"
                      aria-invalid={fieldErrors.consent ? 'true' : 'false'}
                      aria-describedby={fieldErrors.consent ? 'contact-consent-error' : undefined}
                    />
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-brand-primary-700 transition-colors peer-checked:border-brand-primary-600 peer-checked:bg-brand-primary-50">
                      {consent && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-sm leading-relaxed text-slate-700">
                      <Link
                        to="/privacy"
                        className="text-brand-primary-700 underline underline-offset-2 transition-colors hover:text-brand-primary-800"
                      >
                        プライバシーポリシー
                      </Link>
                      と{' '}
                      <Link
                        to="/terms"
                        className="text-brand-primary-700 underline underline-offset-2 transition-colors hover:text-brand-primary-800"
                      >
                        利用規約
                      </Link>
                      に同意します。
                    </span>
                  </label>
                  {fieldErrors.consent && (
                    <p id="contact-consent-error" className="text-xs font-medium text-red-600">
                      {fieldErrors.consent}
                    </p>
                  )}
                  <p className="text-xs leading-6 text-slate-600">
                    入力した内容は、当社の受付システムを通じてGoogleフォームに送られ、株式会社Regaloが読みます。
                  </p>
                </div>
              </div>

              {error && (
                <div
                  ref={errorSummaryRef}
                  role="alert"
                  aria-live="assertive"
                  tabIndex={-1}
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  <p>{error}</p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <a
                      href={fallbackMailHref}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
                    >
                      <Mail className="h-4 w-4" />
                      入力内容をメールで送る
                    </a>
                    <a
                      href={siteConfig.contactFormUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
                    >
                      <FileText className="h-4 w-4" />
                      Googleフォームを開く
                    </a>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary-700 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-primary-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {isSubmitting ? '送信中…' : 'お問い合わせを送信'}
              </button>
            </form>
            )}
          </div>

          <aside className="space-y-4">
            <div className="border-t border-slate-300 pt-5 text-brand-ink">
              <p className="text-xs font-semibold tracking-widest text-slate-600">電話窓口</p>
              <h2 className="mt-3 text-xl font-semibold text-brand-ink">お電話でのお問い合わせ</h2>
              {companyPhoneHref ? (
                <a
                  href={`tel:${companyPhoneHref}`}
                  onClick={() => trackEvent('phone_click', { placement: 'contact_sidebar' })}
                  className="mt-4 block text-2xl font-semibold tracking-wide text-brand-ink hover:text-brand-primary-700"
                >
                  {companyPhoneDisplay}
                </a>
              ) : (
                <p className="mt-4 text-lg font-semibold text-brand-ink">{companyPhoneDisplay}</p>
              )}
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <Clock3 className="h-4 w-4 text-brand-primary-700" />
                <span>{CONTACT_HOURS}</span>
              </div>
            </div>

            <div className="border-t border-slate-300 pt-5">
              <h3 className="text-base font-semibold text-brand-ink">ご相談内容の例</h3>
              <ul className="mt-4 space-y-3">
                {COMMON_ISSUES.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                    <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-alt text-brand-ink">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {contactEndpointState === 'available' && (
              <div className="border-t border-slate-300 pt-5">
              <h3 className="text-base font-semibold text-brand-ink">フォームが使えない場合</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                通常はこのページのフォームをご利用ください。送信できない場合は、以下の連絡方法をご利用ください。
              </p>
              <div className="mt-4 space-y-3">
                <a
                  href={siteConfig.contactFormUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackEvent('external_link_click', {
                      platform: 'google_form',
                      placement: 'contact_sidebar',
                    })
                  }
                  className="flex items-start gap-3 rounded-lg border border-brand-primary-100 bg-brand-primary-50/70 p-4 transition-colors hover:bg-brand-primary-50"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-brand-primary-700">
                    <FileText className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-ink">予備のGoogleフォーム</span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                      サイト内フォームを利用できない場合の予備窓口です。
                    </span>
                    <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary-700">
                      Googleフォームを開く
                      <ExternalLink className="h-4 w-4" />
                    </span>
                  </span>
                </a>

                <a
                  href={fallbackMailHref}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-4 transition-colors hover:bg-slate-50"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-brand-primary-700">
                    <Mail className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-ink">メール</span>
                    <span className="mt-1 block break-all text-sm leading-relaxed text-slate-600">
                      {siteConfig.contactEmail}
                    </span>
                  </span>
                </a>
              </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
};

export default Contact;
