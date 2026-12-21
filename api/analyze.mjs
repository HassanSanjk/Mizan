import { route } from '../server/groq.mjs'
export default function handler(req, res) {
  return route(false, process.env.GROQ_API_KEY?.trim())(req, res)
}
