<template>
  <q-page padding>
    <div class="text-h4 q-mb-md">
      Version Control + Docker Demo (Quasar)
    </div>

    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-h6">Advanced Git Workflow</div>
        <div class="text-caption text-grey-7">ใช้ feature branch และตรวจการเปลี่ยนแปลงผ่าน Pull Request</div>
        <q-list bordered separator class="q-mt-sm">
          <q-item v-for="(step, index) in gitSteps" :key="index">
            <q-item-section avatar>
              <q-badge>{{ index + 1 }}</q-badge>
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ step.title }}</q-item-label>
              <q-item-label caption>{{ step.detail }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-h6">Advanced Docker</div>
        <div class="text-caption text-grey-7">ใช้ healthcheck, network และ volume เพื่อรันหลายบริการด้วย Compose</div>
        <q-list bordered separator class="q-mt-sm">
          <q-item v-for="(item, index) in dockerItems" :key="index">
            <q-item-section>
              <q-item-label>{{ item.title }}</q-item-label>
              <q-item-label caption>{{ item.detail }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-h6">Docker Quick Reference (คำสั่งพื้นฐานที่ใช้บ่อย)</div>
        <q-list bordered separator class="q-mt-sm">
          <q-item v-for="(cmd, index) in dockerCommands" :key="index">
            <q-item-section>
              <q-item-label class="text-weight-bold text-primary">
                <code>{{ cmd.command }}</code>
              </q-item-label>
              <q-item-label caption>{{ cmd.description }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <q-card>
      <q-card-section>
        <div class="text-h6">ข้อมูลจาก Express API</div>

        <q-spinner v-if="loading" color="primary" size="2em" aria-label="กำลังโหลด" />
        <q-banner v-else-if="apiError" class="bg-red-1 text-red-9" role="alert">
          {{ apiError }}
        </q-banner>
        <div v-else-if="apiData" class="q-mt-sm">
          <q-banner class="bg-blue-1 text-blue-10 q-mb-sm">
            <div><strong>ชื่อ-นามสกุล:</strong> {{ apiData.student.fullName }}</div>
            <div><strong>รหัสนักศึกษา:</strong> {{ apiData.student.studentId }}</div>
          </q-banner>
          <q-list bordered separator>
          <q-item v-for="(item, key) in apiData.items" :key="key">
            <q-item-section>
              <q-item-label>{{ item.title }}</q-item-label>
              <q-item-label caption>{{ item.detail }}</q-item-label>
            </q-item-section>
          </q-item>
          </q-list>
        </div>

        <q-btn
          class="q-mt-md"
          color="primary"
          label="โหลดข้อมูลใหม่"
          :disable="loading"
          @click="fetchData"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'

const gitSteps = [
  {
    title: 'แก้โค้ด Quasar ใน src/',
    detail: 'เพิ่มหน้า / component ใหม่ เช่น IndexPage.vue, Layout ต่าง ๆ',
  },
  {
    title: 'ตรวจสอบสถานะไฟล์',
    detail: 'ใช้คำสั่ง `git status` ดูว่าไฟล์ไหนเปลี่ยนแปลงบ้าง',
  },
  {
    title: 'เพิ่มไฟล์เข้า staging',
    detail: 'จากรากโปรเจกต์ ใช้ git add frontend/src/pages/IndexPage.vue',
  },
  {
    title: 'สร้าง commit พร้อมข้อความแบบ Conventional Commits',
    detail: 'เช่น `feat: add Git workflow demo page`',
  },
  {
    title: 'push ขึ้น GitHub',
    detail: 'ใช้ feature/add-express-backend-integration แล้วตรวจการเปลี่ยนแปลงผ่าน Pull Request',
  },
]

const dockerItems = [
  {
    title: 'Image',
    detail: 'แพ็กเกจที่มีไฟล์และการตั้งค่าที่ใช้สร้าง container เช่น image ที่รวม Quasar SPA กับ Nginx',
  },
  {
    title: 'Container',
    detail: 'อินสแตนซ์ที่สร้างจาก image เช่น container ที่รัน Nginx เพื่อเสิร์ฟไฟล์ Quasar',
  },
  {
    title: 'Volume',
    detail: 'เก็บ log ของ backend ให้คงอยู่หลัง container หยุดหรือสร้างใหม่',
  },
  {
    title: 'Network',
    detail: 'ให้บริการใน Docker ติดต่อกันได้ เช่น Nginx ส่งต่อคำขอไปยัง Express',
  },
]

const dockerCommands = [
  {
    command: 'docker compose up -d --build',
    description: 'ใช้เมื่อต้องการ build image ใหม่และสั่งรันทุก service ใน docker-compose.yml แบบทำงานเบื้องหลัง (detached mode)',
  },
  {
    command: 'docker compose down',
    description: 'ใช้เมื่อต้องการหยุดการทำงานและลบ container รวมถึง network ที่สร้างจาก Docker Compose ออกทั้งหมด',
  },
  {
    command: 'docker ps',
    description: 'ใช้ตรวจสอบรายชื่อและสถานะของ container ที่กำลังรันอยู่ในปัจจุบัน พร้อมดูพอร์ตที่เชื่อมต่อ',
  },
  {
    command: 'docker compose logs -f',
    description: 'ใช้ดูบันทึกการทำงาน (logs) ของ service แบบเรียลไทม์ เพื่อตรวจสอบข้อผิดพลาดหรือสถานะการรันแอป',
  },
  {
    command: 'docker exec -it <container_name> sh',
    description: 'ใช้เมื่อต้องการเข้าไปพิมพ์คำสั่งภายใน shell ของ container ที่กำลังรันอยู่เพื่อดีบักหรือตรวจสอบไฟล์',
  },
]

const apiData = ref(null)
const loading = ref(false)
const apiError = ref('')

async function fetchData() {
  loading.value = true
  apiError.value = ''

  try {
    const { data } = await axios.get('/api/demo', { timeout: 5000 })
    apiData.value = data
  } catch {
    apiError.value = 'โหลดข้อมูลจาก Express API ไม่สำเร็จ ลองกดโหลดข้อมูลใหม่'
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>
