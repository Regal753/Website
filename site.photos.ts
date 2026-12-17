// サイトで使う写真。Unsplash（Unsplashライセンス：商用利用可・クレジット不要）から選び、
// 2026-12-17に本人の了承を得て public/images/photos/ に保存した（幅800px・1600pxの2種類）。
// AI生成の画像は使わない（2016〜2021年に投稿された写真から選んだ）。
// 出どころ：https://images.unsplash.com/<下のid>

export type SitePhoto = { name: string; alt: string };

const photo = (name: string, alt: string): SitePhoto => ({ name, alt });

export const sitePhotos = {
  // photo-1462826303086-329426d1aef5（窓際の会議室。撮影地の記載なし、2016年公開）
  // 以前の路地の写真は東京で撮られたもので、看板も写り込んでいたため差し替えた
  hero: photo('meeting-room', ''),
  services: {
    // photo-1634041695335-ee19a4155abd
    'music-publishing': photo('music-publishing', 'ヘッドホンと鍵盤が並ぶ作曲用の机'),
    // photo-1497015289639-54688650d173
    'sns-management': photo('sns-management', 'カメラで室内の撮影をしている様子'),
    // photo-1460925895917-afdab827c52f
    'workflow-automation': photo('workflow-automation', '集計画面を表示したノートパソコン'),
  } as Record<string, SitePhoto>,
};

export const PHOTO_WIDTHS = [800, 1600] as const;

// 幅を指定した画像のパス。保存してあるのは800pxと1600pxだけなので、それより大きい指定は1600pxを返す
export const photoAt = (item: SitePhoto, width: number) => {
  const size = width <= 800 ? 800 : 1600;
  return `${import.meta.env.BASE_URL}images/photos/${item.name}-${size}.jpg`;
};

// srcSet 用（800w・1600w）
export const photoSrcSet = (item: SitePhoto) =>
  PHOTO_WIDTHS.map((width) => `${photoAt(item, width)} ${width}w`).join(', ');
