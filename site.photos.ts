// サイトで使う写真。いまは試作のため、Unsplash（Unsplashライセンス：商用利用可・クレジット不要）の画像を
// 外部から直接読み込んでいる。本番に出す前に、本人の確認を取ってから public/images/photos/ に保存して差し替える。
// AI生成の画像は使わない（2016〜2021年に投稿された写真から選んだ）。

export type SitePhoto = { src: string; alt: string };
type Photo = SitePhoto;

const unsplash = (id: string, alt: string): Photo => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&q=75`,
  alt,
});

export const sitePhotos = {
  hero: unsplash('photo-1561503972-839d0c56de17', ''),
  services: {
    'music-publishing': unsplash('photo-1634041695335-ee19a4155abd', 'ヘッドホンと鍵盤が並ぶ作曲用の机'),
    'sns-management': unsplash('photo-1497015289639-54688650d173', 'カメラで室内の撮影をしている様子'),
    'workflow-automation': unsplash('photo-1460925895917-afdab827c52f', '集計画面を表示したノートパソコン'),
  } as Record<string, Photo>,
};

// 幅を指定した画像URL（srcSet 用）
export const photoAt = (photo: Photo, width: number) => `${photo.src}&w=${width}`;
