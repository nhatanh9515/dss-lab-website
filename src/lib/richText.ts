/**
 * Kiểm tra một field richText (Lexical) có rỗng không.
 * Payload luôn lưu sẵn khung root/paragraph nên field "trống" vẫn là object
 * — không thể chỉ kiểm tra null. Ở đây coi là rỗng khi không có node nào
 * chứa chữ thật sự.
 */
export const isRichTextEmpty = (data: unknown): boolean => {
  if (!data || typeof data !== 'object') return true

  const hasText = (node: unknown): boolean => {
    if (!node || typeof node !== 'object') return false
    const n = node as { text?: unknown; type?: unknown; children?: unknown }
    if (typeof n.text === 'string' && n.text.trim() !== '') return true
    // Node không phải text (ảnh, upload, hr...) vẫn tính là có nội dung.
    if (n.type === 'upload' || n.type === 'horizontalrule') return true
    if (Array.isArray(n.children)) return n.children.some(hasText)
    return false
  }

  const root = (data as { root?: unknown }).root
  return !hasText(root)
}
