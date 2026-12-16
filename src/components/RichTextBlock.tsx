import { RichText } from '@payloadcms/richtext-lexical/react'

type LexicalData = React.ComponentProps<typeof RichText>['data']

/** Kiểu chữ chung cho nội dung rich text (mô tả, công dụng, HDSD...). */
export const richTextClass =
  'prose-sm text-sm leading-relaxed text-ink-soft [&_a]:text-brand-blue [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-heading [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-heading [&_h3]:text-ink [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:mb-3'

/**
 * Render nội dung rich text (Lexical) từ Payload thành HTML.
 * Cô lập việc ép kiểu ở một chỗ vì type generated lỏng hơn type của RichText.
 */
export function RichTextBlock({
  data,
  className,
}: {
  data?: unknown
  className?: string
}) {
  if (!data || typeof data !== 'object') return null
  return (
    <RichText
      data={data as LexicalData}
      className={className}
      disableIndent
      disableTextAlign
    />
  )
}
