export const RAMPS: Record<string, string> = {
  classic: ' .:-=+*#%@',
  long: ' .\'`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  reference: ' .:+xo%#&WM@',
  blocks: ' ░▒▓█',
  custom: '',
}

export const rampIndex = (b: number, n: number) => {
  const i = Math.round(b * (n - 1))
  return i < 0 ? 0 : i >= n ? n - 1 : i
}
