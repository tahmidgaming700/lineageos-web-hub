/**
 * Turns release-note Markdown (as written on GitHub) into readable plain text for a short
 * preview: headings, emphasis, code fences, images and link syntax are removed, and link text is
 * kept ("[ci-20230830](https://…)" becomes "ci-20230830"). Output is plain text, never HTML.
 */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, '\n')
    .replace(/```[^\n]*\n?/g, '') // code fence markers (the code itself is kept)
    .replace(/<!--[\s\S]*?-->/g, '') // HTML comments
    .replace(/<\/?[a-z][^>]*>/gi, '') // inline HTML tags
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images -> alt text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> link text
    .replace(/^\s{0,3}#{1,6}\s+/gm, '') // headings
    .replace(/^\s{0,3}>\s?/gm, '') // block quotes
    .replace(/^\s*[-*+]\s+/gm, '• ') // bullets
    .replace(/^\s*([-*_])(\s*\1){2,}\s*$/gm, '') // horizontal rules
    .replace(/(\*\*|__)(.+?)\1/g, '$2') // bold
    .replace(/(^|[^\w*])[*_]([^*_\n]+)[*_](?=[^\w*]|$)/g, '$1$2') // italics
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
