# Migration

## สิ่งที่ต้องวิเคราะห์

Inventory, Source-to-Target Mapping, Dependency, Restart และข้อมูลที่ต้องย้าย

## การตรวจและชิ้นงาน

ตรวจผลเดิมเทียบผลใหม่ด้วย Input และรอบประมวลผลเดียวกัน เช่น จำนวน valid/reject, ค่าเทียบรายแถว และผลรวมสำคัญ เพิ่ม `cutover-plan.md` พร้อมขั้นตรวจและ Rollback เมื่ออยู่ในขอบเขต

ดูขั้นตอนและผู้ตรวจใน [Workflow หลัก](../workflow/sa-workflow.md)
