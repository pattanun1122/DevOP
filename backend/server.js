const express = require('express')
const fs = require('node:fs')
const path = require('node:path')

const app = express()
const port = Number(process.env.PORT) || 3000
const logDir = path.join(__dirname, 'logs')

fs.mkdirSync(logDir, { recursive: true })

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/demo', (_req, res) => {
  const entry = JSON.stringify({ timestamp: new Date().toISOString(), path: '/api/demo' })
  fs.appendFileSync(path.join(logDir, 'access.log'), entry + '\n')
  res.json({
    student: {
      fullName: 'พัทธนันท์ สมเก่',
      studentId: '6704101360',
    },
    items: [
      { title: 'Express API', detail: 'เชื่อมต่อ Frontend กับ Backend สำเร็จ' },
      { title: 'Docker', detail: 'ข้อมูลนี้ส่งมาจาก Express' },
    ],
  })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`Express listening on port ${port}`)
})
