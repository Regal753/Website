"""SNSや検索で共有されたときの画像（1200x630）を、サイトの写真から書き出す。

使い方（リポジトリ直下で）:
    python -X utf8 scripts/render-social-images.py

必要なもの: Pillow。ビルド時には実行せず、写真や文言を変えたときだけ手で実行する。
文字は Noto Sans JP（Windows標準の NotoSansJP-VF.ttf）を使う。
写真の上に紺のグラデーションを重ね、真鍮色の英字の小見出しとページ名を置く（トップのヒーローと同じ作り）。
"""

from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "public" / "images" / "photos"
OUT = ROOT / "public" / "images" / "og"
FONT = pathlib.Path(r"C:\Windows\Fonts\NotoSansJP-VF.ttf")

W, H = 1200, 630
NIGHT = (15, 36, 64)
BRASS = (217, 187, 108)  # accent-300
WHITE = (255, 255, 255)
SOFT = (214, 222, 232)
LEFT = 72

# name: (写真, 英字の小見出し, ページ名, 補足の1行)
PAGES: dict[str, tuple[str, str, str, str]] = {
    "home": (
        "meeting-room",
        "REGALO INC. — KYOTO, JAPAN",
        "株式会社Regalo",
        "音楽出版・BGM制作／YouTube・SNS運用／制作進行・業務自動化",
    ),
    "company": ("meeting-room", "COMPANY", "会社情報", "株式会社Regalo（京都府長岡京市）"),
    "contact": ("meeting-room", "CONTACT", "お問い合わせ", "フォームは24時間受付・原則1営業日以内に返信"),
    "articles": ("meeting-room", "ARTICLES", "記事", "BGMの権利とYouTube運用で確かめていること"),
    "music-publishing": (
        "music-publishing",
        "SERVICE 01 — MUSIC PUBLISHING",
        "音楽出版・BGM制作",
        "BGMの制作と、楽曲の権利者・契約内容の整理",
    ),
    "sns-management": (
        "sns-management",
        "SERVICE 02 — YOUTUBE & SNS",
        "YouTube・SNS運用",
        "動画の企画から投稿、公開後の振り返りまで",
    ),
    "workflow-automation": (
        "workflow-automation",
        "SERVICE 03 — WORKFLOW AUTOMATION",
        "制作進行・業務自動化",
        "レポート作成や進捗の連絡など、くり返しの作業を自動化",
    ),
}


def font(size: int, weight: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight])
    return f


def background(photo: str) -> Image.Image:
    img = Image.open(PHOTOS / f"{photo}-1600.jpg").convert("RGB")
    img = ImageOps.fit(img, (W, H), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    # 左ほど濃い紺（ヒーローの linear-gradient と同じ考え方）
    overlay = Image.new("RGBA", (W, H))
    draw = ImageDraw.Draw(overlay)
    for x in range(W):
        t = x / (W - 1)
        alpha = 0.92 - 0.42 * max(0.0, (t - 0.35) / 0.65)
        draw.line([(x, 0), (x, H)], fill=(*NIGHT, round(alpha * 255)))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def white_logo(size: int) -> Image.Image:
    # 黒いロゴの形（透過）を白で塗る
    logo = Image.open(ROOT / "public" / "images" / "logo.webp").convert("RGBA")
    logo = logo.resize((size, size), Image.Resampling.LANCZOS)
    white = Image.new("RGBA", logo.size, (*WHITE, 255))
    white.putalpha(logo.getchannel("A"))
    return white


def fit_font(text: str, max_width: int, size: int, weight: int) -> ImageFont.FreeTypeFont:
    while size > 28:
        f = font(size, weight)
        if f.getlength(text) <= max_width:
            return f
        size -= 2
    return font(size, weight)


def render(name: str, photo: str, label: str, title: str, sub: str) -> None:
    img = background(photo)
    d = ImageDraw.Draw(img)

    logo = white_logo(52)
    img.alpha_composite(logo, (LEFT, 64))
    if title != "株式会社Regalo":  # トップは大見出しが社名なので、ロゴの横には出さない
        d.text((LEFT + 66, 73), "株式会社Regalo", font=font(28, 600), fill=WHITE)

    d.text((LEFT, 228), label, font=font(22, 600), fill=BRASS)
    title_font = fit_font(title, W - LEFT * 2, 76, 700)
    d.text((LEFT, 266), title, font=title_font, fill=WHITE)
    d.text((LEFT, 384), sub, font=fit_font(sub, W - LEFT * 2, 28, 500), fill=SOFT)

    d.rectangle((LEFT, 506, LEFT + 64, 509), fill=BRASS)
    d.text((LEFT, 526), "www.regalocom.net", font=font(22, 500), fill=SOFT)

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{name}.jpg"
    img.convert("RGB").save(path, "JPEG", quality=85, optimize=True, progressive=True)
    print(f"{path.relative_to(ROOT)}  {W}x{H}  {path.stat().st_size // 1024}KB")


if __name__ == "__main__":
    for key, (photo, label, title, sub) in PAGES.items():
        render(key, photo, label, title, sub)
