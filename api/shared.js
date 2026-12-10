const maxBodyBytes = 20_000

export function sendJson(response, status, body) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.end(JSON.stringify(body))
}

export async function readJsonBody(request) {
  if (typeof request.body === 'string') return JSON.parse(request.body)
  if (request.body && typeof request.body === 'object') return request.body

  const declaredLength = Number(request.headers['content-length'] || 0)
  if (declaredLength > maxBodyBytes) throw new RangeError('Request body is too large.')

  const chunks = []
  let totalBytes = 0
  for await (const chunk of request) {
    totalBytes += chunk.length
    if (totalBytes > maxBodyBytes) throw new RangeError('Request body is too large.')
    chunks.push(chunk)
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
