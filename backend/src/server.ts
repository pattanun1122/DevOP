import express, { type ErrorRequestHandler } from 'express'
import { Prisma } from '@prisma/client'
import { appendFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import taskRoutes from './routes/task.routes'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const logsDir = path.join(__dirname, '..', 'logs')
const accessLog = path.join(logsDir, 'access.log')

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/demo', async (_req, res) => {
  const entry = JSON.stringify({ timestamp: new Date().toISOString(), path: '/api/demo' })
  await appendFile(accessLog, entry + '\n')
  res.json([
    { title: 'Express API', detail: 'เชื่อมต่อ Frontend กับ Backend สำเร็จ' },
    { title: 'Docker', detail: 'ข้อมูลนี้ส่งมาจาก Express' },
  ])
})

app.use('/api/tasks', taskRoutes)

app.use((_req, res) => {
  res.status(404).json({ error: 'ไม่พบเส้นทาง' })
})

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'JSON ไม่ถูกต้อง' })
    return
  }
  if (error.type === 'entity.too.large') {
    res.status(413).json({ error: 'ข้อมูลมีขนาดใหญ่เกินกำหนด' })
    return
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    res.status(404).json({ error: 'ไม่พบงาน' })
    return
  }

  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
}
app.use(handleError)

async function start() {
  await mkdir(logsDir, { recursive: true })
  app.listen(port, '127.0.0.1', () => {
    console.log('Express API listening on port ' + port)
  })
}

start().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
