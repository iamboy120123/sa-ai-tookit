<<<<<<< HEAD
# SA Toolkit Workflow

เริ่มจาก [Workflow หลัก](workflow/sa-workflow.md) เพื่อดูขั้นตอน ผู้ตรวจ เกณฑ์ผ่าน และกรณีที่ต้องย้อนขั้น

1. เลือกแนวทางตามประเภทงานจาก [Migration](playbooks/migration.md), [Transformation](playbooks/transformation.md) หรือ [New Application](playbooks/new-application.md)
2. ใช้ PowerShell สร้างพื้นที่งาน SA ในโฟลเดอร์โครงการ โดยเปลี่ยนชื่อโครงการและประเภทงานตามจริง

   ```powershell
   & 'F:\work\Tools\SA-AI-Toolkit\sa-project.ps1' -New -ProjectPath 'F:\work\Projects\MyProject' -Type 'Migration'
   ```

   เลือกประเภท Migration, Transformation หรือ New Application คำสั่งสร้าง `sa/project.yaml`, `evidence/` และแบบฟอร์มทั้ง 6 ขั้นใต้ `sa/` โดยเริ่มที่ Scope ฉบับร่าง หากมีโฟลเดอร์ `sa/` อยู่แล้วให้เปิดงานเดิม

   ```powershell
   & 'F:\work\Tools\SA-AI-Toolkit\sa-project.ps1' -Open -ProjectPath 'F:\work\Projects\MyProject'
   ```

   คำสั่งแสดงสถานะ ผู้รับช่วง ไฟล์งาน และ Playbook จาก Project ที่เลือก ใช้ค่าของ `current_step` ตามลำดับ scope, as-is, gap-impact, to-be, validation-handoff และ review-results
3. ใช้ [คำสั่ง Agent](agent/agent-instructions.md) ร่วมกับหลักฐานของโครงการ และส่งผลให้ผู้รับผิดชอบตรวจตาม Workflow

ดู [ตัวอย่าง DataStage → ODI](examples/datastage-to-odi.md) สำหรับการเชื่อมกฎธุรกิจกับข้อกำหนดและกรณีทดสอบ
=======
# sa-ai-tookit
>>>>>>> 7541c5cf8ac1665a1957103e1a5cc36ce21bb4b8
