/** 엑셀에서 수식으로 실행되지 않게 막고, 한글이 깨지지 않게 BOM 을 붙인다. */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const raw = String(value);
    const guarded =
      typeof value === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${guarded.replace(/"/g, '""')}"`;
  };
  return `\uFEFF${[header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}`;
}
