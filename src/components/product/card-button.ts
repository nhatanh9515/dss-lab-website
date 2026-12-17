/**
 * Kích thước chung cho 2 nút trên thẻ SP ("Chi tiết" + CTA) để 2 nút luôn bằng nhau.
 * Màn hẹp (<375px) chữ nhỏ hơn chút để "Liên hệ mua" không tràn khỏi nút.
 * Để file riêng (không 'use client') vì cả server component ProductCard lẫn client ProductCta cùng dùng.
 */
export const CARD_BTN_SIZE =
  'px-0.5 py-2 text-[10.5px] leading-none tracking-normal min-[375px]:text-[11px] md:text-[12px] md:tracking-[.3px]'
