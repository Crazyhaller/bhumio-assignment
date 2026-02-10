export function mockApi(payload) {
  return new Promise((resolve, reject) => {
    const random = Math.random()

    // 30% immediate success
    if (random < 0.3) {
      setTimeout(() => {
        resolve({ status: 200, data: payload })
      }, 500)
      return
    }

    // 30% temporary failure
    if (random < 0.6) {
      setTimeout(() => {
        reject({ status: 503 })
      }, 500)
      return
    }

    // 40% delayed success (5–10 seconds)
    const delay = 5000 + Math.random() * 5000
    setTimeout(() => {
      resolve({ status: 200, data: payload })
    }, delay)
  })
}
