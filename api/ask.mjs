import { route } from '../server/groq.mjs'
export default function handler(req, res) {
  return route(true, process.env.GROQ_API_KEY?.trim())(req, res)
}
