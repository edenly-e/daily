const TRANSPORT_FIXED = 40000
const BASE_SALARY = 300000
const WEIGHTS = {
  jajan: 50,
  wishlist: 100,
  nabung: 60,
  investasi: 50,
}
const WEIGHT_TOTAL = 260

function roundToThousand(value) {
  return Math.round(value / 1000) * 1000
}

function allocateByWeights(remaining) {
  const exact = {
    jajan: (remaining * WEIGHTS.jajan) / WEIGHT_TOTAL,
    wishlist: (remaining * WEIGHTS.wishlist) / WEIGHT_TOTAL,
    nabung: (remaining * WEIGHTS.nabung) / WEIGHT_TOTAL,
  }

  const rounded = {
    jajan: roundToThousand(exact.jajan),
    wishlist: roundToThousand(exact.wishlist),
    nabung: roundToThousand(exact.nabung),
  }

  let excess = rounded.jajan + rounded.wishlist + rounded.nabung - remaining
  while (excess > 0) {
    const candidates = Object.keys(exact).filter((key) => rounded[key] > 0)
    candidates.sort(
      (a, b) => rounded[b] - exact[b] - (rounded[a] - exact[a]),
    )
    rounded[candidates[0]] -= 1000
    excess -= 1000
  }

  return {
    ...rounded,
    investasi:
      remaining - rounded.jajan - rounded.wishlist - rounded.nabung,
  }
}

export function calculatePockets(salary) {
  if (salary < TRANSPORT_FIXED) {
    return {
      transport: salary,
      jajan: 0,
      wishlist: 0,
      nabung: 0,
      investasi: 0,
    }
  }

  if (salary > BASE_SALARY) {
    return {
      transport: TRANSPORT_FIXED,
      jajan: 50000,
      wishlist: 100000,
      nabung: 60000 + (salary - BASE_SALARY),
      investasi: 50000,
    }
  }

  return {
    transport: TRANSPORT_FIXED,
    ...allocateByWeights(salary - TRANSPORT_FIXED),
  }
}
