import { PDFParse } from 'pdf-parse'

export async function parsePDF(buffer: Buffer): Promise<string> {
  // PDFParse types mark load() as private, but it's needed for initialization
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parser: any = new PDFParse({ data: buffer })
  await parser.load()
  const text: string = await parser.getText()
  parser.destroy()
  return text.trim()
}
