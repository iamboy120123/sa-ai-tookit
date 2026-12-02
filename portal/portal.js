"use strict";
const el = id => document.getElementById(id);
const form = el("scope");
const originalKey = "sa-toolkit.scope.v1";
const prefix = "sa-toolkit.project.";
let storageKey = originalKey;
const stages = ["Scope", "As-Is", "Gap & Impact", "To-Be Spec", "Validation & Handoff", "Review Results"];
const labels = {draft:"ฉบับร่าง", review:"รอตรวจ Scope", returned:"รอ SA แก้ไข", approved:"อยู่ขั้น As-Is"};
const sample = {
  project:"DataStage → ODI", type:"Migration",
  objective:"ย้าย Job ตรวจข้อมูลหนึ่งตัวและเทียบผล Valid และ Reject กับระบบเดิม",
  included:"Job ตรวจ first_installed และเส้นทาง Valid / Reject",
  excluded:"Job อื่นในระบบ DataStage",
  people:"ผู้ใช้งานผลตรวจข้อมูล · Business Owner ยืนยันขอบเขต",
  needed:"Job export ที่แสดง Stage และ Reject Link พร้อมตัวอย่างข้อมูล",
  reviewer:""
};
let state = {data:{...sample}, status:"draft", files:[], history:[]};
function readProject(key) {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  if (key === originalKey) return {data:{...sample},status:"draft",files:[],history:[]};
}
function pending(project) {
  switch (project.status) {
    case "review": return ["Scope · รอผลตรวจ", "ตรวจเป้าหมายและขอบเขต แล้วเลือกยืนยันหรือส่งกลับพร้อมเหตุผล", project.data.reviewer, "review"];
    case "returned": return ["Scope · ต้องแก้ไข", project.history.at(-1).note, "SA", "feedback"];
    case "approved": return ["As-Is · รอวิเคราะห์ระบบเดิม", "รวบรวมหลักฐานและบันทึกขั้นตอนของระบบเดิมในแบบฟอร์ม As-Is", "SA และ Dev", "next"];
    default: return ["Scope · รอจัดทำขอบเขต", "กรอกขอบเขตงาน ระบุผู้ตรวจ และส่ง Scope ให้ตรวจ", "SA", "scope"];
  }
}
function route() {
  try {
    const keys = [originalKey];
    for (let i=0;i<localStorage.length;i++) {
      const key = localStorage.key(i);
      if (key.startsWith(prefix)) keys.push(key);
    }
    const selected = location.hash.slice(1);
    const open = keys.includes(selected);
    el("portfolio").hidden = open;
    el("detail").hidden = !open;
    if (open) {
      storageKey = selected;
      state = readProject(selected);
      el("reason").value = "";
      el("reason").setCustomValidity("");
      render();
    } else {
      el("projectRows").replaceChildren(...keys.map(key => {
        const project = readProject(key);
        const row = document.createElement("tr");
        const link = document.createElement("a");
        link.href = "#" + key;
        link.textContent = project.data.project || "โครงการที่ยังไม่ได้ตั้งชื่อ";
        const type = document.createElement("small");
        type.textContent = project.data.type;
        row.insertCell().append(link,type);
        const badge = document.createElement("span");
        badge.className = "badge " + project.status;
        badge.textContent = labels[project.status];
        row.insertCell().append(badge);
        row.insertCell().textContent = pending(project)[2];
        return row;
      }));
    }
    window.scrollTo(0,0);
  } catch { alert("เปิดข้อมูลโครงการไม่ได้ กรุณาตรวจสอบสิทธิ์จัดเก็บของเบราว์เซอร์"); }
}
el("addProject").onclick = () => {
  el("createProject").hidden = false;
  el("createProject").elements.title.focus();
};
el("cancelCreate").onclick = () => { el("createProject").hidden = true; };
el("createProject").onsubmit = event => {
  event.preventDefault();
  const create = event.currentTarget;
  const name = create.elements.title.value.trim();
  if (!name) { create.elements.title.focus(); return; }
  const data = Object.fromEntries(Object.keys(sample).map(key => [key,""]));
  data.project = name;
  data.type = create.elements.category.value;
  const key = prefix + crypto.randomUUID();
  try { localStorage.setItem(key,JSON.stringify({data,status:"draft",files:[],history:[]})); }
  catch { alert("สร้างโครงการไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บ"); return; }
  create.reset();
  create.hidden = true;
  location.hash = key;
};
function save(next) {
  try { localStorage.setItem(storageKey, JSON.stringify(next)); }
  catch { alert("บันทึกไม่ได้ กรุณาตรวจสอบพื้นที่หรือสิทธิ์จัดเก็บของเบราว์เซอร์"); return false; }
  state = next;
  return true;
}
function item(text) {
  const node = document.createElement("li");
  node.textContent = text;
  return node;
}
function render() {
  const [title,task,owner,target] = pending(state);
  el("pendingTitle").textContent = title;
  el("pendingTask").textContent = task;
  el("pendingOwner").textContent = "ผู้รับช่วงต่อ · " + owner;
  el("jump").onclick = () => el(target).scrollIntoView({block:"start"});
  const editable = ["draft","returned"].includes(state.status);
  el("heading").textContent = state.data.project;
  el("kind").textContent = state.data.type;
  el("status").textContent = labels[state.status];
  el("fields").disabled = !editable;
  el("upload").hidden = el("draftActions").hidden = !editable;
  el("review").hidden = state.status !== "review";
  el("next").hidden = state.status !== "approved";
  el("reviewTitle").textContent = "ตรวจ Scope · " + state.data.reviewer;
  el("feedback").textContent = state.status === "returned" ? "สิ่งที่ต้องแก้ไข\n" + state.history.at(-1).note : "";
  for (const [key,value] of Object.entries(state.data)) form.elements[key].value = value;
  el("steps").replaceChildren(...stages.map((stage,i) => {
    const node = item(stage);
    if (i === Number(state.status === "approved")) node.className = "active";
    return node;
  }));
  el("history").replaceChildren(...state.history.slice().reverse().map(event =>
    item([new Date(event.time).toLocaleString("th-TH"), event.action, event.note].filter(Boolean).join(" · "))
  ));
  if (!state.history.length) el("history").append(item("ยังไม่มีการส่งตรวจ"));
  el("files").replaceChildren(...state.files.map((file,i) => {
    const node = item("");
    const link = document.createElement("a");
    link.download = link.textContent = file.name;
    link.href = file.url;
    node.append(link);
    if (editable) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "นำออก";
      remove.onclick = () => { if (save({...state, files:state.files.filter((_,index) => i !== index)})) render(); };
      node.append(remove);
    }
    return node;
  }));
}
form.oninput = event => {
  const field = event.target;
  if (!Object.hasOwn(sample,field.name)) return;
  if (save({...state,data:{...state.data,[field.name]:field.value}})) {
    el("heading").textContent = state.data.project;
    el("kind").textContent = state.data.type;
  } else render();
};
el("file").onchange = async event => {
  const input = event.target;
  const files = [...input.files];
  const uploadKey = storageKey;
  input.value = "";
  if ([...state.files,...files].reduce((sum,f) => sum + f.size,0) > 2*1024*1024) {
    alert("ขนาดหลักฐานรวมเกิน 2 MB"); return;
  }
  input.disabled = true;
  el("draftActions").querySelector("button").disabled = true;
  try {
    const entries = await Promise.all(files.map(file => new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({name:file.name,size:file.size,url:reader.result});
      reader.onerror = reject;
      reader.readAsDataURL(file);
    })));
    const project = readProject(uploadKey);
    const updated = {...project,files:[...project.files,...entries]};
    localStorage.setItem(uploadKey, JSON.stringify(updated));
    if (storageKey === uploadKey) { state = updated; render(); }
  } catch { alert("อ่านไฟล์หลักฐานไม่ได้"); }
  finally { input.disabled = el("draftActions").querySelector("button").disabled = false; }
};
function transition(status,action,note) {
  const event = {action,note,time:new Date().toISOString()};
  if (save({...state,status,history:[...state.history,event]})) {
    el("reason").value = "";
    render();
  }
}
form.onsubmit = event => {
  event.preventDefault();
  if (!["draft","returned"].includes(state.status) || el("file").disabled) return;
  for (const key of Object.keys(sample)) {
    if (!form.elements[key].value.trim()) { form.elements[key].focus(); return; }
  }
  transition("review","SA ส่ง Scope ให้ " + state.data.reviewer + " ตรวจ","");
};
el("back").onclick = () => {
  const note = el("reason").value.trim();
  if (!note) { el("reason").setCustomValidity("กรุณาระบุสิ่งที่ต้องแก้ไข"); el("reason").reportValidity(); return; }
  transition("returned",state.data.reviewer + " ส่งกลับให้แก้",note);
};
el("reason").oninput = () => el("reason").setCustomValidity("");
el("approve").onclick = () => transition("approved",state.data.reviewer + " ยืนยันผ่าน Scope",el("reason").value.trim());
window.addEventListener("hashchange",route);
route();
