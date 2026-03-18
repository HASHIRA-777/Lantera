export interface ParsedItem {
  name: string
  qty: number
}

export function parseMessage(message: string): ParsedItem[] {

  const lines = message.split("\n")

  const items: ParsedItem[] = []

  for (const line of lines) {

    const trimmed = line.trim()

    if (!trimmed) continue

    const parts = trimmed.split(" ")

    const qty = Number(parts.pop())

    const name = parts.join(" ")

    if (!name || isNaN(qty)) continue

    items.push({
      name,
      qty
    })

  }

  return items
}