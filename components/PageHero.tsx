import React from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { photoAt, type SitePhoto } from '../site.photos';

type PageHeroProps = {
  // 英字の小見出し（真鍮色・字間を広げて表示）
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  // 指定すると写真の上に紺を重ねる。なければ紺一色の帯
  photo?: SitePhoto;
  back?: { to: string; label: string };
  children?: React.ReactNode;
};

// 下層ページ共通の見出しの帯。トップの写真＋紺のグラデーションと同じ作りにそろえる
const PageHero: React.FC<PageHeroProps> = ({ eyebrow, title, lead, photo, back, children }) => (
  <header className="relative isolate overflow-hidden bg-brand-night text-white">
    {photo ? (
      <>
        <img
          src={photoAt(photo, 1600)}
          srcSet={`${photoAt(photo, 800)} 800w, ${photoAt(photo, 1600)} 1600w, ${photoAt(photo, 2400)} 2400w`}
          sizes="100vw"
          alt={photo.alt}
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-night via-brand-night/85 to-brand-night/45" />
      </>
    ) : null}
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-28 sm:px-6 md:pb-20 md:pt-36 lg:px-8">
      {back ? (
        <Link to={back.to} className="mb-8 inline-flex items-center gap-2 text-sm text-white/75 transition-colors hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          {back.label}
        </Link>
      ) : null}
      <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
        <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
        {eyebrow}
      </p>
      <h1 className="mt-5 text-[2.1rem] font-bold leading-[1.25] tracking-[0.02em] md:text-5xl">{title}</h1>
      {lead ? <p className="mt-6 max-w-3xl text-base leading-8 text-white/80">{lead}</p> : null}
      {children}
    </div>
  </header>
);

export default PageHero;
