// BEAC fixed parity. Base prices and booking credits are always whole XAF.
// Calculate in integer thousandths to avoid binary floating point rounding at .005.
export function cardPrice(xaf) {
  if (!Number.isSafeInteger(xaf) || xaf <= 0) return null
  const cents = (BigInt(xaf) * 100000n + 327978n) / 655957n
  if (cents === 0n) return null
  return String(cents / 100n) + '.' + String(cents % 100n).padStart(2, '0')
}

export function validDeposit(value, total) {
  return Number.isSafeInteger(value) && value > 0 && value <= total
}

export function currentPayment(attempts = []) {
  // An older capture arriving after another attempt must be reconciled first.
  return attempts.find(p => p.status === 'review') ||
    attempts.find(p => p.status !== 'failed') || attempts[0] || null
}
