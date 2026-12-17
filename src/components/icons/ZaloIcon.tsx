/**
 * Biểu tượng Zalo (bong bóng chat xanh Zalo + chữ "Zalo" trắng).
 * lucide-react không có icon Zalo nên vẽ SVG riêng; màu lấy từ token --zalo / --bg.
 */
export function ZaloIcon({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden
      focusable="false"
      className={className}
    >
      <path
        className="fill-channel-zalo"
        d="M14 6h20a10 10 0 0 1 10 10v11a10 10 0 0 1-10 10H19l-9.5 5.5 2.2-6.4A10 10 0 0 1 4 27V16A10 10 0 0 1 14 6Z"
      />
      <text
        x="24"
        y="25.6"
        textAnchor="middle"
        className="fill-bg"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="12.5"
        fontWeight="700"
      >
        Zalo
      </text>
    </svg>
  )
}
