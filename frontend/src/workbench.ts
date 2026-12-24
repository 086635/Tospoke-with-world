// @ts-nocheck — migrated interactive views; typed network boundary is in api.ts.
import { beforeRender, enter, switchPane, openAssistant, closeAssistant } from "./motion.js";
import { studioRequest, getConfig, configureModel, ApiError, getState, setState, getAIStatus, runAI, getIntegrations, searchSources, syncDouyin, importMaterials, getAnalytics } from "./api.js";
/* Lucide vector assets · https://github.com/lucide-icons/lucide
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const lucidePaths = {
  "panels-top-left": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M3 9h18\" /><path d=\"M9 21V9\" />",
  "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />",
  "folder-open": "<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" />",
  "clapperboard": "<path d=\"m12.296 3.464 3.02 3.956\" /><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\" /><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" /><path d=\"m6.18 5.276 3.1 3.899\" />",
  "chart-no-axes-combined": "<path d=\"M12 16v5\" /><path d=\"M16 14.639V21\" /><path d=\"M20 10.656V21\" /><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\" /><path d=\"M4 18.463V21\" /><path d=\"M8 14.656V21\" />",
  "sliders-horizontal": "<path d=\"M10 5H3\" /><path d=\"M12 19H3\" /><path d=\"M14 3v4\" /><path d=\"M16 17v4\" /><path d=\"M21 12h-9\" /><path d=\"M21 19h-5\" /><path d=\"M21 5h-7\" /><path d=\"M8 10v4\" /><path d=\"M8 12H3\" />",
  "search": "<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />",
  "plus": "<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />",
  "chevron-right": "<path d=\"m9 18 6-6-6-6\" />",
  "arrow-right": "<path d=\"M5 12h14\" /><path d=\"m12 5 7 7-7 7\" />",
  "check": "<path d=\"M20 6 9 17l-5-5\" />",
  "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M10 9H8\" /><path d=\"M16 13H8\" /><path d=\"M16 17H8\" />",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /><path d=\"M2 12h20\" />",
  "list-checks": "<path d=\"M13 5h8\" /><path d=\"M13 12h8\" /><path d=\"M13 19h8\" /><path d=\"m3 17 2 2 4-4\" /><path d=\"m3 7 2 2 4-4\" />",
  "panel-top": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M3 9h18\" />",
  "layout-grid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />",
  "pencil-line": "<path d=\"M13 21h8\" /><path d=\"m15 5 4 4\" /><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />",
  "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />",
  "paperclip": "<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />",
  "send": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />",
  "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />",
  "circle-dot": "<circle cx=\"12\" cy=\"12\" r=\"1\" /><circle cx=\"12\" cy=\"12\" r=\"10\" />",
  "external-link": "<path d=\"M15 3h6v6\" /><path d=\"M10 14 21 3\" /><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" />",
  "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />",
  "scan-line": "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /><path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /><path d=\"M7 12h10\" />",
  "audio-lines": "<path d=\"M2 10v3\" /><path d=\"M6 6v11\" /><path d=\"M10 3v18\" /><path d=\"M14 8v7\" /><path d=\"M18 5v13\" /><path d=\"M22 10v3\" />",
  "fingerprint": "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /><path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /><path d=\"M7 12h10\" />",
  "history": "<path d=\"M13 5h8\" /><path d=\"M13 12h8\" /><path d=\"M13 19h8\" /><path d=\"m3 17 2 2 4-4\" /><path d=\"m3 7 2 2 4-4\" />"
};
const icon = name => lucidePaths[name]?`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lucidePaths[name]}</svg>`:"";
const navItems = [
  ["create","panels-top-left","创作工作区"],["profile","fingerprint","IP 提炼"],["materials","folder-open","素材库"],
  ["works","clapperboard","作品池"],["review","chart-no-axes-combined","数据复盘"],["settings","sliders-horizontal","设置与接入"]
];
const names = Object.fromEntries([...navItems.map(([id,,name]) => [id,name]),["coverage","功能索引"]]);
const uid = () => Math.random().toString(36).slice(2, 11);
const datestr = () => new Date().toISOString().slice(0,10);
const cut = (value, n=80) => String(value || "").length > n ? String(value).slice(0,n)+"…" : String(value || "");
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const clone = value => JSON.parse(JSON.stringify(value));
const median = list => {const sorted=[...list].sort((a,b)=>a-b);const i=Math.floor(sorted.length/2);return sorted.length ? (sorted[i]+sorted[Math.ceil(sorted.length/2)-1])/2 : null};
const base = {
  account:{type:"个人",name:"个人演示账号"}, workspaceId:"ai", step:2, mode:"material", brief:"", picked:["loop"],
  workspaces:[
    {id:"ai",name:"AI 研究与实践",channel:"抖音",audience:"AI 从业者与技术创作者",direction:"实验观察、Agent 实践、人机协同",goal:"收藏率",boundary:"不引用未公开的项目和客户信息"},
    {id:"life",name:"生活与思考",channel:"抖音",audience:"喜欢个人记录的观众",direction:"生活观察和人生感悟",goal:"评论率",boundary:"尊重第三方隐私"},
    {id:"industry",name:"行业与经营",channel:"抖音",audience:"潜在客户和同行",direction:"客户服务、交付经验、产品实践",goal:"有效咨询",boundary:"对客户及交易信息脱敏"}
  ],
  materials:[
    {id:"loop",title:"Autoresearch Loop 复盘",text:"我给 Autoresearch 设了一个 Loop。结果和我原先预想的不同。我反过来排查原因，最后找到了问题。",labels:"AI 实践,实验复盘",usage:"创作",source:"演示素材",status:"active"},
    {id:"handoff",title:"一次人机交接的观察",text:"我让模型先总结运行记录，然后由我逐条核对假设。最后我把需要人工确认的节点记在笔记里。",labels:"人机协同,工作观察",usage:"双用",source:"演示素材",status:"active"},
    {id:"meeting",title:"一次没有解释清楚的需求沟通",text:"在讨论里我先讲了方案，后来才发现对方最想知道的是这次改动对交付有什么影响。",labels:"沟通,日常",usage:"提炼",source:"演示素材",status:"active"}
  ],
  chat:[],
  memory:[
    {id:"voice",type:"表达习惯",text:"先讲经历，再解释原理",evidence:"我会先讲当时发生了什么，再解释关键处的原理。",scope:"口播",state:"确认"},
    {id:"thinking",type:"判断方式",text:"结果偏离预期时回看原始记录",evidence:"示例访谈 · 一次实验复盘",scope:"AI 研究与实践",state:"候选"},
    {id:"marketing",type:"能力案例",text:"擅长营销",evidence:"本人自述 · 待补项目案例",scope:"通用",state:"自述"}
  ],
  ipVersion:2, activeMemory:[{id:"voice",type:"表达习惯",text:"先讲经历，再解释原理",evidence:"我会先讲当时发生了什么，再解释关键处的原理。",scope:"口播"}], ipHistory:[],
  topics:[], focus:"", chosen:null, draft:null, threads:[],discussion:[], query:"", sourceFilter:"全部", materialSearch:"", materialFilter:"可用", workFilter:"全部",
  works:[], activeRule:null, candidate:null, pastRules:[], linkedSources:[],
  skills:[
    {id:"nuwa",name:"个人 IP 提炼",type:"提炼",version:2,status:"启用",template:"提炼表达、判断与能力案例。逐条返回来源和待确认状态。",system:true,saved:[]},
    {id:"topic",name:"选题挖掘",type:"选题",version:4,status:"启用",template:"基于已选素材与工作区定位提供候选角度、依据和待补证据。",system:true,saved:[]},
    {id:"copy",name:"个性化口播",type:"口播",version:2,status:"启用",template:"从确认选题出稿，以本人风格表达，保留事实核对问题。",system:true,saved:[]},
    {id:"retro",name:"作品复盘",type:"复盘",version:1,status:"启用",template:"按同平台、同工作区和观察窗口比较作品，输出一个试验变量。",system:true,saved:[]}
  ], connections:{search:"联网检索",import:"JSON 文件",platform:"手动录入"}, audit:[]
};
function sampleWorks() {
  return [3,2,2.4,1.1,1.6,.7].map((rate,i)=>{
    const first=i<3, id="demo"+i;
    return {id,title:first?["从结果偏差开始复盘","一次 bad case 的排查过程","Loop 归因记录"][i]:["认识 Autoresearch","Agent Loop 常用功能","工具配置速览"][i-3],group:first?"实验归因":"工具介绍",workspace:"ai",channel:"抖音",status:"可复盘",topic:first?"实验归因":"工具介绍",script:"演示发布稿。先说明观察到的现象，再记录当时如何处理。",materialIds:["loop"],ipVersion:2,skill:"选题 v4 · 口播 v2",source:"演示作品",link:"",date:"2026-01-10",snapshots:[{id:id+"s",hours:72,views:2500,saves:Math.round(25*rate),comments:12,inquiries:null,source:"演示数据",asOf:"2026-01-13"}]};
  });
}
const recoveryKey="you-liao-product-recovery-v1";
const emptyState=()=>({...clone(base),account:{type:"个人",name:"个人账号"},materials:[],works:[],memory:[],activeMemory:[],ipVersion:1,picked:[],step:1,primed:true,reviewDataset:"实际录入",connections:{search:"联网检索",import:"JSON 文件",platform:"手动录入"}});
const hydrate=state=>({...emptyState(),...(state||{})});
let warning="";
let s=emptyState(), revision=null, pendingSave=null, saving=null, saveTimer, blockedByConflict=false;
let aiStatus=null, integrations=null, currentJob="", lastRun=null, analyticsResult=null, analyticsBusy=false;
const getRecovery=()=>{try{return JSON.parse(localStorage.getItem(recoveryKey));}catch{return null;}};
const writeRecovery=record=>{try{if(record)localStorage.setItem(recoveryKey,JSON.stringify(record));else localStorage.removeItem(recoveryKey);}catch{}};
let page=names[location.hash.slice(1)]?location.hash.slice(1):"create";
let dialogId="", filePurpose="", toastTimer;
let catalog=[];
const view=document.querySelector("#view");
const dialog=document.querySelector("#dialog");
const tag=(text,kind="")=>`<span class="tag ${kind}">${esc(text)}</span>`;
const actionIcons = {generate:"sparkles","hot-config":"globe","topic-confirm":"arrow-right","topic-rewrite":"sparkles","draft-generate":"sparkles","draft-rewrite":"sparkles","draft-history":"history","copy-script":"copy","finalize":"check","profile-chat":"send","profile-extract":"sparkles","task-new":"plus","task-history":"history","workspace-edit":"sliders-horizontal","skill-map":"layers","rule-candidate":"sparkles"};
const btn=(text,action,id="",kind="",feature="",off=false)=>`<button type="button" class="btn ${kind}" data-action="${esc(action)}" data-id="${esc(id)}" data-feature="${esc(feature)}"${off?" disabled":""}>${actionIcons[action]?icon(actionIcons[action]):""}${esc(text)}</button>`;
const line=(title,value)=>`<div class="detail-block"><strong>${esc(title)}</strong><p class="wrap-text">${esc(value)}</p></div>`;
const opt=(values,chosen)=>values.map(value=>`<option${value===chosen?" selected":""}>${esc(value)}</option>`).join("");
const labeled=(label,control)=>`<label class="field"><span>${esc(label)}</span>${control}</label>`;
const input=(name,value="",attrs="")=>`<input name="${name}" value="${esc(value)}" ${attrs}>`;
const textArea=(name,value="",attrs="")=>`<textarea name="${name}" ${attrs}>${esc(value)}</textarea>`;
const select=(name,values,chosen,attrs="")=>`<select name="${name}" ${attrs}>${opt(values,chosen)}</select>`;
const empty=text=>`<div class="empty">${esc(text)}</div>`;
const workspace=()=>s.workspaces.find(w=>w.id===s.workspaceId) || s.workspaces[0];
const get=(list,id)=>list.find(item=>item.id===id);
const selectedMats=()=>s.picked.map(id=>get(s.materials,id)).filter(row=>row&&row.status==="active"&&row.usage!=="提炼");
const styleSkill=()=>s.activeMemory.filter(row=>row.scope!=="仅提炼"&&row.type!=="公开边界");
const activeSkill=type=>s.skills.find(row=>row.type===type&&row.status==="启用");
const labelSkill=type=>{const skill=activeSkill(type);return skill?skill.name+" v"+skill.version:"未启用"};
const detailHead=(title,sub="")=>`<header class="panel-head"><h2>${esc(title)}</h2>${sub?`<p>${esc(sub)}</p>`:""}</header>`;
const section=(title,sub,body,id="")=>`<section class="panel" ${id?`id="${id}"`:""}>${detailHead(title,sub)}<div class="pad">${body}</div></section>`;
const hero=(title,sub,actions="",label="")=>`<section class="hero"><div>${label?`<p class="eyebrow">${esc(label)}</p>`:""}<h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="hero-actions">${actions}</div></section>`;
function persist(){
  pendingSave=clone(s);
  writeRecovery({revision,state:pendingSave});
  updateSaveStatus();
  clearTimeout(saveTimer);
  if(!blockedByConflict)saveTimer=setTimeout(()=>void flushState(),250);
}
function updateSaveStatus(){
  const slot=document.querySelector("#save-indicator");
  if(slot)slot.textContent=blockedByConflict?"待处理冲突":revision===null?"尚未连接":saving||pendingSave?"待保存":"已保存";
}
async function flushState(){
  clearTimeout(saveTimer);
  if(blockedByConflict)return false;
  if(saving)return saving;
  saving=(async()=>{
    try{
      if(revision===null){
        const remote=await getState();
        if(remote.state&&pendingSave){
          blockedByConflict=true;
          warning="数据库已包含其他编辑。请导出本页草稿后重新载入数据库。";
          return false;
        }
        revision=remote.revision;
      }
      while(pendingSave){
        const snapshot=pendingSave;
        const result=await setState(snapshot,revision);
        revision=result.revision;
        if(pendingSave===snapshot)pendingSave=null;
        writeRecovery(pendingSave?{revision,state:pendingSave}:null);
      }
      warning="";
      return true;
    }catch(error){
      if(error instanceof ApiError&&error.status===409){
        blockedByConflict=true;
        warning="另一个页面保存了新版本。请先导出此页草稿，再从数据库载入。";
      }else{
        warning="暂时未能保存到 SQLite，未提交的编辑已保留在此浏览器。恢复连接后可重试。";
      }
      return false;
    }
  })();
  updateSaveStatus();
  try{return await saving;}
  finally{saving=null;updateSaveStatus();updateWarning();}
}
function updateWarning(){
  const slot=document.querySelector("#app-warning");
  if(!slot)return;
  slot.innerHTML=warning?`<div class="note warn">${esc(warning)} <span class="row">${btn("重新同步","storage-retry","","","F71")}${blockedByConflict?btn("导出本页草稿","export","","","F71")+btn("载入数据库","storage-reload","","","F71"):""}</span></div>`:"";
}
async function initApp(){
  const recovery=getRecovery();
  try{
    const remote=await getState();
    revision=remote.revision;
    s=hydrate(remote.state);
    if(recovery?.state&&recovery.revision===revision){
      s=hydrate(recovery.state);
      persist();
    }else if(recovery?.state){
      s=hydrate(recovery.state);
      blockedByConflict=true;
      warning="检测到尚未合并的本地草稿。可先导出此页，再载入数据库内容。";
    }
  }catch{
    if(recovery?.state){s=hydrate(recovery.state);pendingSave=clone(s);}
    warning="SQLite 服务暂不可连接。编辑会暂存于此浏览器，稍后可以重新同步。";
  }
  render();
  void checkCLI();
  await loadProviders();
}
async function loadProviders(){
  const [model,platform]=await Promise.allSettled([getAIStatus(),getIntegrations()]);
  aiStatus=model.status==="fulfilled"?model.value:null;
  integrations=platform.status==="fulfilled"?platform.value:null;
  const banner=document.querySelector("#runtime-indicator");
  if(banner)banner.textContent=aiStatus?.available?`${aiStatus.model||"模型在线"}`:aiStatus?"本地规则":"服务未连接";
}
function runLabel(result=lastRun){
  if(!result)return "";
  const provider=result.provider==="local-fallback"?"本地规则":(result.model||result.provider);
  return `${provider}${result.fallbackReason?" · "+result.fallbackReason:""}`;
}
async function modelAction(label,action,context){
  if(currentJob)throw Error("另一项生成任务仍在处理中。");
  currentJob=label;
  const banner=document.querySelector("#runtime-indicator");
  if(banner)banner.textContent=label;
  paintDialogueStatus();
  try{
    const bounded=Object.fromEntries(Object.entries(context).map(([key,value])=>{
      if(key==="materials"&&Array.isArray(value))return [key,value.slice(0,8).map(m=>({...m,text:action==="draft"?draftMaterialExcerpt(m.text):cut(m.text,1600)}))];
      if(key==="history"&&Array.isArray(value))return [key,value.slice(-8).map(m=>({...m,text:cut(m.text,1000)}))];
      if(key==="memories"&&Array.isArray(value))return [key,value.slice(0,10).map(m=>({...m,text:cut(m.text,600),evidence:cut(m.evidence,400)}))];
      if(key==="record"&&value)return [key,{title:value.title,text:value.text?.length>4000?value.text.slice(0,2400)+"…"+value.text.slice(-1599):value.text}];
      if(key==="hotSources"&&Array.isArray(value))return [key,value.slice(0,5).map(m=>({...m,description:cut(m.description,500),summary:cut(m.summary,500)}))];
      return [key,typeof value==="string"&&key!=="paragraph"?cut(value,4000):value];
    }));
    lastRun=await runAI(action,bounded);
    return lastRun;
  }finally{
    currentJob="";
    if(banner)banner.textContent=lastRun?runLabel().split(" · ")[0]:"模型服务";
    paintDialogueStatus();
  }
}
function tell(message){
  const node=document.querySelector("#toast");node.textContent=message;node.hidden=false;
  enter(node,0,5,160);
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.hidden=true,3300);
}
function go(next){
  page=next;
  if(location.hash!=="#"+next) history.replaceState(null,"","#"+next);
  render();
  window.scrollTo(0,0);
}
function setStep(step){
  if(step===2&&!s.topics.length){if(selectedMats().length)void invokeAction("generate");else tell("请先存入或选入本轮素材。");return;}
  if(step===3&&!s.chosen){tell("请先确认一张选题卡。");return;}
  showConversationPane("create","main");
  composingTask=false; s.step=step; persist(); go("create");
}
function modal(title,body,saveLabel="",fn=null){
  dialogId=uid();
  dialog.innerHTML=`<form><div class="dialog-head row between"><h2 id="dialog-title">${esc(title)}</h2>${btn("关闭","close")}</div><div class="pad">${body}<div id="dialog-error" role="alert"></div></div>${saveLabel?`<div class="dialog-foot">${btn("取消","close")}<button type="submit" class="btn primary">${esc(saveLabel)}</button></div>`:""}</form>`;
  dialog.querySelector("form").addEventListener("submit",async event=>{
    event.preventDefault();if(!fn)return;
    const form=event.currentTarget, submit=form.querySelector('button[type="submit"]');
    if(submit?.disabled)return;
    const current=dialogId;
    if(submit)submit.disabled=true;
    try{
      const result=fn(Object.fromEntries(new FormData(form)));
      if((result instanceof Promise?await result:result)===false)return;
      if(dialogId===current)dialog.close();
      persist();render();
    }catch(error){
      if(dialogId===current)document.querySelector("#dialog-error").innerHTML=`<div class="note warn">${esc(error.message)}</div>`;
      else tell(error.message);
    }finally{if(submit)submit.disabled=false;}
  });
  if(!dialog.open)dialog.showModal();else enter(dialog.querySelector(".pad"),0,5,180);
}
const topicRationale={
  "实验归因":{promise:"观众能带走一条排查思路",beats:"预期结果 → 发生偏差 → 证据与归因",anchor:/预期|预想|不同|排查|原因/i,proof:/日志|指标|对照|重跑|记录显示|测试结果/i},
  "工具介绍":{promise:"观众能理解 Loop 具体怎么搭",beats:"动机 → 搭建步骤 → 一次试跑",anchor:/aut(o)?research|loop|搭建/i,proof:/第一步|第二步|配置为|输入为|触发条件|运行日志/i},
  "人机协同":{promise:"观众能辨认哪个节点需要人",beats:"模型负责什么 → 人在哪里介入 → 怎么交接",anchor:/人工|模型|逐条|假设|排查/i,proof:/人工确认|逐条核对|交接以后|确认之后|改动了/i},
  "热点关联":{promise:"观众能看到公共话题怎样落到一次真实实践",beats:"公共背景 → 本人经历 → 两者的联系",anchor:/./,proof:/./},
  "主题切入":{promise:"观众能从一件真实经历看懂这个主题",beats:"提出主题 → 讲一个片段 → 说出判断",anchor:/./,proof:/当时|所以|后来|因为/i}
};
function topicPlan(topic){
  const baseline=topicRationale[topic.group]||{promise:"观众能从一个真实片段理解当时怎么判断",beats:"交代情境 → 说一个具体动作 → 给出观察",anchor:/./,proof:/第一步|在…|因为|例如|当时|我先/i};
  return {...baseline,promise:topic.promise||baseline.promise,beats:Array.isArray(topic.beats)?topic.beats.join(" → "):topic.beats||baseline.beats};
}
function topicEvidence(topic){
  const plan=topicPlan(topic);
  const materials=topic.materialIds.map(id=>get(s.materials,id)).filter(m=>m&&m.status==="active"&&m.usage!=="提炼");
  const snippets=materials.flatMap(m=>String(m.text).match(/[^。！？\n]+[。！？]?/g)?.map(quote=>({id:m.id,title:m.title,quote:quote.trim()}))||[]).filter(piece=>piece.quote);
  const matched=snippets.filter(piece=>plan.anchor.test(piece.quote));
  const anchors=matched.length||!topic.generator?matched:snippets;
  const proof=topic.group==="热点关联"?[]:matched.filter(piece=>plan.proof.test(piece.quote));
  const covered=!!(topic.evidenceNote?.trim()||proof.length);
  return {anchors,proof,covered,label:!anchors.length?"缺少可用素材":covered?"已有相关依据":"待补关键证据"};
}
const shortlist=()=> (s.topicShortlists ||= {})[workspace().id] ||= [];
const comparedTopics=()=>s.topics.filter(t=>shortlist().includes(t.id));
async function requestTopics(hotSources=[],navigate=true,seed=null){
  const materials=selectedMats(), current=workspace(), brief=s.brief, mode=s.mode;
  if(!materials.length){tell("先选择一条可用于创作的素材。");return false;}
  const rule=s.activeRule;
  const currentRule=rule?.workspace===current.id&&(!rule.channel||rule.channel===current.channel)&&(rule.retained||trialAssignedCount(rule)<2)?rule:null;
  const typed=val("discussion-text");
  const direction=seed?["沿着这个选题深挖不同问题，原题仅作方向，不是事实依据。",seed.title,seed.angle,typed].filter(Boolean).join(" "):typed;
  if(direction.length>800)throw Error("选题方向限定 800 字，长内容请先存为素材。");
  const task=s.discussion,stage=s.step,skill=activeSkill("选题");
  const memories=styleSkill().filter(m=>["通用","口播",current.name].includes(m.scope)).map(({id,type,text,scope})=>({id,type,text,scope}));
  const published=s.works.filter(w=>w.workspace===current.id&&w.channel===current.channel&&w.source!=="演示作品"&&w.status!=="已归档"&&(w.link||w.snapshots?.length)).map(w=>w.title).slice(0,30);
  const previous=s.topics.map(t=>t.title).slice(0,30);
  const response=await modelAction("正在提炼议题、展开选题并独立审稿 · 三轮模型调用","topics",{workspace:current,materials,mode,brief,hotSources,rule:currentRule,activeSkill:skill,direction,memories,published,previous});
  if(page!=="create"||task!==s.discussion||stage!==s.step){tell("已切换创作，未替换当前选题。");return false;}
  const discovery={...response.result.discovery,revision:response.skills?.[0]?.revision?.slice(0,8)||"",version:skill?.version};
  if(s.workspaceId!==current.id||s.brief!==brief||s.mode!==mode||selectedMats().some((row,index)=>row!==materials[index])||selectedMats().length!==materials.length){
    tell("素材或工作区已改变，未替换当前选题。");
    return false;
  }
  const allowedIds=new Set(materials.map(m=>m.id)), urls=new Map(hotSources.map(item=>[item.url,item]));
  const rows=(response.result.topics||[]).map(row=>{
    const source=urls.get(row.hotUrl);
    const group=row.group||"经历复盘";
    return {...row,discovery,id:uid(),group,status:"候选",title:need(row.title,"生成结果缺少标题。"),
      materialIds:(row.materialIds||[]).filter(id=>allowedIds.has(id)),
      angle:row.angle||row.reason,audience:row.audience||current.audience,
      source:source?"热点关联":"素材驱动",hotUrl:source?.url||"",hotRef:source?`${source.title} · ${source.date} · ${source.source||source.provider||"公开来源"}`:"",
      trial:!!currentRule&&group===currentRule.group,generator:runLabel(response)};
  }).filter(row=>row.materialIds.length);
  if(!rows.length)throw Error("候选没有引用已选素材。请补充事实后重试。");
  if(typed&&val("discussion-text")===typed)clearComposer("discuss");
  if(seed)seed.kept=true;
  s.topics=mergeCandidateRun(rows);
  s.focus=s.topics.find(item=>hotSources.length&&item.source==="热点关联")?.id||s.topics[0].id;
  s.sourceFilter="全部";composingTask=false;s.step=2;
  tell(`生成 ${rows.length} 个选题 · ${runLabel(response)}`);
  if(navigate)setStep(2);
  return true;
}
const conversationPanes = {create:"main",profile:"main"};
const composerDrafts = new Map<string,string>();
const conversationPane = (screen:string) => conversationPanes[screen] || "main";
function conversationSwitch(screen:string, label:string){
  const active=conversationPane(screen);
  return `<div class="conversation-switch" role="group" aria-label="工作区视图">${[["main","对话"],["aside",label]].map(([pane,title])=>`<button type="button" data-action="conversation-pane" data-id="${screen}:${pane}" aria-pressed="${active===pane}">${esc(title)}</button>`).join("")}</div>`;
}
function showConversationPane(screen:string,pane:string){
  if(!Object.hasOwn(conversationPanes,screen)||!["main","aside"].includes(pane))return;
  const changed=conversationPanes[screen]!==pane;
  conversationPanes[screen]=pane;
  if(page!==screen)return;
  document.querySelector(".conversation-layout")?.setAttribute("data-pane",pane);
  if(changed)switchPane(pane);
  document.querySelectorAll(".conversation-switch [data-action=conversation-pane]").forEach(button=>button.setAttribute("aria-pressed",String(button.getAttribute("data-id")===`${screen}:${pane}`)));
}
function dialogue(who:string,body:string,own=false){
  return `<article class="dialogue${own?" dialogue-user":""}"><span class="dialogue-icon">${own?"我":icon("sparkles")}</span><div class="dialogue-content"><strong class="dialogue-person">${esc(who)}</strong><div class="dialogue-text">${body}</div></div></article>`;
}
const reply = (message:string,who="创作助手")=>dialogue(who,`<p>${esc(message)}</p>`);
const dialogueStatus = ()=>`<div class="dialogue-status" role="status" data-dialogue-status ${currentJob?"":"hidden"}>${esc(currentJob)}</div>`;
function syncSend(){
  for(const form of view.querySelectorAll("#profile-composer,#discussion-form,.annotation-form")){
    const submit=form.querySelector('button[type="submit"]'),field=form.querySelector("textarea");
    if(!submit||!field)continue;
    const empty=!field.value.trim()&&!(form.id==="discussion-form"&&s.step===3);
    submit.disabled=!!currentJob||empty;
    submit.setAttribute("aria-busy",String(!!currentJob));
    submit.title=currentJob||"Enter 发送，Shift + Enter 换行";
  }
}
function paintDialogueStatus(){
  syncSend();
  document.querySelectorAll<HTMLElement>("[data-dialogue-status]").forEach(node=>{
    const stream=node.closest("[data-conversation-stream]");
    const nearEnd=stream&&stream.scrollHeight-stream.scrollTop-stream.clientHeight<100;
    node.hidden=!currentJob;
    node.textContent=currentJob;
    if(nearEnd&&currentJob)stream.scrollTop=stream.scrollHeight;
  });
}
function workspacePicker(){
  return `<select data-change="workspace" data-feature="F02" aria-label="切换工作区">${s.workspaces.map(w=>`<option value="${esc(w.id)}"${workspace().id===w.id?" selected":""}>${esc(w.name)}</option>`).join("")}</select>`;
}
function creationProgress(){
  return `<nav class="conversation-stages" aria-label="创作进度">${["素材","选题","口播"].map((label,index)=>{
    const step=index+1, done=index===0?selectedMats().length>0:index===1?!!s.chosen:false;
    return `<button type="button" data-action="step" data-id="${step}" data-feature="F26" ${step===s.step?'aria-current="step"':""}${step===3&&!s.chosen?" disabled":""}><span>${done&&step!==s.step?icon("check"):step}</span>${label}</button>`;
  }).join("")}</nav>`;
}
let composingTask=false;
let followUp=true;
const stageName=()=>["素材","选题","口播"][s.step-1];
function focusedTopic(){
  const rows=s.topics.filter(t=>s.sourceFilter==="全部"||t.source===s.sourceFilter);
  return s.step===3?s.chosen:s.step===2?(get(rows,s.focus)||rows[0]):null;
}
function discussionLog(){
  return s.discussion.map(m=>{
    const own=m.from==="我";
    const isNote=own&&s.step===3&&m.stage==="口播"&&(!m.topicId||m.topicId===s.chosen?.id);
    const tools=isNote?btn(s.draft?.turnIds?.includes(m.id)?"已用于当前稿":"用这条生成成稿","draft-turn",m.id,"ghost","",writingTopic===s.chosen||s.draft?.turnIds?.includes(m.id)):own&&!m.materialId?btn("选作素材","use-comment",m.id,"ghost"):m.failed?btn("重试","retry-comment",m.id,"ghost"):m.generator?`<small>${esc(m.generator)}</small>`:"";
    return dialogue(own?"我":"创作助手 · "+esc(m.stage),`<p class="wrap-text">${esc(m.text)}</p>${tools}`,own);
  }).join("");
}
function composeArea(original){

  const topic=focusedTopic();
  const nextAction=s.step===1&&chosenSources().length?btn("生成选题","generate","","ghost"):s.step===2&&topic?btn("查看选题","topic-focus",topic.id,"ghost"):s.step===3?(s.draft?btn("查看正文","show-script","","ghost"):btn("生成初稿","draft-generate","","ghost")):"";
  const edit=["录入素材","修改选题","修改段落"][s.step-1];
  const hint=["比如，帮我从这次经历里找一个值得讲的冲突","写下新方向，点「重新挖掘」。想讨论当前选题，点「发送」。","直接写下新细节，点「生成成稿」。Enter 生成，Shift + Enter 换行"][s.step-1];
  const allowEdit=s.step===1||s.step===2&&topic||s.step===3&&s.draft;
  const editing=composingTask&&allowEdit;
  const switches=btn("自由讨论","intent","chat",editing?"ghost":"active")+(allowEdit?btn(edit,"intent","edit",editing?"active":"ghost"):"");
  return `<div class="intent-bar"><div class="row">${switches}</div><div class="row intent-target"><small title="${esc(topic?.title||"")}">${esc(topic?cut(topic.title,20):chosenSources().length+" 条素材")}</small>${nextAction}</div></div>`+
    (editing?original:`<form id="discussion-form">${createInput("discussion-text",hint,createKey("discuss"))}
      ${s.step===3?`<div class="composer-actions draft-actions">${btn("仅讨论","discuss","","ghost","",!!writingTopic)}<button class="btn primary" type="submit" data-feature="F39" ${writingTopic?"disabled":""}>${icon("sparkles")}${writingTopic?"正在生成…":"生成成稿"}</button></div>`:`<div class="composer-actions"><div class="row">${s.step===1?btn("导入文件","file","material","ghost","F18")+btn("存为素材","quick-material","","ghost","F17"):s.step===2?btn("关联热点","hot-config","","ghost","F30")+btn("重新挖掘","generate","","ghost","F29"):draftCta()}</div>
      <button class="btn primary" type="submit">${icon("send")}发送</button></div>`}</form>`);
}
async function discuss(retryId=""){
  if(currentJob)return tell("正在回复，输入的文字会保留。");
  const log=s.discussion, stage=stageName(), topic=focusedTopic();
  const request=retryId?get(log,retryId)?.request:val("discussion-text");
  if(!request)return tell("先写下你想讨论的问题。");
  if(!retryId&&s.step<=2&&selectedMats().length&&/(换一批|再来一批|重新挖掘|(?:生成|挖掘|重做|再找|再出|重选).{0,12}选题)/.test(request))return invokeAction("generate");
  const history=log.filter(m=>!m.failed).slice(-8).map(({from,text,stage})=>({from,text,stage}));
  if(!retryId){
    log.push({from:"我",id:uid(),stage,text:request,topicId:topic?.id,includeInDraft:false});
    if(stage==="口播"&&s.draft)s.draft.checked=false;
    clearComposer("discuss");
  }else log.splice(log.findIndex(m=>m.id===retryId),1);
  update();
  focusComposer();
  try{
    const response=await modelAction("正在推敲你的问题","discuss",{stage,request,workspace:workspace(),materials:chosenSources(),history,
      angles:s.step===2?s.topics.map(({title,angle})=>({title,angle})):[],topic:topic?{title:topic.title,angle:topic.angle,evidenceNote:topic.evidenceNote}:null,draft:s.step===3?s.draft?.text:""});
    log.push({id:uid(),from:"创作助手",stage,text:response.result.text,generator:runLabel(response),failed:!!response.fallbackReason,request});
  }catch(error){log.push({id:uid(),from:"创作助手",stage,text:error.message,failed:true,request});}
  if(log===s.discussion)update();else tell("创作任务已切换，本次回复未写入新任务。");
}
function focusComposer(){
  const stream=view.querySelector("[data-conversation-stream]");
  if(stream)stream.scrollTop=stream.scrollHeight;
  view.querySelector(".composer-field")?.focus({preventScroll:true});
}
function creationLayout(asideTitle:string, stream:string, composer:string, aside:string, footer="",after=""){
  return `${conversationSwitch("create",asideTitle)}<div class="conversation-layout creative-conversation" data-pane="${conversationPane("create")}">
    <section class="conversation-main" aria-label="创作对话">
      <header class="conversation-header"><div><h1>创作对话</h1><p>${esc(workspace().channel)} · ${esc(workspace().name)}</p></div>${creationProgress()}</header>
      <div class="conversation-stream" data-conversation-stream tabindex="0" aria-label="本轮创作记录"><div class="conversation-thread">${stream}<div class="stage-response"></div>${discussionLog()}${after}${dialogueStatus()}</div></div>
      <div class="conversation-composer">${composeArea(composer)}</div>
    </section>
    <aside class="conversation-aside" aria-label="${esc(asideTitle)}"><header class="aside-header"><div class="aside-workspace">${workspacePicker()}${btn("设置","workspace-edit",workspace().id,"ghost","F03")}</div><h2>${esc(asideTitle)}</h2></header>
      <div class="aside-body" data-conversation-aside>${aside}</div>${footer?`<footer class="aside-footer">${footer}</footer>`:""}
    </aside></div>`;
}
function growField(field){
  field.style.height="auto";field.style.height=Math.min(130,field.scrollHeight+2)+"px";
  field.title="Enter 发送，Shift + Enter 换行";
}
function createInput(id:string,placeholder:string,key:string,value="",max=4000){
  return `<textarea id="${id}" class="composer-field" data-composer-key="${esc(key)}" rows="2" maxlength="${max}" aria-label="${esc(placeholder)}" placeholder="${esc(placeholder)}">${esc(composerDrafts.get(key)??value)}</textarea>`;
}
const createKey=(field:string,entity="")=>`create:${s.workspaceId}:${field}:${entity}`;
function clearComposer(field:string,entity=""){composerDrafts.delete(createKey(field,entity));}
function chosenSources(){
  return (s.step===3?s.chosen?.materialIds?.map(id=>get(s.materials,id))||[]:selectedMats()).filter(m=>m?.status==="active"&&m.usage!=="提炼");
}
function materialDialogue(expanded=false){
  const materials=chosenSources();
  return materials.slice(0,6).map(m=>dialogue("你",`<p class="wrap-text">${esc(expanded?cut(m.text,520):m.title)}</p>${expanded&&m.text.length>520?btn("查看全文","material-view",m.id,"ghost","F20"):""}`,true)).join("")+(materials.length>6?reply(`其余 ${materials.length-6} 条可在素材栏查看。`):"");
}
function materialStep(){
  const chosen=selectedMats();
  const eligible=s.materials.filter(row=>row.status==="active"&&row.usage!=="提炼");
  const theme=s.mode==="theme";
  const prompt=theme?"你想讲哪个主题？我会在素材库里找可能相关的记录，选入后才能用于出题。":"今天想讲什么？可以先跟我聊聊，或把一段经历存为素材，再一起挑选题。";
  const mode=`<div class="composer-actions"><div class="tabs">${btn("记录素材","mode","material",theme?"ghost":"active","F27")}${btn("按主题找","mode","theme",theme?"active":"ghost","F28")}</div><div class="row">${btn("导入文件","file","material","ghost","F18")}<button class="btn primary" type="submit" data-feature="${theme?"F28":"F17"}">${icon("send")}${theme?"查找素材":"添加素材"}</button></div></div>`;
  const opening=!theme&&!chosen.length&&!s.discussion.length?
    `<div class="welcome"><span class="welcome-mark">${icon("audio-lines")}</span><h2>今天，想讲点什么？</h2>
    <p>从一件小事开始。聊到值得分享的细节，再存为素材。</p>
    <div class="row">${btn("帮我挖掘一段经历","starter","story","ghost")}${btn("从已有素材开始","starter","source","ghost")}${btn("导入文件","file","material","ghost")}</div></div>`:reply(prompt);
  const stream=opening+materialDialogue(true)+(chosen.length?dialogue("创作助手",`<p>本轮已选 ${chosen.length} 条素材。可以继续补充，或者用这些记录生成候选选题。</p>${btn("生成候选选题","generate","","primary","F29")}`):"");
  const right=eligible.map(mat=>`<div class="aside-row"><div><strong>${esc(mat.title)}</strong><p>${esc(cut(mat.text,68))}</p></div><div class="row">${btn("原文","material-view",mat.id,"ghost","F20")}${btn(s.picked.includes(mat.id)?"已选":"选入","pick",mat.id,s.picked.includes(mat.id)?"active":"ghost","F23")}</div></div>`).join("");
  return creationLayout("素材",stream,`<form id="creation-composer">${createInput(theme?"brief":"quickMaterial",theme?"输入想讲的主题":"说说发生了什么，当时你怎么处理的",createKey(theme?"brief":"material"),theme?s.brief:"")}${mode}</form>`,`<p class="aside-caption">已选 ${chosen.length} 条 · 可引用的创作素材</p>${right||`<p class="aside-empty">添加素材后，可以在这里选择本轮要用的记录。</p>${btn("载入 Autoresearch 演示","load-demo","","","F71")}`}`,btn("打开素材库","go","materials","ghost","F19"));
}
function topicStep(){
  const filter=s.sourceFilter;
  const rows=s.topics.filter(row=>filter==="全部"||row.source===filter);
  const selected=get(rows,s.focus)||rows[0];
  const compared=comparedTopics();
  const result=rows.length?dialogue("选题编辑",`
    <p>共 ${rows.length} 个角度 · 点标题看立意和原文，选两三条可并排比较。</p>
    ${rows[0].discovery?.direction?line("本轮方向",rows[0].discovery.direction):""}
    ${rows[0].discovery?.warning?line("评审提示",rows[0].discovery.warning):""}
    <ol class="idea-lines">${rows.map(t=>{
      const checked=compared.some(row=>row.id===t.id);
      return `<li data-selected="${selected?.id===t.id}"><div class="row between"><small>${t.pick?`<b>${esc(t.pick)}</b> · `:""}${esc(t.group)}${t.hotUrl?" · 热点关联":""}${t.status==="已确认"?" · 已采用":""}${t.curated?" · 已编辑":t.kept?" · 深挖原题":""}</small>${btn(checked?"取消对比":"对比","topic-shortlist",t.id,checked?"active":"ghost","F81")}</div><button type="button" data-feature="F33" data-action="topic-focus" data-id="${esc(t.id)}" aria-pressed="${selected?.id===t.id}"><strong>${esc(t.title)}</strong><span>${esc(t.angle||t.reason)}</span></button></li>`;
    }).join("")}</ol>`):reply("没有符合筛选的选题。切换到全部，或为这批素材关联热点。");
  const revision=selected?.rewriteRequest?dialogue("你",`<p>${esc(selected.rewriteRequest)}</p>`,true)+reply(`已调整为「${selected.title}」。新的角度和证据可以在选题栏核对。`):"";
  const compare=compared.length?btn(`并排比较 (${compared.length})`,"topic-compare","","","F81",compared.length<2):"";
  const composer=`<form id="creation-composer">${createInput("topic-message",selected?"想怎么改这个选题？":"生成候选后，可对选中的选题提出修改",createKey("topic",selected?.id))}<div class="composer-actions"><div class="row">${btn("补充素材","step","1","ghost","F26")}${btn("重跑选题","generate","","ghost","F29")}${btn("关联热点","hot-config","","ghost","F30")}</div><button class="btn primary" type="submit" data-feature="F36"${selected?"":" disabled"}>${icon("send")}发送改动</button></div></form>`;
  const aside=`<div class="aside-tabs">${["全部","素材驱动","热点关联"].map(key=>btn(key,"source-filter",key,filter===key?"active":"ghost","F32")).join("")}${compare}</div>${selected?renderTopicDetail(selected):""}`;
  const apply=selected?btn("采用这个角度","topic-confirm",selected.id,"primary","F37",!topicEvidence(selected).anchors.length)+btn("沿此深挖","topic-deepen",selected.id,"ghost"):"";
  return creationLayout("选题",materialDialogue()+result+revision,composer,aside,apply);
}
function renderTopicDetail(topic){
  const plan=topicPlan(topic), context=topicEvidence(topic);
  const original=topic.quote&&topic.materialIds.map(id=>get(s.materials,id)).find(m=>m?.status==="active"&&m.usage!=="提炼"&&m.text?.includes(topic.quote));
  const preview=original?{title:original.title,quote:topic.quote}:context.proof[0]||context.anchors[0];
  const quote=preview?`<blockquote class="source-quote">${esc(cut(preview.quote,145))}<cite>${esc(preview.title)}</cite></blockquote>`:empty("关联素材目前不可用，请重新选择。");
  return `<section class="topic-inspector aside-inspector"><div class="row between"><h3>选题简报</h3>${topic.status==="已确认"?tag("已确认"):""}</div>
    <div><h4>${esc(topic.title)}</h4>
    ${topic.hook?line("第一句怎么讲",topic.hook):""}
    ${line("核心立意",topic.angle||topic.reason)}
    ${topic.reason!==topic.angle?line("为什么值得讲",topic.reason):""}
    ${topic.ipFit?line("你的 IP 切口",topic.ipFit):""}
    ${topic.editor?line("编辑判断",topic.editor)+line("发布后观察",topic.experiment):""}
    ${topic.discovery?`<details class="discovery"><summary>${topic.scores?"查看七维评审与来源":"查看选题来源"}</summary>
    ${topic.scores?Object.entries(topic.scores).map(([name,value])=>`<div><span>${esc(name)}</span><meter min="0" max="5" value="${Number(value)}"></meter>${Number(value)}/5</div>`).join("")+"<p>模型等权评估，优先讲取总分最高项，试新方向取其他议题中总分最高项。评分不代表播放量。</p>":""}
    <p>${esc(topic.generator)} · cheat-on-content ${esc(topic.discovery.revision)} · 选题 v${esc(topic.discovery.version)}</p>
    <p>参考 ${topic.discovery.memories} 条已发布记忆 · 排重参考 ${topic.discovery.published} 个已发标题 · ${topic.discovery.planned?"策划 "+topic.discovery.planned+" 个议题，":""}生成 ${topic.discovery.generated} 条，筛后保留 ${topic.discovery.retained} 条。</p>
    <p>${topic.discovery.reviewed?"已独立评审，检查重复论点和缺乏依据的断言。":"本轮没有完整评审。"}${topic.curated?"手改后原评分已移除。":""}</p></details>`:""}
    ${line("观众收获",plan.promise)}
    ${line("受众与发布背景",`${topic.audience} · ${workspace().channel} · ${workspace().direction}`)}
    ${line("可用口播结构",plan.beats)}
    ${quote}<div class="row vspace">${btn("核对素材原文","topic-evidence",topic.id,"ghost","F34")}${topic.hotRef?btn("查看公开来源","topic-hot",topic.id,"ghost","F31"):""}</div>
    <div class="note ${context.covered?"":"warn"} vspace"><strong>${topic.evidenceNote?"已补证据":context.covered?"已有相关关键片段":"开讲前核对"}</strong><p>${esc(topic.evidenceNote||topic.gap||"核对表达是否准确")}</p></div>
    ${topic.decision?.reason?line("采用理由",topic.decision.reason):""}
    </div><div class="row vspace">${btn("编辑简报","topic-edit",topic.id,"ghost","F35")}${btn("换个讲法","topic-rewrite",topic.id,"ghost","F36")}</div></section>`;
}
const draftDurations = [
  {seconds:35,label:"30–45 秒"},
  {seconds:75,label:"60–90 秒"},
  {seconds:105,label:"90–120 秒"}
];
const draftDuration = (topic=s.chosen) => draftDurations.find(option=>option.seconds===topic?.draftDuration)?.seconds ?? 75;
const draftDurationLabel = seconds => draftDurations.find(option=>option.seconds===seconds)?.label ?? "";
const detailQuestions = [
  "当时的场景是什么？你原本预期什么，实际看到了什么？",
  "你先做了哪一步？发生变化后，你又采取了什么具体行动？",
  "哪条记录、对照结果或亲眼观察支撑你的判断？"
];
function draftMaterialExcerpt(value){
  if(typeof value!=="string")return "";
  if(value.length<=3000)return value;
  return value.slice(0,2000).trimEnd()+"\n［中段省略］\n"+value.slice(-980).trimStart();
}
function draftMissing(value){
  return Array.isArray(value)?[...new Set(value.filter(item=>typeof item==="string").map(item=>item.trim()).filter(Boolean))].slice(0,5):[];
}
function draftEvidenceList(items){
  return `<ul>${items.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;
}
let writingTopic=null;
const draftMessages=new WeakMap();
function authorTurns(){
  if(!s.chosen)return [];
  return s.discussion.filter(m=>m.from==="我"&&m.stage==="口播"&&
    (m.topicId===s.chosen.id||(!m.topicId&&!s.savedDrafts?.length)));
}
function selectedTurns(){
  return authorTurns().filter(m=>m.includeInDraft!==false);
}
function hasBlanks(text){
  return /[\[【（(]\s*待(?:补充|填写|核实|完善)|待补充[：:]/.test(text||"");
}
function staleDraft(){
  const d=s.draft;
  return !!d&&((d.evidenceNote||"")!==(s.chosen?.evidenceNote||"")||
    JSON.stringify(d.turnIds||[])!==JSON.stringify(selectedTurns().map(m=>m.id)));
}
function draftBlocker(){
  if(writingTopic===s.chosen)return "正在写成稿，完成后将自动打开新版。";
  if(staleDraft())return "补充内容有变化，点击「生成成稿」写入新版。";
  if(!s.draft?.text?.trim())return "先生成或填写正文。";
  if(hasBlanks(s.draft.text))return "正文还有待补占位，请生成成稿或手动补齐。";
  if(s.draft.mode==="evidence-outline")return "当前是简稿，点击「生成成稿」展开为可直接朗读的正文。";
  return "";
}
function draftCta(){
  const working=writingTopic===s.chosen;
  const label=working?"正在生成…":(!s.draft||staleDraft()||s.draft.mode==="evidence-outline")?"生成成稿":"重新生成成稿";
  return btn(label,"draft-generate","","primary","F39",working||!s.chosen);
}
function syncDraftControls(){
  if(page!=="create"||s.step!==3||!s.draft)return;
  const block=draftBlocker(),d=s.draft;
  const check=view.querySelector('[data-change="fact"]');
  if(check){check.disabled=!!block;check.checked=!block&&!!d.checked;}
  const final=view.querySelector('[data-action="finalize"]');
  if(final)final.disabled=!!block||!d.checked;
  const note=view.querySelector("#draft-check");
  if(note)note.textContent=block||(d.checked?"核对完成，可以定稿入作品池。":"通读正文，核对数字和原话后勾选下方确认。");
  const state=view.querySelector("#draft-state");
  if(state)state.textContent=(d.mode==="evidence-outline"?"简稿":d.mode==="complete"?"口播成稿":"编辑稿")+" v"+d.current+" · "+d.text.replace(/\s/g,"").length+" 字 · "+(block?"待处理":d.checked?"已核对":"待核对");
}
function revealDraft(){
  if(page!=="create"||s.step!==3)return;
  showConversationPane("create","aside");
  const aside=view.querySelector("[data-conversation-aside]");
  if(aside)aside.scrollTop=0;
  const body=view.querySelector("#script-text");
  if(body){body.scrollTop=0;body.setSelectionRange(0,0);enter(body,0,5,250)}
}
function rememberEvidence(next){
  const t=s.chosen;
  t.evidenceNote=next;
  const item=get(s.topics,t.id);
  if(item)item.evidenceNote=next;
  if(s.draft)s.draft.checked=false;
}
function addDraftInput(){
  const text=val("discussion-text");
  if(!text)return;
  if(!authorTurns().some(m=>m.text===text&&m.includeInDraft!==false)){
    s.discussion.push({id:uid(),from:"我",stage:"口播",topicId:s.chosen.id,text,includeInDraft:true});
  }
  clearComposer("discuss");
  if(s.draft)s.draft.checked=false;
}
function scriptStep(){
  if(currentAnnotation()&&annotation.text!==s.draft.text)annotation=null;
  const d=s.draft;
  const chosen=s.chosen;
  const available=styleSkill().filter(r=>r.scope==="口播"||r.scope==="通用"||r.scope===workspace().name);
  const src=chosen?.materialIds?.map(id=>get(s.materials,id)?.title||"素材已移除").join("、");

  const duration=draftDuration(chosen);
  const durationChoices=draftDurations.map(option=>`<option value="${option.seconds}"${duration===option.seconds?" selected":""}>${option.label}</option>`).join("");
  const turns=authorTurns(), count=selectedTurns().length;
  const working=writingTopic===chosen;
  const error=draftMessages.get(chosen);
  const incomplete=d?.mode==="evidence-outline"||hasBlanks(d?.text);
  const pending=staleDraft();
  const regen=draftCta();
  const status=working?"正在调用模型，成功后自动打开新版本。":error?error:pending?"新细节还没写入正文，生成后会自动保留旧版。":incomplete?"这是旧简稿。点击生成成稿，替换待补内容。":d?"已生成口播成稿 v"+d.current+"，请通读后核对事实。":"生成后，正文会显示在这里。";
  const sources=turns.length?`<details class="draft-sources"><summary>已选 ${count} / ${turns.length} 条本人补充 · 查看与调整</summary>
    ${turns.map(m=>`<label><input type="checkbox" data-change="draft-source" data-id="${esc(m.id)}" ${m.includeInDraft!==false?"checked":""} ${working?"disabled":""}><span>${esc(m.text)}</span></label>`).join("")}</details>`:"";
  const settings=`<div class="draft-command"><div class="row between"><select aria-label="口播目标时长" data-change="draft-duration" ${working?"disabled":""}>${durationChoices}</select>${regen}</div>
    <div role="status" class="draft-progress${working?" busy":error?" problem":""}">${esc(status)}</div>
    ${sources}<div class="row between"><small>素材 ${chosenSources().length} 条${chosen?.evidenceNote?" · 已另补细节":""}</small>${btn("编辑补充细节","draft-evidence","","ghost","",working)}</div></div>`;
  const editor=d?`<div class="draft-meta"><label id="draft-state" for="script-text"></label><div class="row">${btn("阅读全文","read-script","","ghost")}${btn("版本记录","draft-history","","ghost","F42")}</div></div>
    <div class="draft-field"><textarea class="editor conversation-editor" id="script-text" data-feature="F40" aria-label="口播正文" spellcheck="false">${esc(d.text)}</textarea><div class="draft-highlight" aria-hidden="true" hidden></div><button type="button" class="selection-pop" data-action="annotate" data-feature="F41" hidden>${icon("sparkles")}添加批注</button></div>
    ${currentAnnotation()?annotationForm(currentAnnotation()):'<div class="annotation-tip">选中文字即可批注 · Ctrl + Enter</div>'}
    <small class="draft-origin">${esc(d.generator||"手动编辑")} · 目标 ${esc(draftDurationLabel(d.duration||duration))}${d.lengthNotice?" · "+esc(d.lengthNotice):""}</small>`:"";
  const check=d?`<div class="draft-confirm"><p id="draft-check"></p><div class="row between"><label><input type="checkbox" data-change="fact" data-feature="F43"> 已核对事实</label>${btn("定稿入作品池","finalize","","primary","F44",true)}</div></div>`:"";
  const prompts=!d&&!turns.length&&!chosen?.evidenceNote?`<div class="draft-hints">想让成稿更具体？可以先在对话框补充${draftEvidenceList(detailQuestions)}</div>`:"";
  const basis=`<details class="aside-inspector"><summary>选题与创作依据</summary>${line("已确认选题",chosen?.title||"尚未选题")}${chosen?.decision?.reason?line("采用理由",chosen.decision.reason):""}${line("素材",src||"未选择")}${line("叙述顺序",chosen?topicPlan(chosen).beats:"未选择")}${line(d?"稿件应用的 IP":"当前 IP Skill",d?`v${d.ipVersion} · ${d.voice}`:available.length?`v${s.ipVersion} · ${available.map(x=>x.text).join("、")}`:"暂无适用的确认记忆")}${d?line("起草规则",d.skill):""}${btn("查看 IP Skill","go","profile","ghost","F38")}</details>`;
  const decision=chosen?dialogue("你",`<p>采用「${esc(chosen.title)}」</p>${chosen.decision?.reason?`<p>${esc(chosen.decision.reason)}</p>`:""}`,true):"";
  const response=dialogue("创作助手",`<p>${esc(status)}</p>${d&&!pending&&!incomplete?btn("阅读全文 · v"+d.current,"read-script","","ghost","F40"):regen}`);
  const activity=s.threads.map(m=>dialogue(m.from,`<p>${esc(m.text)}</p>`,m.from==="我")).join("");
  const editorTools=d?`<div class="row draft-utilities">${btn("保存版本","draft-save","","ghost","F42",working)}${btn("复制正文","copy-script","","ghost","F45")}</div>${check}`:btn("版本记录","draft-history","","ghost","F42",!(s.savedDrafts||[]).length);
  const composer=d?`<form id="creation-composer">${createInput("revision-text","例如：把开头压成一句，先讲我发现的偏差",createKey("revision",d.id))}<div class="composer-actions">${select("recipe",["拆分长句","删去口头赘词","保留原文，手动改"],"拆分长句",'id="revision-recipe" aria-label="改动方式"')}<button class="btn primary" type="submit" data-feature="F41">${icon("send")}选段并预览</button></div></form>`:`<div class="composer-actions">${btn("返回选题","step","2","ghost","F26")}<span class="muted tiny">初稿生成后，可发消息修改指定段落。</span></div>`;
  return creationLayout("口播稿",materialDialogue()+decision+activity,composer,settings+editor+prompts+basis,editorTools,response);
}
const interviewAxes={
  "表达习惯":{short:"表达方式",signals:/表达|开头|先讲|用词|原话|语气|解释/},
  "判断方式":{short:"判断与决策",signals:/先|判断|排查|核对|改变|对比|验证/},
  "能力案例":{short:"能力与案例",signals:/负责|完成|上线|复盘|结果|转化|优化/},
  "公开边界":{short:"公开边界",signals:/可以|不能|不要|禁止|需|隐私|脱敏/},
  "品牌价值":{short:"品牌承诺",signals:/客户|服务|承诺|坚持|交付|负责/}
};
const profileAxes=()=>["表达习惯","判断方式","能力案例","公开边界",...(s.account.type==="公司"?["品牌价值"]:[])];
const profileAxis=()=>profileAxes().includes(s.profileAxis)?s.profileAxis:s.account.type==="公司"?"品牌价值":"判断方式";
const profileRecords=()=>s.materials.filter(m=>m.status==="active"&&m.usage!=="创作");
const selectedProfileRecord=()=>get(profileRecords(),s.profileInput);
function profileReplies(){
  return s.chat.filter(m=>m.from==="我"&&(m.sourceId||"")===(s.profileInput||"")&&(!m.axis||m.axis===profileAxis()));
}
function profileEvidenceOptions(){
  const record=selectedProfileRecord();
  if(s.profileInput&&!record)return [];
  const fragments=[];
  for(const reply of profileReplies()) fragments.push({id:reply.id||"",kind:"访谈",title:`${interviewAxes[profileAxis()].short} · 本人回答`,text:reply.text});
  if(record)fragments.push({id:record.id,kind:"素材",title:record.title,text:record.text});
  const snippets=fragments.flatMap(fragment=>fragment.text.split(/(?<=[。！？\n])|(?<=\r)/).map(text=>text.trim()).filter(Boolean).map(text=>({...fragment,text:cut(text,320)})));
  return [...new Map(snippets.map(snippet=>[snippet.text,snippet])).values()].sort((a,b)=>Number(interviewAxes[profileAxis()].signals.test(b.text))-Number(interviewAxes[profileAxis()].signals.test(a.text))).slice(0,12);
}
const isStarter=m=>m.from!=="我"&&(!m.generator||["按维度引导","资料导入"].includes(m.generator));
function interviewLog(axis,sourceId){
  const log=s.chat.filter(m=>(m.sourceId||"")===sourceId&&(!m.axis||m.axis===axis));
  return log.filter((m,i)=>!isStarter(m)||log[i+1]?.from==="我");
}
async function nextInterviewQuestion(changeAngle=false){
  if(currentJob)return tell("正在生成回复，请稍候。");
  const axis=profileAxis(),sourceId=s.profileInput||"",chat=s.chat;
  const history=interviewLog(axis,sourceId).filter(m=>!m.failed).slice(-8);
  const skill=activeSkill("提炼"),record=selectedProfileRecord();
  if(sourceId&&!record)return tell("请重新选择访谈资料。");
  try{
    if(!skill)throw Error("提炼 Skill 已停用，请在设置中启用。");
    const traits=s.activeMemory.filter(m=>m.scope==="通用"&&m.type!=="公开边界").sort((a,b)=>Number(b.type===axis)-Number(a.type===axis)).map(m=>m.text).slice(0,6);
    const response=await modelAction("正在读你的回答…","interview",{axis,account:s.account,record,history,changeAngle,traits,activeSkill:skill});
    const question=need(response.result.question,"模型没有返回访谈内容。");
    if(chat!==s.chat)return;
    chat.push({id:uid(),from:"访谈引导",axis,sourceId,text:question,generator:runLabel(response)+" · 女娲 v"+skill.version});
  }catch(error){
    if(chat!==s.chat)return;
    chat.push({id:uid(),from:"系统",axis,sourceId,text:error.message,failed:true,generator:"未生成"});
  }
  update();
  if(page==="profile"&&sourceId===(s.profileInput||"")&&axis===profileAxis()){
    const log=view.querySelector(".chatlog");if(log)log.scrollTop=log.scrollHeight;
  }
}
function interviewAfterImport(){
  if(followUp)setTimeout(()=>{if(page==="profile"&&followUp)void nextInterviewQuestion()},0);
}
async function openMemoryProposal(snippets, index=0){
  const type=profileAxis();
  const quote=snippets[index]||snippets[0];
  if(!quote)return;
  const scope=type==="公开边界"?"仅提炼":"通用";
  const response=await modelAction("正在提炼候选记忆","extract",{axis:type,account:s.account,quote:quote.text,source:quote.title,scope,activeSkill:activeSkill("提炼")});
  const suggested=need(response.result.text,"模型未返回可审阅的条目。");
  const options=snippets.map((snippet,n)=>`<option value="${n}"${index===n?" selected":""}>${esc(`${snippet.kind} · ${cut(snippet.text,100)}`)}</option>`).join("");
  modal("提炼候选预览",line("维度",type)+labeled("引用原话",`<select data-feature="F78" name="quote">${options}</select>`)+
    btn("按所选原话重提炼","profile-reextract","","","F78")+
    labeled("写成一条可复用记忆",textArea("text",suggested,'required maxlength="600" rows="4"'))+
    labeled("适用范围",select("scope",["通用","口播","仅提炼",...s.workspaces.map(w=>w.name)],scope))+
    line("生成方式",runLabel(response)),"加入审阅队列",f=>{
      const chosen=snippets[Number(f.quote)]||snippets[0];
      if(s.memory.some(m=>m.type===type&&m.evidence===chosen.text))throw Error("这句原话已有同维度的记忆，可到审阅队列更新原条目。");
      if(chosen!==quote&&f.text===suggested)throw Error("原话已经切换，请按该原话重提炼，或自行更新条目。");
      const text=need(f.text,"请填写候选记忆。");
      s.memory.unshift({id:uid(),type,text,evidence:chosen.text,evidenceRef:chosen,scope:f.scope,state:"候选",generator:runLabel(response)});
      s.memoryFilter="待核实";
      profileAsideTab="memory";
      showConversationPane("profile","aside");
      tell("已加入审阅队列。");
    });
  currentMemorySnippets=snippets;
}
let currentMemorySnippets=[];
const stagedMemory=()=>s.memory.filter(m=>m.state==="确认");
function memoryDiff(from,to){
  return [
    ...to.filter(row=>!get(from,row.id)).map(row=>({status:"新增",row})),
    ...to.filter(row=>{const prev=get(from,row.id);return prev&&["type","text","evidence","scope"].some(key=>prev[key]!==row[key]);}).map(row=>({status:"修改",row,prev:get(from,row.id)})),
    ...from.filter(row=>!get(to,row.id)).map(row=>({status:"移除",row}))
  ];
}
function memoryDiffRows(rows){
  return rows.map(({status,row,prev})=>`<div class="memory memory-row"><div class="row between"><strong>${esc(row.type)} · ${esc(row.scope)}</strong>${tag(status,status==="移除"?"warn":"neutral")}</div>${prev?`<p class="muted">原版：${esc(prev.text)}</p>`:""}<p>${esc(row.text)}</p>${prev&&prev.evidence!==row.evidence?`<p class="tiny muted">依据更新：${esc(row.evidence)}</p>`:""}</div>`).join("")||empty("两份记忆的内容一致。");
}
let profileAsideTab="memory";
const profileCompositionKey=()=>`profile:${JSON.stringify([profileAxis(),s.profileInput||""])}`;

function profileDialogue(message){
  if(isStarter(message))return dialogue("历史引导 · 预设问题",`<p>${esc(message.text)}</p>`);
  if(message.failed)return dialogue("访谈提醒",`<p>${esc(message.text)}</p>${btn("重试","profile-retry","","ghost")}`);
  const user=message.from==="我";
  return dialogue(user?"我":"IP 访谈助手",`<p class="wrap-text">${esc(message.text)}</p>${user&&message.id?btn("从这条提炼","profile-turn",message.id,"ghost"):""}${!user&&message.generator?`<small>${esc(message.generator)}</small>`:""}`,user);
}

function profileMemoryAside(){
  const status=s.memoryFilter||"待核实";
  const filters=["待核实","已确认","已停用","全部"];
  const match=(m,filter)=>filter==="全部"||(filter==="待核实"&&["候选","自述"].includes(m.state))||(filter==="已确认"&&m.state==="确认")||(filter==="已停用"&&m.state==="停用");
  const notes=s.memory.filter(m=>match(m,status)).map(m=>{
    const current=get(s.activeMemory,m.id);
    const needsReview=["候选","自述"].includes(m.state);
    return `<article class="aside-row"><div><div class="row between"><span class="tiny muted">${esc(m.type)} · ${esc(m.scope)}</span>${tag(current&&m.state==="确认"?"已在生效版本":m.state,needsReview?"warn":"neutral")}</div><p><strong>${esc(m.text)}</strong></p>${m.evidenceRef?.title?`<p class="tiny muted">${esc(m.evidenceRef.title)}</p>`:""}<div class="row">${btn(needsReview?"审阅证据":"查看证据","memory-evidence",m.id,"ghost","F11")}${btn("编辑","memory-edit",m.id,"ghost","F13")}${btn(m.state==="停用"?"恢复":"停用","memory-toggle",m.id,"ghost","F14")}${btn("删除","memory-delete",m.id,"ghost","F15")}</div></div></article>`;
  }).join("");
  return {
    body:`<p class="aside-caption">确认后，在「版本」中发布即可用于创作。</p><div class="tabs ip-filters" aria-label="记忆状态">${filters.map(filter=>btn(`${filter} ${s.memory.filter(m=>match(m,filter)).length}`,"memory-filter",filter,status===filter?"active":"ghost")).join("")}</div>${notes||`<p class="aside-row muted">此分类暂无记忆。可以从访谈中提炼候选，或手动新增。</p>`}`,
    footer:btn("新增记忆","memory-edit","","","F12")
  };
}

function profileSourceAside(context){
  const records=[{id:"",title:"本轮访谈回答",source:"当前对话"},...profileRecords()];
  const sources=records.map(record=>{
    const selected=(s.profileInput||"")===record.id;
    return `<div class="aside-row"><div><strong>${esc(record.title)}</strong><p class="tiny muted">${esc(record.source||"已导入资料")}</p>${selected&&record.text?`<p class="wrap-text">${esc(cut(record.text,280))}</p>`:""}</div>${selected?tag("使用中"):btn("用作访谈依据","profile-use",record.id,"ghost","F07")}</div>`;
  }).join("");
  return {
    body:(s.profileInput&&!context?`<p class="aside-row muted">原资料已归档或更改用途，请改用本轮回答或其他资料。</p>`:"")+sources,
    footer:btn("导入聊天","file","profile","","F07")+btn("记录完整事件","profile-event","","","F08")
  };
}

let observationRun=null;
async function maybeObserve(){
  const skill=activeSkill("提炼");
  if(!s.observeEnabled||observationRun||!skill||!followUp)return;
  const chat=s.chat;
  const ids=new Set(chat.filter(m=>m.observe&&m.from==="我"&&m.axis!=="公开边界").map(m=>m.id));
  const records=portraitSources().filter(m=>ids.has(m.id)).slice(0,12).map(({id,event,text,from})=>({id,event,text:text.slice(0,2400),from}));
  if(new Set(records.map(m=>m.event)).size<2||records.filter(m=>!s.observed?.includes(m.id)).length<3)return;
  const token=uid();
  observationRun=token;
  try{
    const response=await runAI("portrait",{records,activeSkill:{name:skill.name,version:skill.version,template:skill.template}});
    if(observationRun!==token||chat!==s.chat||!s.observeEnabled)return;
    const fresh=response.result.findings.filter(f=>findingAvailable(f)&&!(s.findings||[]).some(old=>old.rule===f.rule));
    s.observed=records.map(r=>r.id);
    s.findings=[...fresh.map(f=>({...f,id:uid(),generator:runLabel(response),automatic:true})),...(s.findings||[])].slice(0,40);
    s.observeStatus=fresh.length?"本轮发现 "+fresh.length+" 条线索，请核对经历是否独立。":"本轮暂无新线索。";
    if(fresh.length&&page==="profile")tell("发现新的行为线索，去「发现」核对原话。");
  }catch(error){
    if(observationRun!==token||chat!==s.chat)return;
    s.observeStatus="自动分析未完成，可手动选择经历重试。";
  }finally{
    if(observationRun===token){
      observationRun=null;
      if(chat===s.chat){persist();if(page==="profile"&&!dialog.open)render()}
    }
  }
}
function toggleObservation(){
  if(s.observeEnabled){
    s.observeEnabled=false;observationRun=null;s.observeStatus="";
    update();return;
  }
  modal("自动发现行为线索","<p>开启后，每积累 3 条新的自动追问回答，将最近最多 12 条符合条件的本人回答发给当前模型分析。跨访谈维度，不含公开边界、只记录模式、开关关闭期间的回答或资料原文。</p><p>每轮增加一次模型调用。线索需本人核对，不会自动发布。</p>","开启自动发现",()=>{s.observeEnabled=true;s.observeStatus="等待新的访谈回答。"});
}

function portraitSources(){
  const valid=profileRecords();
  const answers=s.chat.filter(m=>m.from==="我"&&m.id&&m.axis!=="公开边界"&&(!m.sourceId||get(valid,m.sourceId))).reverse().map(m=>({
    id:m.id,event:m.sourceId||m.id,text:m.text,title:"访谈 · "+(m.axis||"本人回答"),from:"我"}));
  return [...answers,...valid.map(m=>({id:m.id,event:m.id,text:m.text,title:m.title,from:"我"}))];
}
const findingAvailable=f=>f.citations.every(c=>get(portraitSources(),c.id)?.text.includes(c.quote));
function portraitAside(){
  const sources=portraitSources(),list=(s.findings||[]).filter(f=>!f.dismissed);
  return {body:`<div class="portrait-intro"><strong>跨事件观察</strong><p>从不同经历里找重复的选择和例外。先核对原话，再决定是否写入记忆。</p>
    <small>${sources.length} 条可选记录 · ${list.length} 条观察</small><div>${btn(s.observeEnabled?"自动发现已开启 · 关闭":"开启自动发现","observe-toggle","","ghost")}</div>${s.observeEnabled?`<small>${esc(s.observeStatus||"每 3 条新回答分析一次")}</small>`:""}</div>`+
    list.map(f=>`<section class="portrait-observation"><small>${esc(f.kind)} · ${f.citations.length} 组证据${f.domains>1?" · 跨 "+f.domains+" 个领域":""} · ${f.conflict?"有反例":"待验证"}</small>
      <h3>${esc(f.rule)}</h3><p>${esc(f.limit)}</p>
      <details><summary>核对原话</summary>${f.citations.map(c=>`<blockquote>${esc(c.quote)}<cite>${esc(c.domain||"未标领域")} · ${esc(c.role)}</cite></blockquote>`).join("")}</details>
      <p>${esc(f.question)}</p><div class="row">${btn("继续验证","finding-ask",f.id,"ghost")}${btn("审阅入库","finding-save",f.id,"ghost","",!findingAvailable(f)||s.memory.some(m=>m.findingId===f.id))}${btn("忽略","finding-hide",f.id,"ghost")}</div></section>`).join("")+
      (list.length?"":'<p class="aside-empty">选两件亲身经历试试。例如，工作时推翻过一次判断，生活中是否也有类似的时刻？</p>'),
    footer:btn("选择经历并分析","portrait-start","","primary")+btn("补充事件","profile-event","","ghost")};
}
function openPortrait(){
  if(!activeSkill("提炼"))return tell("请先启用提炼 Skill。");
  const rows=portraitSources(),used=new Set();
  if(rows.length<2)return tell("先记录两件不同的经历，或导入本人资料。");
  const form=rows.map((m,i)=>{
    const group=m.event;
    if(!used.has(group))used.add(group);
    return `<div class="portrait-source"><label><input type="checkbox" name="include${i}"><strong>${esc(m.title)}</strong></label><p>${esc(cut(m.text,160))}</p>
       <div class="row">${input("event"+i,String([...used].indexOf(group)+1),'aria-label="事件编号" maxlength="40"')}${input("domain"+i,"",'aria-label="领域" placeholder="领域，如研发、生活" maxlength="40"')}</div></div>`;
  }).join("");
  modal("选择本人经历",'<p>勾选 2–12 条。相同经历请填写相同编号。仅选择你本人写的记录，避免把聊天对象的话算到你身上。</p><small>所选记录各取前 2400 字，发送至当前模型。领域选填。</small>'+form,"开始交叉分析",async f=>{
    const records=rows.flatMap((r,i)=>f["include"+i]?[{id:r.id,text:r.text.slice(0,2400),from:"我",event:f["event"+i].trim(),domain:f["domain"+i].trim()}]:[]);
    if(records.length>12||records.some(r=>!r.event)||new Set(records.map(r=>r.event)).size<2)throw Error("选择 2–12 条，至少包含两个不同的事件编号。");
    const runId=dialogId;
    dialog.querySelector("#dialog-error").textContent="正在逐条核对引用和反例…";
    const response=await modelAction("正在交叉分析","portrait",{records,activeSkill:activeSkill("提炼")});
    if(!dialog.open||dialogId!==runId)return false;
    const findings=response.result.findings.filter(findingAvailable);
    if(!findings.length)throw Error("没有找到至少两件经历共同支持且原话可核对的特质。可以换一组资料。");
    s.findings=[...findings.map(item=>({...item,id:uid(),generator:runLabel(response)})),...(s.findings||[]).filter(old=>!findings.some(n=>n.rule===old.rule))].slice(0,40);
    profileAsideTab="portrait";showConversationPane("profile","aside");
  });
}
function saveFinding(id){
  const item=get(s.findings,id);
  if(!item||!findingAvailable(item))return tell("部分来源已不可用，请重新分析。");
  const evidence=item.citations.map(c=>[c.domain,c.role,c.quote].filter(Boolean).join(" · ")).join("\n");
  modal("核对行为与边界",line("引用原话",evidence)+line("生成模型",item.generator)+labeled("行为规则",textArea("rule",item.rule,"required maxlength=300"))+labeled("适用边界或反例",textArea("limit",item.limit,"required maxlength=240"))+labeled("使用范围",select("scope",["仅提炼","通用","口播",...s.workspaces.map(w=>w.name)],"仅提炼"))+
    '<label><input type="checkbox" required> 我已核实是本人的不同经历，且保留了必要的限制条件</label>',"确认并存入记忆",f=>{
    if(!findingAvailable(item))throw Error("引用记录已变化。");
    s.memory.unshift({id:uid(),type:item.kind,text:need(f.rule,"请填写行为规则")+"（"+need(f.limit,"请保留适用边界")+"）",scope:f.scope,state:"确认",evidence,findingId:id,refs:item.citations,generator:item.generator});
    s.memoryFilter="已确认";profileAsideTab="memory";tell("已存入记忆。选择「版本」对照发布。");
  });
}
async function blindTest(){
  if(!await flushState())return tell("请先完成版本保存。");
  const version=s.ipVersion,workspaceId=s.workspaceId;
  modal("哪份回答更像我？",'<p>用一件没在访谈里讲过的新事测试。同一模型分别回答两次，其中一次会读取当前工作区已发布的人格规则。选完揭晓。</p>'+labeled("新情境",textArea("task","","required maxlength=800 placeholder='例如，项目马上上线，测试却有一例偶发失败，我会怎么处理？'")),"生成两份回答",async f=>{
    const round=dialogId;
    dialog.querySelector("#dialog-error").textContent="分两次生成中，答案顺序随机…";
    const response=await modelAction("正在进行盲测","voice_test",{task:need(f.task,"请输入问题"),workspace:workspaceId,version});
    if(!dialog.open||dialogId!==round)return false;
    const {answers,withProfile}=response.result;
    modal("哪份更像你？",line("测试情境",f.task)+line("A",answers[0])+line("B",answers[1])+labeled("你的选择",select("choice",["请选择","A","B","看不出差别","都不像"],"请选择"))+labeled("理由（可选）",textArea("why","")),"揭晓并保存",v=>{
      if(v.choice==="请选择")throw Error("先选一个答案。");
      const outcome=["A","B"].includes(v.choice)?(v.choice==="AB"[withProfile]?"选中人格版":"选中基础版"):v.choice;
      (s.voiceTests||=[]).unshift({date:datestr(),version,workspace:workspaceId,task:f.task,answers,withProfile,choice:v.choice,outcome,why:v.why,model:response.model});
      persist();render();dialog.close();
      modal("盲测揭晓",line("IP v"+version,"AB"[withProfile]+" 使用了人格 Skill，"+outcome+"。")+line("人格版",answers[withProfile])+line("基础版",answers[1-withProfile])+line("你的理由",v.why||"未填写"));
      return false;
    });
    return false;
  });
}
async function exportVoice(){
  if(!await flushState())return tell("请先完成版本保存。");
  const response=await fetch("/api/ai/profile-archive?workspace="+encodeURIComponent(s.workspaceId));
  if(!response.ok)throw Error((await response.json()).detail||"导出失败");
  const a=document.createElement("a");a.href=URL.createObjectURL(await response.blob());a.download="personal-voice-v"+s.ipVersion+".zip";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

function profileVersionAside(){
  const tests=(s.voiceTests||[]).filter(t=>t.workspace===s.workspaceId);
  const usable=styleSkill().some(m=>m.type!=="公开边界"&&["通用","口播",workspace().name].includes(m.scope));
  const validation=`<section class="portrait-observation"><h3>人格 Skill · ${esc(workspace().name)}</h3><p>发布后自动按范围编译。导出包含行为规则、表达习惯和盲测结果，不含访谈原文。</p><div class="row">${btn("开始盲测","voice-test","","","",!usable)}${btn("导出 Skill","voice-export","","ghost","",!usable)}</div>${tests.slice(0,6).map(t=>`<details><summary>v${t.version} · ${esc(t.outcome)} · ${esc(t.date)}</summary>${line("题目",t.task)+line("人格版",t.answers[t.withProfile])+line("基础版",t.answers[1-t.withProfile])+line("理由",t.why||"未填写")}</details>`).join("")}</section>`;

  const changes=memoryDiff(s.activeMemory,stagedMemory()).length;
  const history=s.ipHistory.slice(0,6).map((version,index)=>`<div class="aside-row row between"><div><strong>v${version.v}</strong><div class="tiny muted">${version.rows.length} 条记忆</div></div>${btn("对照并恢复","ip-restore",index,"ghost","F16")}</div>`).join("");
  return {
    body:validation+`<div class="aside-row"><div><strong>生效版本 v${s.ipVersion}</strong><p class="muted">${s.activeMemory.length} 条已发布记忆${changes?` · ${changes} 处改动待发布`:""}</p></div>${changes?tag("待发布","warn"):tag("已生效")}</div>${history||`<p class="aside-row muted">发布下一版后，这里会保留历史版本供对照。</p>`}`,
    footer:btn("对照发布变更","ip-publish","","primary","F79",!changes)+btn("查看版本记录","ip-history","","","F16")
  };
}

function profileView(){
  const context=selectedProfileRecord();
  const axis=profileAxis();
  const relevant=interviewLog(axis,s.profileInput||"");
  const pending=s.memory.filter(m=>m.state==="候选"||m.state==="自述").length;
  const unreviewed=(s.findings||[]).filter(f=>!f.dismissed&&!s.memory.some(m=>m.findingId===f.id)).length;
  const tabs=[["memory",pending?`记忆 ${pending}`:"记忆"],["portrait",unreviewed?"发现 "+unreviewed:"发现"],["sources","资料"],["versions","版本"]];
  const aside=profileAsideTab==="portrait"?portraitAside():profileAsideTab==="sources"?profileSourceAside(context):profileAsideTab==="versions"?profileVersionAside():profileMemoryAside();
  const using=context?`引用：${cut(context.title,17)}`:s.profileInput?"原资料当前不可用":"依据：本轮回答";
  return `${conversationSwitch("profile","IP 档案")}<div class="conversation-layout ip-workspace" data-pane="${conversationPane("profile")}">
    <section class="conversation-main" aria-label="IP 访谈">
      <header class="conversation-header">
        <div class="row between"><div><h1>IP 提炼</h1><p class="muted">聊过不同经历后，去「发现」核对反复出现的做法。</p></div>${btn("账号主体","account","","ghost","F01")}</div>
        <div class="tabs profile-topics" aria-label="访谈维度">${profileAxes().map(type=>`<button type="button" class="btn ${axis===type?"active":"ghost"}" data-action="profile-axis" data-id="${esc(type)}" aria-pressed="${axis===type}" data-feature="F77">${esc(interviewAxes[type].short)}</button>`).join("")}</div>
      </header>
      <div class="conversation-stream chatlog" data-conversation-stream tabindex="0" role="log" aria-label="访谈记录">
        <div class="conversation-thread">${relevant.length?relevant.map(profileDialogue).join(""):`<div class="interview-start"><h3>${context?"从这份资料聊起":"从一件最近的小事聊起"}</h3><p>说说你做了什么，或者让我先从「${esc(interviewAxes[axis].short)}」问起。</p></div>`}${dialogueStatus()}</div>
      </div>
      <form class="conversation-composer" id="profile-composer">
        <div class="interview-source">${btn(using,"profile-tab","sources","ghost","F07")}${context?btn("移除引用","profile-use","","ghost"):""}<small>${followUp?"Enter 发送 · Shift + Enter 换行":"只保存回答，不自动请求模型"}</small></div>
        <div class="composer-surface">
          ${createInput("profile-chat","可以随便聊，也可以直接问我…",profileCompositionKey())}
          <div class="composer-actions interview-tools">
            <div class="row">${btn("导入","file","profile","ghost","F07")}${btn(followUp?"自动追问 ✓":"只记录","follow-up","","ghost")}${btn(relevant.length?"换个问题":"请 AI 先问","profile-ask","","ghost","F09")}${btn("提炼记忆","profile-extract","","ghost","F10",!profileEvidenceOptions().length)}</div>
            <button type="submit" class="btn primary send-control" data-feature="F06" aria-label="${followUp?"发送":"记录"}" title="Enter 发送，Shift + Enter 换行">${icon("send")}${followUp?"发送":"记录"}</button>
          </div>
        </div>
      </form>
    </section>
    <aside class="conversation-aside" aria-label="IP 工作组件">
      <header class="aside-header"><h2>IP 档案</h2><div class="tabs aside-tabs" aria-label="IP 档案">${tabs.map(([id,title])=>`<button type="button" class="btn ${profileAsideTab===id?"active":"ghost"}" data-action="profile-tab" data-id="${id}" aria-pressed="${profileAsideTab===id}">${title}</button>`).join("")}</div></header>
      <div class="aside-body" data-conversation-aside>${aside.body}</div>
      <footer class="aside-footer row">${aside.footer}</footer>
    </aside>
  </div>`;
}
const materialLabels=m=>String(m.labels||"").split(/[,，]/).map(label=>label.trim()).filter(Boolean);
function materialPreview(m,compact=false){
  const published=s.works.filter(w=>w.materialIds?.includes(m.id)).length;
  return `<div class="row between"><div class="row">${tag(m.status==="archived"?"已归档":"可用",m.status==="archived"?"warn":"")}${tag(m.usage,"neutral")}</div><span class="muted tiny">${esc(m.source||"手工记录")}</span></div>${line("原始内容",m.text)}${line("标签",materialLabels(m).join("、")||"无标签")}${m.externalId?line("外部记录",m.externalId):""}${line("使用范围",m.usage==="提炼"?"仅供 IP 提炼":m.usage==="创作"?"仅供创作选题与口播":"允许用于 IP 提炼与创作")}${published?line("作品引用",`${published} 条作品`):""}<div class="row vspace">${m.usage!=="提炼"&&m.status==="active"?btn("选入当前创作","material-to-create",m.id,"primary","F23"):""}${m.usage!=="创作"&&m.status==="active"?btn("用于访谈提炼","profile-use",m.id,"","F07"):""}${btn("编辑","material-edit",m.id,"","F21")}${btn(m.status==="archived"?"恢复":"归档","material-toggle",m.id,"ghost","F22")}${compact?btn("展开原文","material-view",m.id,"ghost","F20"):""}</div>`;
}
function materialsView() {
  const search=(s.materialSearch||"").trim().toLowerCase();
  const status=s.materialFilter||"可用", usage=s.materialUsageFilter||"全部用途", source=s.materialSourceFilter||"全部来源";
  const rows=s.materials.filter(m=>{
    return (status==="全部"||m.status===(status==="归档"?"archived":"active"))&&
      (usage==="全部用途"||m.usage===usage)&&(source==="全部来源"||m.source===source)&&
      (!search||[m.title,m.text,m.labels,m.source,m.externalId].join(" ").toLowerCase().includes(search));
  });
  const current=rows.find(m=>m.id===s.materialFocus)||rows[0];
  const sources=["全部来源",...[...new Set(s.materials.map(m=>m.source).filter(Boolean))].sort()];
  return hero("素材库","整理可引用的原文，为每条记录明确来源和使用范围。",btn("导入文件","file","material","","F18")+btn("新建素材","material-edit","","primary","F17"))+
  `<div class="split materials-workspace">${section("素材列表",`显示 ${rows.length} 条 · 共 ${s.materials.length} 条`, `<form id="search-material" class="stack"><div class="row">${input("search",s.materialSearch,'placeholder="搜索标题、原文、标签或来源" data-feature="F19" aria-label="搜索素材"')}<button class="btn" type="submit" data-feature="F19">筛选</button></div><div class="row">${select("filter",["可用","归档","全部"],status,'class="compact" aria-label="素材状态"')}${select("usage",["全部用途","创作","提炼","双用"],usage,'class="compact" aria-label="使用范围"')}${select("source",sources,source,'class="compact" aria-label="素材来源"')}${btn("清空筛选","material-clear","","ghost","F19")}</div></form><div class="stack scroll vspace">${rows.map(m=>`<button type="button" class="topic material-row ${current?.id===m.id?"selected":""}" aria-pressed="${current?.id===m.id}" data-action="material-focus" data-id="${esc(m.id)}" data-feature="F80"><div class="row between">${tag(m.usage)}<span class="muted tiny">${esc(m.source)}</span></div><h3>${esc(m.title)}</h3><p>${esc(cut(m.text,115))}</p>${materialLabels(m).length?`<p class="vspace">${esc(materialLabels(m).join(" · "))}</p>`:""}</button>`).join("")||empty("当前筛选没有结果。可清空筛选、新建素材或导入文件。")}</div>`)}
  ${section(current?current.title:"素材详情",current?(s.picked||[]).includes(current.id)?"已选入当前创作":"查看原文与使用范围":"选择一条素材查看详情",current?`<div class="material-preview">${materialPreview(current,true)}</div>`:empty("选中左侧素材后，这里会显示完整原文、来源和可执行操作。"))}</div>`;
}
const statuses=["全部","待发布","待补数","可复盘","已归档"];
const workStatus=work=>work.archived?"已归档":work.status;
const pct=(num,den)=>num===null||num===undefined||!den?null:100*num/den;
const fmt=value=>value===null||value===undefined?"—":typeof value==="number"?new Intl.NumberFormat("zh-CN",{maximumFractionDigits:2}).format(value):String(value);
const currentSnapshot=work=>[...work.snapshots].sort((a,b)=>b.asOf.localeCompare(a.asOf)||b.hours-a.hours)[0];
const urlOf=value=>{try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}};
function worksView(){
  const query=s.workQuery||"", scope=s.workScope||"全部工作区", dataset=s.workDataset||"全部来源";
  const workspaceName=w=>get(s.workspaces,w.workspace)?.name||"工作区已移除";
  const portfolio=s.works.filter(w=>(scope==="全部工作区"||workspaceName(w)===scope)&&(dataset==="全部来源"||(dataset==="演示作品")===w.source?.includes("演示"))&&(!query||[w.title,w.topic,w.group].some(value=>value?.toLowerCase().includes(query.toLowerCase()))));
  const rows=portfolio.filter(w=>s.workFilter==="全部"||workStatus(w)===s.workFilter);
  const stateCards=[["待发布","登记发布地址和实际发出的稿件"],["待补数","记录观察窗口的实际数据"],["可复盘","带着证据生成下一轮试验"]].map(([status,description])=>`<button type="button" class="ops-state panel ${s.workFilter===status?"is-selected":""}" data-action="works-filter" data-id="${status}" data-feature="F46" aria-pressed="${s.workFilter===status}"><span>${status}</span><strong>${portfolio.filter(w=>workStatus(w)===status).length}</strong><small>${description}</small></button>`).join("");
  const table=rows.length?`<div class="table-scroll ops-table"><table><thead><tr><th>作品 / 选题方向</th><th>状态</th><th>最近数据</th><th>下一步</th></tr></thead><tbody>${rows.map(w=>{
    const snapshot=currentSnapshot(w), state=workStatus(w);
    const mainAction=w.archived?btn("恢复","work-toggle",w.id,"","F52"):w.status==="待发布"?btn("登记发布","publish",w.id,"primary","F48"):btn(w.status==="待补数"?"补录数据":"更新快照","snapshot",w.id,w.status==="待补数"?"primary":"","F50");
    return `<tr><td><button class="ops-work-title" type="button" data-action="work-view" data-id="${esc(w.id)}" data-feature="F47">${esc(w.title)}</button><div class="ops-meta">${esc(w.group)} · ${esc(workspaceName(w))} · ${esc(w.channel||"未登记渠道")}${w.source?.includes("演示")?" · 演示":""}</div></td><td>${tag(state,state==="待补数"?"warn":state==="可复盘"?"":"neutral")}${w.rule?`<div class="ops-meta">${esc(w.rule)}</div>`:""}</td><td>${snapshot?`<strong class="ops-num">${fmt(snapshot.views)}</strong><span class="ops-meta"> 播放 · ${fmt(snapshot.hours)}h</span><div class="ops-meta">${esc(snapshot.source)} · ${esc(snapshot.asOf)}</div>`:'<span class="muted">未采集</span>'}</td><td><div class="row">${mainAction}${!w.archived?btn("归档","work-toggle",w.id,"ghost","F52"):""}</div></td></tr>`;
  }).join("")}</tbody></table></div>`:empty("没有符合当前条件的作品。清空搜索或选择其他状态。");
  return hero("作品池","管理从定稿到发布表现的作品，并沿着原始素材找回创作决策。",btn("抖音同步","cli-connect")+btn("查看数据复盘","go","review","","F54")+btn("继续创作","go","create","primary","F26"))+
    `<div class="ops-states">${stateCards}</div><div class="vspace">${section("作品列表",`${rows.length} 条结果 · 点击作品名查看发布链路`, `<form id="work-search-form" class="ops-filters" data-feature="F84">${labeled("作品搜索",input("query",query,'placeholder="标题、选题或方向"'))}${labeled("工作区",select("scope",["全部工作区",...s.workspaces.map(w=>w.name)],scope))}${labeled("数据来源",select("dataset",["全部来源","实际作品","演示作品"],dataset))}<button type="submit" class="btn">应用筛选</button></form><div class="tabs ops-status-filter">${statuses.map(status=>btn(status,"works-filter",status,s.workFilter===status?"active":"","F46")).join("")}</div>${table}`)}</div>`;
}
function snapshotAt(work,hours,dataset){
  return work.snapshots.filter(snap=>Math.abs(snap.hours-hours)<=6&&(dataset==="演示数据"?snap.source.includes("演示"):!snap.source.includes("演示"))).sort((a,b)=>Math.abs(a.hours-hours)-Math.abs(b.hours-hours)||b.asOf.localeCompare(a.asOf))[0];
}
function scoreMetric(snapshot,metric){
  if(metric==="收藏率")return pct(snapshot.saves,snapshot.views);
  if(metric==="评论率")return pct(snapshot.comments,snapshot.views);
  return metric==="有效咨询"?snapshot.inquiries:snapshot.views;
}
function reviewConfig(){
  const selected=get(s.workspaces,s.reviewWorkspace)||workspace();
  return {workspace:selected.id,hours:s.reviewHours||72,metric:s.reviewMetric||selected.goal,dataset:s.reviewDataset||"实际录入"};
}
const analyticsKey=config=>[config.workspace,config.hours,config.metric,config.dataset].join("\u0000");
function currentReview(config){
  if(!pendingSave&&analyticsResult?.key===analyticsKey(config)&&analyticsResult.result.revision===revision)return analyticsResult.result;
  return reviewReport(config);
}
async function refreshAnalytics(){
  const config=reviewConfig(), key=analyticsKey(config);
  if(analyticsBusy||(!pendingSave&&analyticsResult?.key===key&&analyticsResult.result.revision===revision))return;
  analyticsBusy=true;
  try{
    if(!await flushState())return;
    const result=await getAnalytics({workspaceId:config.workspace,hours:config.hours,metric:config.metric,dataset:config.dataset});
    analyticsResult={key,result};
    if(page==="review"&&key===analyticsKey(reviewConfig())&&result.revision===revision&&!pendingSave)render();
  }catch{
    updateSaveStatus();
  }finally{analyticsBusy=false;}
}
function reviewReport(config){
  const groups=new Map();
  const skipped={archived:0,paid:0,channel:0,window:0,metric:0,pending:0}, channel=get(s.workspaces,config.workspace)?.channel;
  for(const w of s.works){
    if(w.workspace!==config.workspace)continue;
    if(w.archived){skipped.archived++;continue;}
    if(w.paid){skipped.paid++;continue;}
    if(w.channel&&w.channel!==channel){skipped.channel++;continue;}
    if(w.status==="待发布"){skipped.pending++;continue;}
    const snap=snapshotAt(w,config.hours,config.dataset);
    if(!snap){skipped.window++;continue;}
    const val=scoreMetric(snap,config.metric);
    if(!Number.isFinite(val)){skipped.metric++;continue;}
    const group=w.group||"待归类";
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push({w,val,source:snap.source,snap});
  }
  const rows=[...groups.entries()].map(([group,list])=>({group,list,median:median(list.map(row=>row.val))})).sort((a,b)=>b.median-a.median);
  return {rows,skipped,included:rows.reduce((n,row)=>n+row.list.length,0),excluded:Object.values(skipped).reduce((n,count)=>n+count,0)};
}
const analysisRows=(config=reviewConfig())=>currentReview(config).rows;
const metricValue=(value,metric)=>Number.isFinite(value)?fmt(value)+(metric.endsWith("率")?"%":""):"—";
const metricGap=(a,b,metric)=>metric.endsWith("率")?fmt(Math.abs(a-b))+" 个百分点":fmt(Math.abs(a-b))+(metric==="播放"?" 次播放":" 条咨询");
const trialWorks=rule=>rule?s.works.filter(w=>!w.archived&&!w.paid&&w.rule===rule.version&&w.workspace===rule.workspace&&w.group===rule.group&&(!rule.channel||!w.channel||w.channel===rule.channel)):[];
const trialAssignedCount=rule=>trialWorks(rule).length;
function trialOutcome(rule){
  const works=trialWorks(rule), metric=rule.metric||"收藏率", published=works.filter(w=>w.status!=="待发布");
  const observations=published.flatMap(w=>{
    const snap=snapshotAt(w,rule.hours,rule.dataset);
    const value=snap?scoreMetric(snap,metric):null;
    return Number.isFinite(value)?[{w,snap,value}]:[];
  }).slice(0,2);
  const ready=observations.length>=2&&Number.isFinite(rule.baseline);
  const result=observations.length?median(observations.map(item=>item.value)):null;
  return {assigned:works.length,published:published.length,observations,ready,result,met:ready&&result>rule.baseline};
}
let cliInfo=null, cliBusy=false, cliDays=30, cliMetric="views";
function cliTime(value){
  if(!value)return "未知";
  const date=new Date(/^\d+$/.test(String(value))?Number(value)*(Number(value)<1e11?1000:1):value);
  return isNaN(+date)?"未知":date.toLocaleString("zh-CN",{hour12:false});
}
const cliGuide="https://lf-aihub.douyinpic.com/obj/developer/douyin-open-cli/douyin-open-cli-installation-guide.md";
const cliTerms="https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/microapp/86028a46-aa98-44d8-96eb-7b6add11cbe9.html";
function cliLabel(){
  if(!cliInfo)return "连接抖音";
  if(cliInfo.error)return cliInfo.error;
  if(!cliInfo.installed)return "尚未安装";
  if(!cliInfo.ready)return "待扫码";
  return (cliInfo.account?"账号尾号 "+cliInfo.account:"已授权")+(cliInfo.refresh?" · 待续期":cliInfo.expires?" · 令牌至 "+cliTime(cliInfo.expires):"");
}
async function checkCLI(){
  try{cliInfo=await studioRequest("douyin-cli/status")}catch(e){cliInfo={error:e.message}}
  document.querySelectorAll("[data-cli-status]").forEach(el=>el.textContent=cliLabel());
}
async function cliDialog(){
  await checkCLI();
  modal("抖音账号",`<div class="cli-connect"><strong>${esc(cliLabel())}</strong><p>授权由抖音官方 CLI 管理。访问令牌到期后，查询会先尝试续期，需要重新授权时再扫码。</p>
    <p>扫码将申请官方 CLI 的默认权限。有料仅读取本人作品列表及随附指标。请阅读 <a target="_blank" rel="noopener noreferrer" href="${cliTerms}">CLI 使用说明</a>。</p>
    ${cliInfo.installed?`<div class="row">${btn(cliInfo.ready?"核对授权":"扫码登录","cli-login","","primary")}${btn("刷新状态","cli-connect")}</div>`:`<a href="${cliGuide}" target="_blank" rel="noopener noreferrer">官方安装指南</a>`}
    <div id="cli-qr" role="status"></div>
    <div class="row between vspace">${labeled("发布范围",select("days",["7","30","90"],String(cliDays),'id="cli-days"'))}<span class="muted">天内 · 每次最多 30 条</span>${btn("同步本人作品","cli-sync","","primary","",!cliInfo.installed)}</div>
    <p>不会自动发布、评论或读取收藏列表。同步结果保存到本机，重新同步会更新账号概览，已入池作品保留。</p></div>`);
}
async function cliLogin(phase="begin"){
  const holder=dialog.querySelector("#cli-qr");
  if(!holder||cliBusy)return;
  const current=()=>holder.isConnected&&dialog.open;
  cliBusy=true;
  try{
    if(phase==="begin")holder.textContent="正在申请官方二维码…";
    do{
      const data=await studioRequest("douyin-cli/login/"+phase,{});
      if(!current())return;
      if(data.ready){await checkCLI();if(current()){await cliDialog();tell("登录成功，可以同步本人作品。")}return}
      const wait=Math.max(1,Number(data.retry)||3)*1000;
      if(phase==="begin"){
        holder.innerHTML=`<p>请用抖音「扫一扫」扫码，确认授权后点击下方按钮。</p><img alt="抖音登录二维码" width="192" height="192" src="${esc(data.qr)}"><p>二维码有效至 ${esc(cliTime(data.expires))}</p>${btn("已确认，检查登录","cli-confirm","","primary","",true)}`;
        setTimeout(()=>{const b=holder.querySelector("button");if(b)b.disabled=false},wait);
        return;
      }
      holder.querySelector("button").textContent="等待抖音确认…";
      await new Promise(resolve=>setTimeout(resolve,wait));
    }while(current());
  }catch(e){if(current())holder.textContent=e.message}
  finally{cliBusy=false}
}
async function syncCLI(more=false){
  if(cliBusy)return tell("正在处理抖音请求。");
  const previous=s.douyinBatch;
  const days=more?previous.days:Number(dialog.open?dialog.querySelector("#cli-days")?.value||cliDays:cliDays);
  const cursor=more?previous.next:0;
  cliBusy=true;cliDays=days;
  const token=dialogId;
  const button=document.querySelector(more?'[data-action=cli-more]':'dialog[open] [data-action=cli-sync]')||view.querySelector('[data-action=cli-sync]');
  const label=button?.innerHTML;
  if(button){button.disabled=true;button.textContent="同步中…"}
  try{
    const batch=await studioRequest("douyin-cli/videos?days="+days+"&cursor="+cursor,{});
    if(more){
      if(batch.account!==previous.account||!batch.account)throw Error("无法核对账号，请重新同步。");
      batch.rows=[...new Map([...previous.rows,...batch.rows].map(row=>[row.itemId,row])).values()];
    }
    s.douyinBatch=batch;agentScope="";
    if(dialog.open&&token===dialogId)dialog.close();
    persist();go("review");void checkCLI();
    tell("已读取 "+batch.rows.length+" 条作品，请确认要加入作品池的记录。");
  }catch(e){
    if(dialog.open&&token===dialogId)dialog.querySelector("#dialog-error").textContent=e.message;
    else tell(e.message);
    await checkCLI();
  }finally{cliBusy=false;if(button){button.disabled=false;button.innerHTML=label}}
}
function batchView(){
  const batch=s.douyinBatch;
  const rows=batch?.rows||[];
  const metrics=[["views","播放"],["likes","点赞"],["saves","收藏"],["comments","评论"],["shares","分享"]];
  const ranked=rows.filter(row=>Number.isFinite(row[cliMetric])).sort((a,b)=>b[cliMetric]-a[cliMetric]).slice(0,5);
  const ranking=ranked.length>1?`<div class="dy-rank"><span>累计${metrics.find(m=>m[0]===cliMetric)[1]} · 前 ${ranked.length} 条</span>${ranked.map(r=>`<div title="${esc(r.title)}"><span>${esc(r.title)}</span><i><b style="width:${100*r[cliMetric]/Math.max(ranked[0][cliMetric],1)}%"></b></i><strong>${fmt(r[cliMetric])}</strong></div>`).join("")}</div>`:"";
  const values=metrics.map(([key,title])=>{
    const sampled=rows.map(r=>r[key]).filter(Number.isFinite);
    return `<button type="button" data-action="cli-metric" data-id="${key}" aria-pressed="${cliMetric===key}" ${sampled.length?"":"disabled"}><span>${title}</span><strong>${sampled.length?fmt(sampled.reduce((a,b)=>a+b,0)):"—"}</strong><small>${sampled.length} 条有记录</small></button>`
  }).join("");
  return `<section class="dy-band"><div class="row between"><div><div class="dy-kicker">抖音 · 本人作品</div><h2>${batch?"近 "+batch.days+" 天 · 已读取 "+rows.length+" 条":"连接账号，回看最近的作品"}</h2><p>${batch?esc(cliTime(batch.at))+" 同步 · "+(batch.account?"账号尾号 "+esc(batch.account):"抖音 CLI"):"用抖音扫码，选择近 7、30 或 90 天的作品。"}</p></div>
  <div class="row">${btn("账号设置","cli-connect")}${batch?btn("重新同步","cli-sync"):btn("扫码与同步","cli-connect","","primary")}${btn("生成复盘","agent-report","","primary")}</div></div>
  ${rows.length?`<div class="dy-counts">${values}</div>${ranking}<p>按已读取作品的累计值汇总 · 缺失记为 — · 各作品观察时长不同</p>
  <details class="dy-list"><summary>查看作品与入池 · ${rows.length} 条</summary><div class="table-scroll"><table><thead><tr><th>作品</th>${metrics.map(m=>"<th>"+m[1]+"</th>").join("")}<th>操作</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.title)}<small>${esc(cliTime(r.published))}</small></td>${metrics.map(([key])=>`<td>${fmt(r[key])}</td>`).join("")}<td>${btn(s.works.some(w=>w.itemId===r.itemId)?"更新":"入池","cli-import",r.itemId)}</td></tr>`).join("")}</tbody></table></div></details>`:""}
  <div class="row between"><span class="tiny muted" data-cli-status>${esc(cliLabel())}</span><div class="row">${batch?.next&&batch.account?btn("加载更早作品","cli-more"):""}${batch?btn("清除概览","cli-clear","","ghost"):""}</div></div></section>`;
}
function importCLI(id){
  const batch=s.douyinBatch, row=getByItem(batch.rows,id);
  if(!row)return;
  const found=getByItem(s.works,id)||s.works.find(w=>w.link?.includes("/video/"+id));
  const spaces=s.workspaces.filter(w=>w.channel==="抖音");
  if(!spaces.length)return tell("请先建立一个抖音工作区。");
  const space=get(spaces,found?.workspace)||get(spaces,s.workspaceId)||spaces[0];
  const captured=Date.parse(batch.at), posted=Date.parse(row.published);
  const hours=(captured-posted)/3600000;
  const canSnap=Number.isFinite(hours)&&hours>=0&&[row.views,row.comments,row.saves].some(Number.isFinite);
  modal(found?"更新作品快照":"加入作品池",line("作品",row.title)+line("发布时间",cliTime(row.published))+
    (found?line("工作区",space.name):labeled("工作区",select("space",spaces.map(w=>w.name),space.name)))+
    labeled("内容方向",input("group",found?.group||"",'required placeholder="例如 实验归因"'))+labeled("投流情况",select("paid",["未确认","自然流量","有投流"],found?(found.paid?"有投流":"自然流量"):"未确认"))+
    line("指标",canSnap?"将记录发布后 "+fmt(hours)+" 小时的累计快照，未知项留空。":"缺少发布时间或可用指标，保留作品并支持手动补录。"),"确认保存",f=>{
      if(f.paid==="未确认")throw Error("请先确认投流情况，避免影响方向对比。");
      const w=found||{id:uid(),title:row.title,topic:row.title,workspace:spaces.find(x=>x.name===f.space).id,channel:"抖音",script:"",materialIds:[],source:"抖音 CLI",link:"https://www.douyin.com/video/"+id,date:row.published?.slice(0,10)||"",snapshots:[],status:"待补数"};
      const group=need(f.group,"请填写方向");
      if(!found)s.works.unshift(w);
      Object.assign(w,{itemId:id,group,paid:f.paid==="有投流",cliStats:row});
      if(row.published)w.sourcePublishedAt=row.published;
      if(canSnap&&!w.snapshots.some(v=>v.source==="抖音 CLI"&&v.asOf===batch.at)){
        w.snapshots.push({id:uid(),source:"抖音 CLI",hours,asOf:batch.at,views:row.views,saves:row.saves,comments:row.comments,inquiries:null,likes:row.likes,shares:row.shares});
        w.status="可复盘";
      }
      tell("作品已保存，符合观察窗口的快照会参与方向对比。");
    });
}
const getByItem=(rows,id)=>rows.find(r=>r.itemId===id);
const steward=document.createElement("div");
steward.id="steward";
document.body.append(steward);
let agentOpen=false, agentBusy=false, agentDraft="", agentTurns=[], agentScope="", agentSources=["account_snapshot","compare_groups","workspace_works"], agentTask="", agentContextOpen=false;
const sourceLabels={account_snapshot:"抖音近期作品",compare_groups:"同窗口对比",workspace_works:"作品池",ip_style:"已发布 IP",current_creation:"本轮创作与稿件",interview:"当前 IP 访谈",past_task:"指定历史创作"};
const agentConfig=()=>page==="review"?reviewConfig():{...reviewConfig(),workspace:s.workspaceId,dataset:"实际录入"};
const agentKey=()=>JSON.stringify([agentConfig(),agentSources,agentTask,s.douyinBatch?.at,s.profileInput,profileAxis(),s.workspaceId,aiStatus?.model]);
function minimizeSteward(){
  const panel=steward.querySelector(".steward-panel");
  if(panel?.inert)return;
  closeAssistant(panel,()=>{
    agentOpen=false;
    stewardView();
    steward.querySelector(".orb")?.focus({preventScroll:true});
  });
}
function stewardView(){
  if(!agentOpen){
    if(steward.querySelector(".orb"))return;
    steward.innerHTML=`<button class="orb" type="button" data-action="agent-open" title="打开有料总管" aria-label="打开有料总管">${icon("sparkles")}<span>总管</span></button>`;
    return;
  }
  const previous=steward.querySelector(".steward-panel");
  if(previous?.inert)return;
  const oldLog=steward.querySelector(".agent-log");
  const previousTop=oldLog?.scrollTop||0;
  const reading=oldLog&&oldLog.scrollHeight-previousTop-oldLog.clientHeight>60;
  const count=oldLog?.querySelectorAll(".agent-answer,.agent-question").length||0;
  const wasExpanded=!!steward.querySelector(".agent-checks");
  const opened=[...(oldLog?.querySelectorAll("details")||[])].map(item=>item.open);
  const active=document.activeElement;
  const keepTyping=active===steward.querySelector("textarea");
  const cfg=agentConfig();
  const tasks=(s.taskArchive||[]).filter(t=>t.workspace===cfg.workspace);
  const checks=Object.entries(sourceLabels).map(([id,name])=>`<label><input type="checkbox" data-scope="${id}" ${agentSources.includes(id)?"checked":""} ${agentBusy?"disabled":""}>${name}</label>`).join("");
  const log=agentTurns.map((m,i)=>m.user?`<p class="agent-question">${esc(m.text)}</p>`:`<article class="agent-answer"><small>${esc(m.mode)} · 运营复盘 Skill</small>${m.facts?`<p class="agent-facts">${esc(m.facts)}</p>`:""}<p>${esc(m.text)}</p>${m.error?`<span class="muted">${esc(m.error)}</span>`:""}
    ${(m.sources||[]).map(src=>`<details><summary>${esc(src.label)} · 查看依据</summary><pre>${esc(JSON.stringify(src.data,null,2))}</pre></details>`).join("")}
    <div class="row">${btn("下载报告","agent-export",String(i),"ghost")}${btn("复制","agent-copy",String(i),"ghost")}</div></article>`).join("");
  steward.innerHTML=`<section class="steward-panel" aria-label="有料总管">
  <header class="row between"><strong>${icon("sparkles")} 有料总管</strong><div class="row">${btn("新对话","agent-new","","ghost","",agentBusy)}${btn("收起","agent-close","","ghost")}</div></header>
  <div class="agent-source"><button data-action="agent-context" type="button" aria-expanded="${agentContextOpen}">${esc(get(s.workspaces,cfg.workspace)?.name)} · ${agentSources.length} 个来源 ${agentContextOpen?"⌃":"⌄"}</button>
  ${agentContextOpen?`<div class="agent-checks">${checks}</div>${agentSources.includes("past_task")?`<select aria-label="历史创作" id="agent-task" ${agentBusy?"disabled":""}><option value="">选择创作记录</option>${tasks.map(t=>`<option value="${esc(t.id)}" ${t.id===agentTask?"selected":""}>${esc(t.title)}</option>`).join("")}</select>`:""}
  <p>仅向当前模型提供勾选的数据。更改范围后，旧回答不再作为追问上下文。</p>`:""}</div>
  <div class="agent-log" role="log">${log||`<div class="agent-intro"><h2>想了解哪些表现？</h2><p>作品对比使用${esc(cfg.dataset)}，发布后 ${cfg.hours} 小时，主指标为${esc(cfg.metric)}。抖音概览按最近一次同步计算。</p>
    ${["生成运营复盘和下轮试验","哪些作品值得继续做？","我的数据还缺什么？"].map((x,i)=>btn(x,"agent-quick",String(i),"ghost")).join("")}</div>`}${agentBusy?'<p class="agent-wait">正在查询并分析…</p>':""}</div>
  <form id="agent-form"><textarea rows="2" maxlength="2500" placeholder="询问指标、选题或其他问题…" aria-label="询问总管">${esc(agentDraft)}</textarea>
  <div class="row between"><small>${esc(aiStatus?.model||"工作台模型")} · 只读</small><button type="submit" class="btn primary" ${agentBusy?"disabled":""}>${icon("send")}发送</button></div></form></section>`;
  const scroll=steward.querySelector(".agent-log");
  scroll.querySelectorAll("details").forEach((item,i)=>{item.open=!!opened[i]});
  const added=agentTurns.length>count;
  const latest=scroll.querySelector(".agent-answer:last-of-type");
  const reply=added&&!agentTurns.at(-1)?.user;
  if(reading&&(!added||reply))scroll.scrollTop=previousTop;
  else if(reply&&latest)scroll.scrollTop+=latest.getBoundingClientRect().top-scroll.getBoundingClientRect().top-16;
  else scroll.scrollTop=scroll.scrollHeight;
  if(!previous)openAssistant(steward.querySelector(".steward-panel"));
  else if(added)enter(reply?latest:scroll.querySelector(".agent-question:last-of-type"));
  else if(agentContextOpen&&!wasExpanded)enter(steward.querySelector(".agent-checks"),0,-5,180);
  if(keepTyping){
    const box=steward.querySelector("textarea");
    box.focus({preventScroll:true});
    box.setSelectionRange(active.selectionStart,active.selectionEnd);
  }else if(active?.dataset?.scope)steward.querySelector('[data-scope="'+active.dataset.scope+'"]')?.focus({preventScroll:true});
  else if(active?.dataset?.action==="agent-context")steward.querySelector("[data-action=agent-context]")?.focus({preventScroll:true});
}
async function askSteward(text){
  text=text.trim();
  if(!text||agentBusy)return;
  if(agentSources.includes("past_task")&&!agentTask)return tell("请先在来源中指定创作记录。");
  const key=agentKey();
  const history=agentScope===key?agentTurns.filter(m=>m.scope===key).slice(-6).map(m=>({role:m.user?"user":"assistant",text:m.text.slice(0,1800)})):[];
  const cfg=agentConfig(),payload={...cfg,scopes:agentSources,task:agentTask,history,question:text};
  agentScope=key;agentDraft="";agentBusy=true;agentOpen=true;agentContextOpen=false;
  agentTurns.push({user:true,text,scope:key});stewardView();
  try{
    if(revision===0)persist();
    if(!await flushState())throw Error("请先处理保存冲突。");
    const result=await studioRequest("steward/ask",payload);
    agentTurns.push({...result,scope:key,question:text,at:new Date().toLocaleString(),cfg});
  }catch(e){agentTurns.push({text:e.message,mode:"请求中断",question:text,cfg});agentDraft=text}
  finally{agentBusy=false;stewardView()}
}
function agentReport(m){
  return ["# 有料 · 运营复盘",m.at,m.question,m.facts,m.text,"## 核对依据",m.mode,...(m.sources||[]).map(s=>s.label+"\n"+JSON.stringify(s.data,null,2))].join("\n\n");
}
steward.addEventListener("input",e=>{if(e.target.matches("textarea"))agentDraft=e.target.value});
steward.addEventListener("change",e=>{
  const id=e.target.dataset.scope;
  if(!id&&e.target.id!=="agent-task")return;
  if(id)agentSources=e.target.checked?[...agentSources,id]:agentSources.filter(k=>k!==id);
  if(e.target.id==="agent-task")agentTask=e.target.value;
  agentScope="";stewardView();
});
steward.addEventListener("submit",e=>{e.preventDefault();void askSteward(agentDraft)});
steward.addEventListener("keydown",e=>{
  if(e.key==="Escape")minimizeSteward()
  if(e.target.matches("textarea")&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();void askSteward(agentDraft)}
});
function reviewView(){
  const cfg=reviewConfig(), {rows,included,excluded,skipped}=currentReview(cfg);
  const eligible=rows.filter(r=>r.list.length>=3), [lead,reference]=eligible, max=Math.max(.01,...rows.map(r=>r.median));
  const c=s.candidate, a=s.activeRule, outcome=a?trialOutcome(a):null;
  const leadSummary=lead&&reference&&lead.median>reference.median?`${lead.group}的${cfg.metric}中位数比${reference.group}高 ${metricGap(lead.median,reference.median,cfg.metric)}。两组各有至少 3 条作品，可据此提出下轮试验。`:eligible.length<2?"两个方向各满 3 条可比较作品后，可生成一次排序试验。":"两个领先方向的中位数相同，继续积累样本。";
  const metrics=[["纳入作品",included],["未纳入本次对比",excluded],["可比较的方向",eligible.length]];
  const barRows=rows.map((r,i)=>`<div class="ops-chart-row"><div class="ops-chart-label"><strong>${esc(r.group)}</strong><small>${r.list.length} 条作品${r.list.length<3?" · 样本不足":""}</small></div><div class="ops-chart-track" aria-hidden="true"><span class="${i===0?"lead":""}" style="width:${r.median/max*100}%"></span></div><div class="ops-chart-value"><strong>${metricValue(r.median,cfg.metric)}</strong>${btn("证据","analysis-evidence",r.group,"ghost","F56")}</div></div>`).join("");
  return hero("数据复盘","用同一发布窗口比较内容方向，把观察转成一项可以回退的试验。",btn("回作品池","go","works","","F46"))+batchView()+
  `<section class="panel pad"><form id="review-form" class="ops-filters">${labeled("工作区",select("workspace",s.workspaces.map(w=>w.name),get(s.workspaces,cfg.workspace)?.name))}${labeled("发布后小时",select("hours",["24","72","168"],String(cfg.hours)))}${labeled("比较指标",select("metric",["收藏率","评论率","有效咨询","播放"],cfg.metric))}${labeled("数据口径",select("dataset",["演示数据","实际录入"],cfg.dataset))}<button class="btn" data-feature="F54">查看对比</button></form></section>
  <div class="ops-states vspace">${metrics.map(([name,n])=>`<div class="ops-state panel"><span>${name}</span><strong>${n}</strong></div>`).join("")}</div>
  <div class="split vspace">${section("内容方向表现",`${cfg.dataset} · 发布后 ${cfg.hours} 小时（±6 小时）· ${cfg.metric}中位数`, `
    <div class="ops-insight" data-feature="F55"><span class="ops-kicker">本轮观察</span><p>${esc(leadSummary)}</p></div>
    <div class="ops-chart">${barRows||empty("没有符合条件的快照。可更改窗口或回作品池补录数据。")}</div>
    <div class="row between"><small class="muted">仅比较同一渠道、同一工作区的非投流作品。</small>${btn("检查纳入口径","review-scope","","ghost","F86")}</div>
    ${eligible.length>=2?`<form id="rule-target-form" class="ops-filters ops-trial-picker" data-feature="F87">${labeled("要优先尝试的方向",select("target",eligible.map(r=>r.group),c?.group||lead.group))}${labeled("历史参照方向",select("reference",eligible.map(r=>r.group),c?.comparison||reference.group))}${btn("生成候选更新","rule-candidate","","primary","F57")}</form>`:`<div class="vspace">${btn("生成候选更新","rule-candidate","","","F57",true)}</div>`}`)}
  ${section("Skill 试验台","候选版本启用后只改变当前工作区的选题顺序。",`${c?`<div class="ops-insight"><span class="ops-kicker">待启用 · ${esc(c.version)}</span><p>优先尝试「${esc(c.group)}」</p><small>${esc(c.reason)}</small></div><div class="row vspace">${btn("查看证据与范围","rule-detail","candidate","","F58")}${btn("启用试验","rule-apply","","primary","F59")}</div>`:a?"":empty("先从左侧选择要尝试的方向，生成候选版本。")}
  ${a?`<div class="ops-active-trial vspace" data-feature="F88"><div class="row between"><strong>${esc(a.group)}</strong>${tag(a.retained?"已保留":outcome.ready?"待决策":"试验中")}</div><div class="ops-progress" aria-label="${outcome.observations.length} / 2 条已达观察窗口"><span style="width:${outcome.observations.length*50}%"></span></div>
    <div class="ops-meta">已入池 ${outcome.assigned}/2 · 已发布 ${outcome.published}/2 · 有效观察 ${outcome.observations.length}/2</div>
    <p class="ops-outcome">${outcome.ready?`新作品中位数 <strong>${metricValue(outcome.result,a.metric||"收藏率")}</strong> · 历史参照 ${metricValue(a.baseline,a.metric||"收藏率")} · ${outcome.met?"达到保留条件":"建议回退后再观察"}`:`完成 2 条同口径数据后评估。目标为${esc(a.metric||"收藏率")}高于历史参照。`}</p>
    <div class="row">${btn("查看试验","rule-detail","active","","F58")}${!a.retained?btn("保留","rule-keep","","","F60",!outcome.met):""}${btn("回退","rule-rollback","","","F60")}</div></div>`:""}
  <div class="row vspace">${btn("更新记录","rule-log","","ghost","F61")}</div>`)}</div>`;
}
function settingsView(){
  const workspaces=s.workspaces.map(w=>`<div class="memory"><div class="row between"><strong>${esc(w.name)}</strong>${tag(w.channel)}</div><p class="muted tiny">${esc(w.audience)} · ${esc(w.goal)}</p><div class="row">${btn("设置","workspace-edit",w.id,"","F03")}${btn("打开","workspace-open",w.id,"","F02")}${btn("删除","workspace-delete",w.id,"danger","F05")}</div></div>`).join("");
  const skills=s.skills.map(k=>`<div class="memory"><div class="row between"><strong>${esc(k.name)} · v${k.version}</strong>${tag(k.status,k.status==="启用"?"":"neutral")}</div><p class="muted tiny">${esc(k.type)} · ${esc(k.template)}</p><div class="row">${btn("查看与修改","skill-edit",k.id,"","F63")}${btn("样例试跑","skill-test",k.id,"","F64")}${btn(k.status==="启用"?"停用":"启用","skill-toggle",k.id,"","F65")}${btn("版本历史","skill-history",k.id,"","F66")}${btn("删除","skill-delete",k.id,"danger","F67")}</div></div>`).join("");
  return hero("设置与接入","维护账号、工作区、独立 Skill 和外部适配方式。",btn("设计参考","command-references","","","F76")+btn("功能索引","go","coverage","","F72"))+
  `<div class="split">${section("工作区",`${s.account.name} · ${s.account.type} IP`, `<div class="row">${btn("账号主体","account","","","F01")}${btn("新建工作区","workspace-edit","","primary","F04")}${btn("Agent 引导配置","workspace-guide","","","F04")}</div><div class="stack vspace">${workspaces}</div>`)}
  ${section("Skill 管理","模块独立维护，可用实际模型试跑。",`<div class="row">${btn("新建 Skill","skill-edit","","primary","F62")}${btn("运行映射","skill-map","","","F68")}</div><div class="stack vspace">${skills}</div>`)}</div>
  <div class="vspace">${section("数据与接入","模型和平台能力由本机服务提供。",`
  <div class="grid3"><div class="memory"><strong>素材导入</strong><p class="muted tiny">TXT、Markdown、JSON；以来源和外部 ID 去重。</p>${btn("导入","file","material","","F18")}${btn("接口契约","import-contract","","","F24")}</div>
  <div class="memory"><strong>选题热点</strong><p class="muted tiny">按时间检索公开新闻，也可登记人工核对的来源。</p>${btn("管理公开来源","sources","","","F69")}</div>
  <div class="memory"><strong>平台数据</strong><p class="muted tiny">扫码读取抖音作品，也可用原有 API 或手动补录。</p>${btn("抖音 CLI","cli-connect","","primary")}${btn("接入设置","connection","","","F70")}</div></div>
  <div class="row vspace">${btn("导出工作台数据","export","","","F71")}${btn("导入工作台备份","file","backup","","F71")}${btn("模型配置","model-config")}${btn("查看保存与模型","storage-info","","","F71")}${btn("载入演示数据","load-demo","","","F71")}</div>`)}</div>`;
}
function coverageView(){
  const filter=s.coverageFilter||"";
  const found=catalog.filter(row=>row.join(" ").toLowerCase().includes(filter.toLowerCase()));
  const grouped=Object.groupBy(found,row=>row[2]);
  return hero("功能索引",`逐项对应原型入口 · ${found.length} / ${catalog.length} 项`,btn("返回创作","go","create","primary","F26"))+
  `<div class="panel pad"><form id="coverage-form" class="row">${input("filter",filter,'class="compact" placeholder="搜 F 编号、需求或功能" aria-label="搜索功能"')}<button class="btn">搜索功能</button>${btn("清空","coverage-clear","","ghost","F72")}</form></div>`+
  Object.entries(grouped).map(([group,rows])=>`<div class="vspace">${section(group,`${rows.length} 项`,`<div class="table-scroll"><table><thead><tr><th>编号</th><th>原子功能</th><th>实现说明</th><th>入口</th></tr></thead><tbody>${rows.map(([id,name,,route,mode,check,req,rule])=>`<tr><td>${id}</td><td>${esc(name)} <small class="muted">${req} / ${rule}</small></td><td>${tag(mode,mode==="本地交互"?"":"warn")}</td><td>${btn("定位","locate",id,"","")}</td></tr>`).join("")}</tbody></table></div>` )}</div>`).join("")+(found.length?"":`<div class="vspace">${empty("没有符合的编号或文字。")}</div>`);
}
function render(){
  const finishMotion=beforeRender(view);
  const expanded=page==="review"&&!!view.querySelector(".dy-list[open]");
  const field=document.activeElement;
  const editor=view.querySelector("#script-text");
  const editing=editor&&view.dataset.draft===s.draft?.id;
  const caret=editing?[editor.selectionStart,editor.selectionEnd,editor.scrollTop]:null;
  view.dataset.draft=s.draft?.id||"";
  const selection=field?.dataset?.composerKey?[field.dataset.composerKey,field.selectionStart,field.selectionEnd]:null;
  const sameView=document.body.dataset.page===page&&(page!=="create"||document.body.dataset.step===String(s.step));
  const sameThread=sameView&&view.dataset.thread===(page==="profile"?profileCompositionKey():s.workspaceId);
  view.dataset.thread=page==="profile"?profileCompositionKey():s.workspaceId;
  const previousStream=sameThread?view.querySelector("[data-conversation-stream]"):null;
  const asideKey=page==="profile"?profileAsideTab:page==="create"&&s.step===2?s.focus:s.workspaceId;
  const previousAside=sameView&&view.dataset.aside===asideKey?view.querySelector("[data-conversation-aside]"):null;
  view.dataset.aside=asideKey;
  const savedDetails=previousAside&&Array.from(previousAside.querySelectorAll("details[open] summary"),node=>node.textContent);
  const streamTop=previousStream?.scrollTop??0;
  const asideTop=previousAside?.scrollTop??0;
  const browsingTopics=page==="create"&&s.step===2;
  const samePool=browsingTopics&&sameThread&&view.dataset.pool===s.topics[0]?.id;
  view.dataset.pool=browsingTopics?s.topics[0]?.id||"":"";
  const keepStream=browsingTopics||previousStream?.clientHeight&&previousStream.scrollHeight-streamTop-previousStream.clientHeight>=100;
  document.body.dataset.page=page;
  document.body.dataset.step=String(s.step);
  document.querySelector("#studio-logo").innerHTML=icon("audio-lines")||"有";
  document.querySelector("#workspace-nav").innerHTML=`<span class="workspace-nav-badge">${icon("layout-grid")}</span><span class="workspace-nav-label"><strong>${esc(workspace().name)}</strong><small>${esc(workspace().channel)} · ${esc(s.account.type)} IP</small></span>`;
  document.querySelector("#account-initial").textContent=s.account.name.slice(0,1)||"我";
  document.querySelector("#account-name").textContent=s.account.name;
  document.querySelector("#nav").innerHTML=navItems.map(([id,glyph,name],index)=>`${index===0?'<div class="nav-group">内容制作</div>':index===3?'<div class="nav-group">发布运营</div>':""}<button data-action="go" data-id="${id}" class="${page===id?"active":""}" ${page===id?'aria-current="page"':""}><span class="symbol" aria-hidden="true">${icon(glyph)}</span>${name}${page===id?`<span class="nav-go">${icon("chevron-right")}</span>`:""}</button>`).join("");
  document.querySelector("#crumb").innerHTML=`<span>有料工作台</span>${icon("chevron-right")}<strong>${esc(names[page])}</strong>`;
  document.querySelector("#top-actions").innerHTML=`<div class="runtime-badges"><button type="button" id="save-indicator" class="tag neutral" data-action="storage-info"></button><button class="tag neutral runtime-status" id="runtime-indicator" title="模型配置" data-action="model-config" type="button">${esc(currentJob||(aiStatus?.available?aiStatus.model||"模型在线":aiStatus?"本地规则":"模型状态"))}</button></div><button class="btn config-trigger" type="button" data-action="model-config" aria-label="模型配置">${icon("sliders-horizontal")}模型</button><button class="btn search-trigger" data-feature="F73" data-action="command" aria-label="搜索或跳转">${icon("search")} 跳转 <kbd>Ctrl K</kbd></button>${page==="create"?btn("创作记录","task-history","","","F75"):""}${btn("新建创作","task-new","","primary","F74")}`;
  const route={create:()=>s.step===1?materialStep():s.step===2?topicStep():scriptStep(),profile:profileView,materials:materialsView,works:worksView,review:reviewView,settings:settingsView,coverage:coverageView};
  view.innerHTML=`<div id="app-warning"></div>`+route[page]();
  const switcher=view.querySelector(".conversation-switch");
  if(switcher)document.querySelector("#crumb").append(switcher);
  const stream=view.querySelector("[data-conversation-stream]");
  if(stream)stream.scrollTop=browsingTopics&&!samePool?0:keepStream?streamTop:stream.scrollHeight;
  if(stream&&page==="create"&&s.step===1&&!sameView&&s.discussion.length){
    const marker=stream.querySelector(".stage-response");
    if(marker)stream.scrollTop+=marker.getBoundingClientRect().top-stream.getBoundingClientRect().bottom+16;
  }
  const aside=view.querySelector("[data-conversation-aside]");
  if(aside&&savedDetails?.length)aside.querySelectorAll("details").forEach(item=>{
    if(savedDetails.includes(item.querySelector("summary")?.textContent))item.open=true;
  });
  if(aside)aside.scrollTop=asideTop;
  const selectedAxis=view.querySelector(".profile-topics .active");
  if(selectedAxis){
    const strip=selectedAxis.parentElement;
    const tab=selectedAxis.getBoundingClientRect(), box=strip.getBoundingClientRect();
    if(tab.right>box.right)strip.scrollLeft+=tab.right-box.right+4;
  }
  const newEditor=view.querySelector("#script-text");
  if(newEditor&&caret&&editor.value===newEditor.value){
    newEditor.setSelectionRange(caret[0],caret[1]);
    newEditor.scrollTop=caret[2];
    if(field===editor)newEditor.focus({preventScroll:true});
  }
  syncSend();
  markerObserver.disconnect();
  if(newEditor){markerObserver.observe(newEditor);captureSelection();markSelection()}
  const next=Array.from(view.querySelectorAll(".composer-field")).find(node=>node.dataset.composerKey===selection?.[0])||view.querySelector(".composer-field");
  if(next&&selection&&next.dataset.composerKey===selection[0]){
    next.focus({preventScroll:true});next.setSelectionRange(selection[1],selection[2]);
  }
  if(next)growField(next);
  if(field?.tagName==="BUTTON"&&field.dataset.action&&!dialog.open&&sameView&&!steward.contains(field)&&!document.contains(field)){
    const match=[...view.querySelectorAll("button[data-action]")].find(b=>b.dataset.action===field.dataset.action&&b.dataset.id===field.dataset.id&&b.getClientRects().length&&!b.disabled);
    if(document.activeElement===document.body)match?.focus({preventScroll:true});
  }
  if(stream&&!keepStream&&sameThread)stream.scrollTop=stream.scrollHeight;
  if(expanded&&view.querySelector(".dy-list"))view.querySelector(".dy-list").open=true;
  updateWarning();
  updateSaveStatus();
  if(page==="review")void refreshAnalytics();
  if(!agentBusy&&!steward.contains(document.activeElement))stewardView();
  syncDraftControls();
  finishMotion(sameView);
}
function need(value,message){if(!String(value??"").trim())throw Error(message);return String(value).trim()}
function update(){
  persist();
  render();
}
function extractLine(text){
  return cut(text.trim().split(/[\n。]/).find(Boolean)||text,95);
}
function actFile(kind){
  filePurpose=kind;
  const node=document.querySelector("#file-input");
  node.accept=".txt,.md,.json,text/plain,text/markdown,application/json";
  node.value="";
  node.click();
}
function addMaterial(row){
  if(row.externalId&&s.materials.some(m=>m.externalId===row.externalId&&m.source===row.source))return null;
  const m={status:"active",id:uid(),...row};s.materials.unshift(m);return m;
}
async function materialImportId(row){
  if(row.externalId)return row.externalId;
  const normalizedText=String(row.text).replace(/\r\n?/g,"\n").trim();
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(normalizedText));
  return "file:"+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
}
const taskFields=["step","mode","brief","picked","topics","focus","chosen","draft","threads","discussion","sourceFilter"];
function captureTask(){
  return Object.fromEntries(taskFields.map(key=>[key,clone(s[key])]));
}
function blankTask(){
  return {step:1,mode:"material",brief:"",picked:[],topics:[],focus:"",chosen:null,draft:null,threads:[],discussion:[],sourceFilter:"全部"};
}
function restoreTask(task){
  for(const key of taskFields)s[key]=clone(task[key] ?? blankTask()[key]);
}
function parkTask(){
  if(!s.draft&&!s.chosen&&!s.topics.length&&!s.picked.length&&!s.brief&&!s.discussion.length)return;
  const title=s.chosen?.title||selectedMats()[0]?.title||s.brief||cut(s.discussion[0]?.text||"未命名创作",28);
  (s.taskArchive ||= []).unshift({id:uid(),workspace:s.workspaceId,title,at:new Date().toISOString(),state:captureTask()});
}
function newTask(){
  parkTask();
  clearCreationInputs();
  showConversationPane("create","main");
  restoreTask(blankTask());
  persist();go("create");
  tell("已打开空白创作。上一次进度可从创作记录进入。");
}
function taskHistory(){
  const visible=(s.taskArchive||[]).filter(t=>t.workspace===s.workspaceId);
  modal("创作记录",line("工作区",workspace().name)+
    (visible.length?visible.map(t=>`<div class="task-card"><div><strong>${esc(t.title)}</strong><small class="muted">${esc(t.at.slice(0,10))} · ${["素材","选题","口播"][t.state.step-1]}</small></div>${btn("继续创作","task-resume",t.id,"","F75")}</div>`).join(""):empty("新建创作时，这里的记录会保存上一次进度。")));
}
function switchWorkspace(id){
  if(id===s.workspaceId)return;
  (s.jobs ||= {})[s.workspaceId]=captureTask();
  clearCreationInputs();
  restoreTask(s.jobs[id] || blankTask());
  s.workspaceId=id;
  showConversationPane("create","main");
}
function clearCreationInputs(){
  composingTask=false;
  for(const key of composerDrafts.keys()){
    if(key.startsWith(`create:${s.workspaceId}:`))composerDrafts.delete(key);
  }
}
function commandResults(query){
  const parts=query.toLowerCase().split(/\s+/).filter(Boolean);
  const results=[
    ...navItems.map(([id,glyph,label])=>({action:"command-page",id,glyph,label,meta:"打开页面"})),
    {action:"command-page",id:"coverage",glyph:"list-checks",label:"功能索引",meta:"需求与原型覆盖"},
    {action:"command-references",id:"",glyph:"external-link",label:"设计参考",meta:"前端组件来源"},
    ...s.materials.filter(m=>m.status==="active").map(m=>({action:"command-material",id:m.id,glyph:"file-text",label:m.title,meta:"素材 · "+m.usage,keywords:m.labels+" "+m.text})),
    ...s.works.filter(w=>!w.archived).map(w=>({action:"command-work",id:w.id,glyph:"clapperboard",label:w.title,meta:"作品 · "+w.status}))
  ].filter(row=>parts.every(term=>[row.label,row.meta,row.keywords||""].join(" ").toLowerCase().includes(term)));
  return results.slice(0,16).map(row=>`<button class="command-item" type="button" data-action="${row.action}" data-id="${esc(row.id)}">${icon(row.glyph)}<span class="command-label"><strong>${esc(row.label)}</strong><small>${esc(row.meta)}</small></span>${icon("chevron-right")}</button>`).join("")||empty("没有匹配项。试试素材标题、作品名或页面名。");
}
function openCommand(){
  modal("搜索或跳转",`<input id="command-input" data-feature="F73" placeholder="搜索页面、素材、作品" aria-label="搜索页面、素材、作品"><div id="command-results" class="command-options">${commandResults("")}</div>`);
  document.querySelector("#command-input").focus();
}
function openReferences(){
  const rows=[
    ["shadcn/ui","Sidebar、Command、Tabs；导航分组、快速跳转和状态切换。","https://github.com/shadcn-ui/ui"],
    ["Vercel AI Elements","Prompt Input、Sources；共创操作与引用依据分区。","https://github.com/vercel/ai-elements"],
    ["Tremor","BarList；比较图同时呈现指标值和样本口径。","https://github.com/tremorlabs/tremor"],
    ["Lucide","本地内嵌矢量图标，支持双击 HTML 离线打开。","https://github.com/lucide-icons/lucide"]
  ];
  modal("设计参考",rows.map(([name,desc,url])=>`<div class="task-card"><div><strong>${esc(name)}</strong><small class="muted">${esc(desc)}</small></div>${safeLink(url,"GitHub")}</div>`).join(""));
}
function openWorkspace(id="",suggestion=null){
  const w=get(s.workspaces,id)||suggestion||{};
  modal(id?"工作区设置":"新建工作区",
    labeled("工作区名称",input("name",w.name,'required maxlength="40"'))+
    `<div class="twocol">${labeled("发布渠道",select("channel",["抖音","视频号","小红书","其他渠道"],w.channel))}${labeled("内容目标",select("goal",["收藏率","评论率","有效咨询","播放"],w.goal))}</div>`+
    labeled("目标受众",input("audience",w.audience,"required"))+labeled("内容方向",input("direction",w.direction,"required"))+
    labeled("公开边界",input("boundary",w.boundary)),id?"保存工作区":"创建工作区",f=>{
      const row={id:id||uid(),...f,name:need(f.name,"请输入工作区名称。")};
      if(s.workspaces.some(x=>x.id!==id&&x.name===row.name))throw Error("使用了相同的工作区名称，请改一个名字。");
      if(id)Object.assign(w,row);else{s.workspaces.push(row);switchWorkspace(row.id);}
      tell("工作区已保存。");
    });
}
function materialForm(id=""){
  const m=get(s.materials,id)||{};
  modal(id?"编辑素材":"新素材",labeled("标题",input("title",m.title,'required maxlength="120"'))+labeled("原始内容",textArea("text",m.text,'required maxlength="50000" rows="8"'))+
    `<div class="twocol">${labeled("标签（逗号分隔）",input("labels",m.labels))}${labeled("使用范围",select("usage",["创作","提炼","双用"],m.usage))}</div>`+
    labeled("来源",input("source",m.source||"手工记录","required"))+ (m.externalId?line("源记录 ID",m.externalId):"")+
    `<div class="note"><p>创作用途会出现在选题和口播的素材选择中。若材料仅可用于访谈分析，请选「提炼」。</p></div>`, "保存素材", f=>{
      const row={...f,title:need(f.title,"请填写标题。"),text:need(f.text,"请填写原始内容。"),source:need(f.source,"请填写来源。"),labels:materialLabels(f).join(",")};
      if(id){Object.assign(m,row);if(m.usage==="提炼")s.picked=s.picked.filter(key=>key!==id);}
      else{const created=addMaterial(row);if(created)s.materialFocus=created.id;}
      tell("素材已保存。");
    });
}
function memoryForm(id=""){
  const row=get(s.memory,id)||{};
  modal(id?"编辑 IP 记忆":"新增 IP 记忆",
    labeled("类型",select("type",["表达习惯","判断方式","能力案例","人物故事","公开边界","品牌价值","品牌定位"],row.type))+
    labeled("记忆内容",textArea("text",row.text,'required maxlength="600" rows="4"'))+labeled("证据与来源",textArea("evidence",row.evidence,'required maxlength="2500" rows="4"'))+
    (row.evidenceRef?line("已关联原文",row.evidenceRef.title):"")+
    `<div class="twocol">${labeled("适用范围",select("scope",["通用","口播","仅提炼",...s.workspaces.map(w=>w.name)],row.scope))}${labeled("确认状态",select("state",["候选","自述","确认","停用"],row.state))}</div>`, "保存记忆",f=>{
      const fields={...f,text:need(f.text,"请填写能复用的记忆。"),evidence:need(f.evidence,"请记录原话、案例或来源。")};
      if(id){
        if(row.evidence!==fields.evidence)delete row.evidenceRef;
        Object.assign(row,fields);
      }else s.memory.unshift({id:uid(),...fields});
      tell("记忆已保存。启用新版本后应用到创作。");
    });
}
async function suggestTopicEdit(topic,request:string){
  if(!activeSkill("选题"))throw Error("请先在设置启用选题 Skill。");
  const current=workspace(), snapshot=JSON.stringify(topic);
  const materials=topic.materialIds.map(key=>get(s.materials,key)).filter(m=>m?.status==="active"&&m.usage!=="提炼");
  if(!materials.length)throw Error("原始素材不再可用，请补充素材。");
  const response=await modelAction("正在改选题","rewrite_topic",{topic,request,workspace:current,materials,activeSkill:activeSkill("选题")});
  if(page!=="create"||s.step!==2||workspace().id!==current.id||get(s.topics,topic.id)!==topic||JSON.stringify(topic)!==snapshot){
    throw Error("选题或工作区已切换，建议未应用到当前任务。");
  }
  const suggestion={...topic,...response.result,materialIds:topic.materialIds,hotUrl:topic.hotUrl,hotRef:topic.hotRef,rewriteRequest:request,rewriteNote:runLabel(response)};
  openTopicEdit(topic.id,false,suggestion);
}
function openTopicEdit(id,assist=false,suggestion){
  const topic=get(s.topics,id);
  if(!topic)return;
  if(assist){
    modal("尝试另一种叙述",line("当前标题",topic.title)+labeled("改动方向",select("style",["提高具体性","突出观众问题","突出经验复盘"],"提高具体性"))+labeled("额外说明（可选）",textArea("request","","placeholder='希望保留或删掉哪个角度？'")),"生成修改建议",async f=>{
      await suggestTopicEdit(topic,[f.style,f.request].filter(Boolean).join("；"));
      return false;
    });
    return;
  }
  const t=suggestion||topic;
  modal("选题详情与编辑",labeled("标题",input("title",t.title,"required"))+labeled("角度／核心观点",textArea("angle",t.angle,"required"))+
    labeled("受众",input("audience",t.audience,"required"))+labeled("吸引点",textArea("reason",t.reason,"required"))+
    labeled("开场白",textArea("hook",t.hook||""))+labeled("观众收获",textArea("promise",t.promise||""))+labeled("口播结构",textArea("beats",t.beats||""))+
    labeled("待补信息",input("gap",t.gap))+
    labeled("已核实的补充证据",textArea("evidenceNote",t.evidenceNote,"placeholder='你核对过的具体记录、数字或观察；没有就留空'"))+
    (t.rewriteNote?line("本次修改备注",t.rewriteNote):""), "保存选题", f=>{
      const {promise,beats,rewriteRequest,rewriteNote}=t;
      Object.assign(topic,{promise,beats,rewriteRequest,rewriteNote},f,{status:"候选",curated:true});
      for(const key of ["scores","pick","editor","experiment","ipFit"])delete topic[key];
      clearComposer("topic",id);
      tell("已保存候选修改，确认后应用到下一份口播。");
    });
}
function safeLink(url,label){
  const safe=urlOf(url);
  return safe?`<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${esc(label||safe)}</a>`:"";
}
function openDraftEvidence(){
  const topic=s.chosen;
  if(!topic){tell("请先确认一个选题。");return;}
  const previous=topic.evidenceNote||"";
  const questions=draftMissing(s.draft?.missing);
  modal("补充口播细节",
    `<div class="note"><strong>选一个有记录的细节补进去</strong>${draftEvidenceList(questions.length?questions:detailQuestions)}</div>`+
    labeled("你确认过的经过、动作和结果",textArea("evidence",previous,'rows="6" maxlength="3000" placeholder="写下你当时看见了什么、具体做了什么，以及哪条记录支持这个判断"')),
    "保存并生成成稿",async f=>{
      if(s.chosen!==topic||page!=="create"||s.step!==3)throw Error("当前选题已切换，请重新打开补充细节。");
      const next=f.evidence.trim();
      if(currentJob||writingTopic)throw Error("请等当前任务完成。");
      rememberEvidence(next);
      dialog.close();
      await autoDraft();
      return false;
    });
  const save=document.createElement("button");
  save.type="button";save.textContent="只保存细节";save.className="btn";
  save.onclick=()=>{
    if(s.chosen!==topic)return;
    rememberEvidence(dialog.querySelector("[name=evidence]").value.trim());
    dialog.close();update();tell("已保存，点击生成成稿即可使用。");
  };
  dialog.querySelector(".dialog-foot").prepend(save);
}
function draftVersion(draft){
  const {current,text,ipVersion,skill,voice,generator,duration,evidenceNote,missing,mode,turnIds,lengthNotice}=draft;
  return {version:current,text,ipVersion,skill,voice,generator,duration,evidenceNote,missing,mode,turnIds,lengthNotice};
}
async function autoDraft(){
  const t=s.chosen;
  if(!t)return tell("请先确认选题。");
  if(currentJob||writingTopic)return tell("上一项任务还在运行，请稍后再生成。");
  if(!activeSkill("口播"))return tell("请在设置中启用口播 Skill。");
  addDraftInput();
  const used=chosenSources();
  const turns=selectedTurns().map(({id,text})=>({id,text,topicId:t.id,from:"我",stage:"口播"}));
  if(!used.length&&!turns.length&&!t.evidenceNote)return tell("没有可用资料，请补充事实再生成。");
  const usableMemory=styleSkill().filter(m=>["口播","通用",workspace().name].includes(m.scope));
  const voice=usableMemory.find(m=>m.type==="表达习惯")||usableMemory[0];
  const old=s.draft;
  const oldText=old?.text, oldVersion=old?.current, ipVersion=s.ipVersion, skill=labelSkill("口播"), workspaceId=s.workspaceId;
  const evidenceNote=t.evidenceNote||"", duration=draftDuration(t);
  const turnIds=turns.map(m=>m.id);
  const expected=JSON.stringify([turnIds,used.map(m=>[m.id,m.text])]);
  writingTopic=t;
  draftMessages.delete(t);
  update();
  try{
    const result=await modelAction("正在生成口播成稿","draft",{complete:true,topic:t,workspace:workspace(),materials:used,
      authorTurns:turns,previousText:oldText||"",memories:usableMemory,activeSkill:activeSkill("口播"),duration});
    if(s.workspaceId!==workspaceId||s.chosen!==t||s.draft!==old||s.draft?.text!==oldText||s.draft?.current!==oldVersion||
       (t.evidenceNote||"")!==evidenceNote||draftDuration(t)!==duration||s.ipVersion!==ipVersion||
       expected!==JSON.stringify([selectedTurns().map(m=>m.id),chosenSources().map(m=>[m.id,m.text])])){
      throw Error("生成期间稿件或资料发生变化。已保留你的修改，请重新生成。");
    }
    if(result.provider==="local-fallback"||result.result.mode!=="complete")throw Error(result.fallbackReason||"服务没有返回成稿。请检查模型配置。");
    const text=need(result.result.text,"模型没有生成口播正文。");
    if(hasBlanks(text)||text===oldText)throw Error("返回的正文仍有占位或与原文相同，旧稿已保留。");
    s.draft={id:uid(),text,checked:false,current:(old?.current||0)+1,ipVersion,skill,voice:voice?.text||"基础口语",
      generator:runLabel(result),lengthNotice:result.result.lengthNotice,mode:"complete",duration,evidenceNote,turnIds,missing:[],history:old?(old.history?.at(-1)?.text===old.text?[...old.history]:[...(old.history||[]),draftVersion(old)]):[]};
    composingTask=false;
    tell("已打开口播成稿 v"+s.draft.current+"，请通读核对。");
  }catch(error){
    draftMessages.set(t,error.message||"生成失败，请重试。");
    tell(error.message);
  }finally{
    writingTopic=null;
    if(s.chosen===t){update();revealDraft();const log=view.querySelector("[data-conversation-stream]");if(log)log.scrollTop=log.scrollHeight;if(!await flushState())tell("本页已更新，尚未写入数据库，请检查保存状态。")}
  }
}
function archiveDraft(){
  if(!s.draft)return;
  if(s.draft.history.at(-1)?.text!==s.draft.text)s.draft.history.push(draftVersion(s.draft));
  s.draft.current++;
}
function visibleParagraphs(text){
  const parts=text.split(/(\n[ \t]*\n+)/);
  return parts.map((value,index)=>({value,index})).filter(row=>row.index%2===0&&row.value.trim());
}
let annotation=null;
const currentAnnotation=()=>annotation&&annotation.id===s.draft?.id&&annotation.workspaceId===s.workspaceId?annotation:null;
function captureSelection(){
  const field=view.querySelector("#script-text"), button=view.querySelector('[data-action="annotate"]');
  if(!field||!button)return;
  const start=field.selectionStart,end=field.selectionEnd;
  const length=field.value.slice(start,end).trim().length;
  button.hidden=true;
  if(!length||document.activeElement!==field||currentAnnotation())return;
  const mirror=markSelection({text:field.value,start,end});
  const mark=mirror?.querySelector("mark");
  if(!mark)return;
  const rect=field.getBoundingClientRect();
  const lines=Array.from(mark.getClientRects()).filter(r=>r.bottom>rect.top&&r.top<rect.bottom);
  if(!lines.length)return;
  const edge=field.selectionDirection==="backward"?lines[0]:lines.at(-1);
  button.hidden=false;
  button.style.left=Math.max(6,Math.min(field.clientWidth-button.offsetWidth-6,(edge.left+edge.right)/2-rect.left-button.offsetWidth/2))+"px";
  const above=edge.top-rect.top>button.offsetHeight+9;
  button.style.top=(above?edge.top-rect.top-button.offsetHeight-6:edge.bottom-rect.top+6)+"px";
  button.classList.toggle("under",!above);
}
function markSelection(measure=null){
  const field=view.querySelector("#script-text"),mirror=view.querySelector(".draft-highlight"),note=measure||currentAnnotation();
  if(!field||!mirror)return;
  mirror.classList.toggle("measuring",!!measure);
  mirror.hidden=!note||note.text!==field.value;
  if(mirror.hidden)return;
  const style=getComputedStyle(field);
  for(const name of ["font","letterSpacing","lineHeight","textIndent","padding","wordBreak","overflowWrap","whiteSpace","tabSize","textAlign"])mirror.style[name]=style[name];
  mirror.style.width=field.clientWidth+"px";
  mirror.style.height=field.clientHeight+"px";
  mirror.style.left=field.clientLeft+"px";mirror.style.top=field.clientTop+"px";
  mirror.innerHTML=esc(note.text.slice(0,note.start))+"<mark>"+esc(note.text.slice(note.start,note.end))+"</mark>"+esc(note.text.slice(note.end))+"\n";
  mirror.scrollTop=field.scrollTop;return mirror;
}
function annotate(){
  const field=view.querySelector("#script-text"),d=s.draft;
  if(!d||!field||field.value!==d.text)return tell("正文已变化，请重新选中。");
  const raw=field.value.slice(field.selectionStart,field.selectionEnd);
  if(!raw.trim())return tell("先选中需要改写的文字。");
  if(raw.trim().length>5000)return tell("每次最多批注 5000 字，请缩小选区。");
  const start=field.selectionStart+raw.length-raw.trimStart().length;
  annotation={start,end:start+raw.trim().length,id:d.id,text:d.text,workspaceId:s.workspaceId};
  composingTask=false;showConversationPane("create","aside");render();
  const input=view.querySelector("#annotation-composer textarea");
  input?.focus({preventScroll:true});
  input?.form.scrollIntoView({block:"nearest"});
}
function annotationForm(note){
  return `<form id="annotation-composer" class="annotation-form">
    <div class="annotation-cap"><strong>${icon("sparkles")}局部修改</strong><small>${note.end-note.start} 字</small>${btn("取消","annotation-clear","","ghost")}</div>
    ${createInput("revision-text","这句话怎么改？",createKey("annotation",note.id))}
    <div class="composer-actions"><div class="row">${["更口语","精简","更具体"].map(p=>btn(p,"annotation-hint",p,"ghost")).join("")}</div>
      <button class="btn primary" type="submit" data-feature="F41">${icon("send")}预览</button></div></form>`;
}
document.addEventListener("select",e=>{if(e.target.id==="script-text")captureSelection()},true);
document.addEventListener("selectionchange",()=>{if(document.activeElement?.id==="script-text")captureSelection()});
document.addEventListener("scroll",e=>{if(e.target.id==="script-text"){const mirror=view.querySelector(".draft-highlight");if(mirror)mirror.scrollTop=e.target.scrollTop;if(!currentAnnotation())captureSelection()}},true);
const markerObserver=new ResizeObserver(()=>{markSelection();captureSelection()});
document.addEventListener("pointerdown",e=>{
  if(e.target.closest(".selection-pop")){e.preventDefault();return}
  if(e.target.id!=="script-text"){const button=view.querySelector(".selection-pop");if(button)button.hidden=true}
});
document.addEventListener("keydown",e=>{
  if(e.target.id==="script-text"&&e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();annotate()}
  if(e.key==="Escape"&&e.target.closest("#annotation-composer"))void invokeAction("annotation-clear");
});

async function startDraftRevision(){
  const d=s.draft;
  if(!d)return;
  const note=currentAnnotation();
  if(note){
    if(d.text!==note.text)return tell("正文已变化，请重新选中。");
    const request=val("revision-text");
    if(!request)return tell("写下你希望改动的地方。");
    if(!activeSkill("口播"))return tell("请在设置中启用口播 Skill。");
    return showDraftRevision({...note,note,request,recipe:"按批注修改选区"},0);
  }
  const paragraphs=visibleParagraphs(d.text);
  if(!paragraphs.length){tell("请先填写要修改的正文。");return;}
  const recipe=val("revision-recipe"),request=val("revision-text");
  const rows=paragraphs.map((row,index)=>`<option value="${row.index}">第 ${index+1} 段 · ${esc(cut(row.value,32))}</option>`).join("");
  const snapshot={id:d.id,text:d.text,recipe,request,workspaceId:s.workspaceId};
  modal("选择要处理的段落",labeled("段落",`<select name="part">${rows}</select>`)+line("处理方式",recipe)+(request?line("改动备注",request):""),"查看修改预览",async f=>{
    await showDraftRevision(snapshot,Number(f.part));
    return false;
  });
}
async function showDraftRevision(snapshot,index){
  const parts=snapshot.text.split(/(\n[ \t]*\n+)/);
  const local=!!snapshot.note;
  const start=local?snapshot.start:parts.slice(0,index).join("").length;
  const end=local?snapshot.end:start+parts[index].length;
  const original=snapshot.text.slice(start,end);
  const rangeName=local?"选中内容":"第 "+(index/2+1)+" 段";
  const response=await modelAction("正在修改段落","rewrite_paragraph",{paragraph:original,before:snapshot.text.slice(Math.max(0,start-260),start),after:snapshot.text.slice(end,end+260),voice:s.draft.voice,request:snapshot.request,recipe:snapshot.recipe,topic:s.chosen,workspace:workspace(),activeSkill:activeSkill("口播")});
  if((local&&annotation!==snapshot.note)||page!=="create"||s.step!==3||s.workspaceId!==snapshot.workspaceId||s.draft?.id!==snapshot.id||s.draft.text!==snapshot.text){
    throw Error("稿件或工作区已变化，请重新选段。");
  }
  const proposed=need(response.result.text,"模型没有返回段落。");
  modal("核对局部改动",line("改前",original)+labeled("改后（可继续编辑）",textArea("replacement",proposed,"required data-feature=F83"))+
    line("生成方式",runLabel(response))+(original===proposed?empty("该段没有匹配的改动，可在上方手动调整。"):"")+
    (snapshot.request?line("改动备注",snapshot.request):""),local?"替换选中内容":"应用到这一段",f=>{
      const d=s.draft;
      if((local&&annotation!==snapshot.note)||d?.id!==snapshot.id||d.text!==snapshot.text)throw Error("正文已经变化，请重新选段预览。");
      if(!f.replacement.trim())throw Error("修改内容不能为空。");
      if(f.replacement===original)throw Error("这一段尚未变化。");
      archiveDraft();
      d.text=snapshot.text.slice(0,start)+f.replacement+snapshot.text.slice(end);
      if(local){
        annotation=null;composingTask=false;
        if(val("revision-text")===snapshot.request)clearComposer("annotation",d.id);
        showConversationPane("create","aside");
        requestAnimationFrame(()=>{
          const field=view.querySelector("#script-text");
          if(field&&field.value===d.text){field.focus({preventScroll:true});field.setSelectionRange(start+f.replacement.length,start+f.replacement.length);captureSelection()}
        });
      }
      d.checked=false;
      s.threads.push({from:"我",text:local?`批注「${original}」 · ${snapshot.request}`:snapshot.request||`请处理第 ${index/2+1} 段：${snapshot.recipe}`});
      s.threads.push({from:"创作助手",text:`调整已应用到${rangeName}，其余原文保留。版本 v${d.current} · ${runLabel(response)}`});
      if(!local)clearComposer("revision",d.id);
      tell("已应用局部改动。请复核事实后定稿。");
    });
}
function openTopicComparison(){
  const topics=comparedTopics();
  if(topics.length<2){tell("先加入至少两个想比较的角度。");return;}
  const columns=topics.map(topic=>{
    const evidence=topicEvidence(topic), snippet=evidence.proof[0]||evidence.anchors[0];
    return `<article class="memory topic-compare-card">${tag(evidence.label,evidence.covered?"neutral":"warn")}<h3>${esc(topic.title)}</h3>${line("观众能带走",topicPlan(topic).promise)}${line("主要片段",snippet?.quote||"待选择可用素材")}${line("仍需核实",topic.evidenceNote?"已提供补充证据":topic.gap||"核对表达细节")}${line("叙述顺序",topicPlan(topic).beats)}${btn("查看这个角度","topic-compare-open",topic.id,"","F33")}</article>`;
  }).join("");
  modal("候选角度对照",`<div class="topic-compare-grid">${columns}</div>`);
}
function mergeCandidateRun(rows){
  const kept=s.topics.filter(t=>t.kept||t.curated||t.status==="已确认"||shortlist().includes(t.id));
  const additions=rows.filter(row=>!kept.some(t=>t.title===row.title&&t.group===row.group&&t.hotRef===row.hotRef&&t.materialIds.join("\0")===row.materialIds.join("\0")));
  for(const prior of kept)prior.trial=rows.some(row=>row.group===prior.group&&row.trial);
  return [...additions,...kept];
}
function cloneTopic(item){
  const previous=s.chosen?.id;
  s.chosen=clone(item);
  item.status="已确认";
  s.topics.filter(t=>t.id!==item.id&&t.status==="已确认").forEach(t=>t.status="候选");
  if(s.draft&&previous!==item.id){
    (s.savedDrafts ||= []).push({...clone(s.draft),topic:previous});
    s.draft=null;s.threads=[];
  }
  setStep(3);
}
function finalWork(){
  const d=s.draft,t=s.chosen;
  if(draftBlocker())return tell(draftBlocker());
  if(!d.checked){tell("请核对事实、处理方括号占位内容，再定稿。");return;}
  if(!d.text.trim()){tell("请填写口播内容。");return;}
  if(s.works.some(item=>item.draftId===d.id&&item.script===d.text)){tell("这一版本已在作品池。");return;}
  const active=s.activeRule;
  const eligibleRule=active?.workspace===workspace().id&&(!active.channel||active.channel===workspace().channel)&&t.group===active.group&&!active.retained&&trialAssignedCount(active)<2;
  s.works.unshift({id:uid(),draftId:d.id,title:t.title,topic:t.title,group:t.group,workspace:workspace().id,channel:workspace().channel,status:"待发布",script:d.text,
    draftScript:d.text,topicSnapshot:clone(t),materialIds:[...t.materialIds],ipVersion:d.ipVersion,skill:labelSkill("选题")+" · "+d.skill,source:"本地定稿",link:"",date:"",snapshots:[],paid:false,rule:eligibleRule?active.version:""});
  persist();go("works");tell("已入作品池，接下来可登记发布。");
}
function workDetails(w){
  if(!w)return;
  const snaps=w.snapshots.map((v,i)=>({v,i})).sort((a,b)=>b.v.asOf.localeCompare(a.v.asOf)||b.v.hours-a.v.hours).map(({v,i})=>`<div class="memory"><div class="row between"><strong>${fmt(v.hours)} 小时快照</strong><span class="ops-meta">${esc(v.asOf)} · ${esc(v.source)}</span></div><p>播放 ${fmt(v.views)} · 收藏 ${fmt(v.saves)} · 评论 ${fmt(v.comments)} · 有效咨询 ${fmt(v.inquiries)}</p>${btn("修订快照","snapshot-edit",w.id+"|"+i,"","F51")}</div>`).join("");
  const state=workStatus(w), topology=w.topicSnapshot;
  const tracking=w.rule?tag(w.rule,"neutral"):"";
  modal(w.title, `<div class="row">${tag(state)}${tag(w.source,"neutral")}${tracking}${safeLink(w.link,"打开发布链接")}</div>
  <div class="ops-lineage vspace" aria-label="作品来源链路"><div><span>素材</span><strong>${w.materialIds.length} 条</strong></div><div><span>选题</span><strong>${esc(w.group)}</strong></div><div><span>IP 版本</span><strong>v${fmt(w.ipVersion)}</strong></div><div><span>表现快照</span><strong>${w.snapshots.length} 条</strong></div></div>
  ${line("选题与素材",w.topic+" · "+w.materialIds.map(i=>get(s.materials,i)?.title||"已移除").join("、"))}${topology?.decision?.reason?line("选题确认备注",topology.decision.reason):""}${topology?.evidenceNote?line("已补充的依据",topology.evidenceNote):""}${line("运行版本",w.skill)}${w.date?line("发布记录",`${w.date} · ${w.channel||"未登记渠道"}${w.paid?" · 已投流":""}`):""}
  <details class="ops-disclosure" data-feature="F85"><summary>${w.status==="待发布"?"定稿文本":"实际发布稿"}</summary>${line("全文",w.script)}${w.draftScript&&w.draftScript!==w.script?line("原定稿",w.draftScript):""}</details>
  <div class="row vspace">${btn(w.status==="待发布"?"登记发布":"编辑发布记录","publish",w.id,"","F49")}${btn("新增快照","snapshot",w.id,"primary","F50",w.status==="待发布")}${w.channel==="抖音"?btn("同步抖音","sync-work",w.id,"ghost","F53",w.status==="待发布"):""}</div><div class="stack vspace">${snaps||empty(w.status==="待发布"?"登记发布后即可记录表现。":"还没有数据快照。请按实际观察时间补录，未知指标留空。")}</div>`);
}
function openPublish(w){
  modal("登记发布",labeled("作品链接",input("link",w.link,'type="url" required placeholder="https://..."'))+
    labeled("发布时间",input("date",w.date||datestr(),`type="date" max="${datestr()}" required`))+
    labeled("实际发布稿",textArea("script",w.script,"required"))+
    labeled("投流作品",select("paid",["否","是"],w.paid?"是":"否")),"保存发布信息",f=>{
      if(!urlOf(f.link))throw Error("请输入有效的 HTTP 或 HTTPS 作品链接。");
      if(f.date>datestr())throw Error("请选择已发生的发布日期。");
      if(s.works.some(x=>x.id!==w.id&&x.link===urlOf(f.link)))throw Error("此链接已经关联到另一条作品。");
      if(w.snapshots.some(snap=>snap.asOf<f.date))throw Error("发布日期不能晚于已有数据快照的采集日期。");
      Object.assign(w,{link:urlOf(f.link),date:f.date,draftScript:w.draftScript||w.script,script:f.script,paid:f.paid==="是",status:w.snapshots.length?"可复盘":"待补数"});
    });
}
function snapshotForm(w,index=-1){
  if(w.status==="待发布"){tell("请先登记发布信息。");return;}
  const snap=w.snapshots[index]||{};
  const num=(key,label,required=false)=>labeled(label,input(key,snap[key],`type="number" min="0" step="1" ${required?"required":""}`));
  modal(index<0?"新增数据快照":"修订数据快照",`<div class="ops-inline-caption">${esc(w.title)} · ${esc(snap.source||"人工录入")}<br>记录采集时的累计指标；未知留空，确认没有时输入 0。</div><div class="twocol">${num("hours","发布后小时数",true)}${labeled("采集日期",input("asOf",snap.asOf||datestr(),`type="date" min="${esc(w.date||"")}" max="${datestr()}" required`))}${num("views","播放")}${num("saves","收藏")}${num("comments","评论")}${num("inquiries","有效咨询")}</div>`, "保存快照",f=>{
    const number=v=>v===""?null:Number(v);
    const v={id:snap.id||uid(),hours:Number(f.hours),asOf:f.asOf,views:number(f.views),saves:number(f.saves),comments:number(f.comments),inquiries:number(f.inquiries),source:snap.source||"人工录入"};
    if([v.views,v.saves,v.comments,v.inquiries].every(x=>x===null))throw Error("请至少填写一项指标。");
    if(f.asOf>datestr()||(w.date&&f.asOf<w.date))throw Error("请填写发布日期起至今天之间的采集日期。");
    const duplicate=w.snapshots.findIndex(item=>item.asOf===v.asOf&&item.hours===v.hours&&item.source===v.source);
    if(duplicate>=0&&index!==duplicate&&index>=0)throw Error("同来源、同日期和观察窗口已有一条快照。");
    if(index>=0)w.snapshots[index]=v;
    else if(duplicate>=0)w.snapshots[duplicate]=v;
    else w.snapshots.push(v);
    w.status="可复盘";tell("数据快照已保存。相同来源与窗口的重复录入会更新原快照。");
  });
}
async function newRule(){
  const c=reviewConfig();
  const rows=analysisRows(c).filter(r=>r.list.length>=3);
  if(rows.length<2){tell("两组各需至少 3 条可比较作品。");return;}
  const form=document.querySelector("#rule-target-form");
  const target=rows.find(row=>row.group===form?.elements.target.value)||rows[0];
  const reference=rows.find(row=>row.group===form?.elements.reference.value)||rows[1];
  if(target.group===reference.group){tell("请选择不同的目标方向和历史参照。");return;}
  if(target.median<=reference.median){tell("目标方向的历史指标尚未超过参照。可以更换方向或补充数据。");return;}
  const evidence=[target,reference].flatMap(r=>r.list.map(x=>({group:r.group,title:x.w.title,measure:x.val,date:x.snap.asOf})));
  const expectedCandidate=s.candidate;
  const result=await modelAction("正在形成试验建议","evolve",{workspace:get(s.workspaces,c.workspace),metric:c.metric,evidence,group:target.group,comparison:reference.group,baseline:reference.median,activeSkill:activeSkill("复盘")});
  if(analyticsKey(reviewConfig())!==analyticsKey(c)||s.candidate!==expectedCandidate){tell("对照条件已变化，未替换当前试验。");return;}
  const version="试验 "+((s.ruleNumber||0)+1);
  s.ruleNumber=(s.ruleNumber||0)+1;
  s.candidate={version,group:target.group,comparison:reference.group,workspace:c.workspace,channel:get(s.workspaces,c.workspace)?.channel,dataset:c.dataset,hours:c.hours,metric:c.metric,baseline:reference.median,
    reason:`${c.metric}中位数 ${metricValue(target.median,c.metric)} 对 ${metricValue(reference.median,c.metric)}，下轮观察两条 ${target.group} 作品。`,
    modelAdvice:result.result.reason,proposal:result.result.proposal,generator:runLabel(result),
    evidence:[target,reference].flatMap(r=>r.list.map(x=>x.w.id)),evidenceValues:evidence};
  update();
}
const val=id=>document.getElementById(id)?.value?.trim()||"";
const confirmAction=(title,message,fn)=>modal(title,`<div class="note warn">${esc(message)}</div>`,"确认",()=>fn());
function loadDemo(){
  confirmAction("载入演示数据","演示素材和六条演示作品会标明来源，并与真实统计分开。已有资料不会被覆盖。",()=>{
    let demoWorkspace=get(s.workspaces,"ai");
    if(!demoWorkspace||demoWorkspace.channel!=="抖音"){
      demoWorkspace=get(s.workspaces,"ai-demo")||{...base.workspaces[0],id:"ai-demo",name:"Autoresearch 演示"};
      if(!get(s.workspaces,demoWorkspace.id))s.workspaces.push(demoWorkspace);
    }
    for(const item of base.materials)if(!get(s.materials,item.id))s.materials.push(clone(item));
    for(const item of sampleWorks())if(!get(s.works,item.id))s.works.push({...item,workspace:demoWorkspace.id});
    s.reviewWorkspace=demoWorkspace.id;
    s.reviewDataset="演示数据";
    if(!s.picked.length&&!s.draft&&!s.chosen){
      switchWorkspace(demoWorkspace.id);
      s.picked=["loop"];s.step=1;
    }
    tell("演示数据已载入，点击生成候选可试用模型。");
  });
}
async function openModels(){
  const data=await getConfig();
  const online="openai-compatible";
  const models=[...new Set([...data.models,data.localModel])];
  modal("模型配置",`
    <div class="model-settings">
      <div class="row between"><span class="muted">当前使用 · ${esc(aiStatus?.model||"本地规则")}</span>${btn("服务与备份","storage-info","","ghost")}</div>
      <div class="provider-tabs">${btn("本机 Ollama","provider","ollama")}${btn("自定义 API","provider",online)}</div>
      <section data-provider="ollama">
        ${labeled("本机模型",select("local",models,data.localModel))}
        <p class="muted">${data.models.length?"已检测到 "+data.models.length+" 个本机模型。推理在本机完成。":"暂未检测到本机模型，请启动 Ollama 后重新打开配置。"}</p>
      </section>
      <section data-provider="${online}">
        ${labeled("服务 URL",input("url",data.url,'type="url" autocomplete="off" placeholder="https://api.example.com/v1" required'))}
        ${labeled("API Key",input("key","",'type="password" autocomplete="new-password" placeholder="'+(data.hasKey?"已保存 · 留空沿用，更换地址需重填":"填写服务商提供的密钥")+'"'))}
        ${labeled("模型名称",input("model",data.model,'placeholder="填写服务商提供的模型 ID" autocomplete="off" required'))}
        <p class="muted">支持 OpenAI 兼容接口，可填基础地址或完整的 /chat/completions 地址。启用后，相关访谈、素材和稿件会发送至该服务。</p>
        <p class="muted">${data.encrypted?"密钥由 Windows 当前用户加密保存。":"此系统使用本机数据库明文存储密钥。"}工作台导出不含密钥。</p>
        ${data.hasKey&&data.provider==="ollama"?btn("清除已存 API 配置","forget-model","","ghost"):""}
      </section>
      <div role="status" id="probe-result">测试仅发送一条简短请求，可能产生少量费用。</div>
    </div>`,"保存并切换",async()=>{await submitModel("save");return false});
  const form=dialog.querySelector("form");
  form.querySelector(".dialog-foot").prepend(Object.assign(document.createElement("button"),{type:"button",className:"btn",textContent:"测试连接",onclick:()=>submitModel("test")}));
  form.oninput=()=>{form.querySelector("#probe-result").textContent="配置已修改，可重新测试连接。"};

  chooseProvider(data.provider===online?online:"ollama");

}
function chooseProvider(kind){
  const root=dialog.querySelector(".model-settings");
  if(!root||root.dataset.busy)return;
  root.dataset.kind=kind;
  root.querySelectorAll("[data-provider]").forEach(block=>{
    block.hidden=block.dataset.provider!==kind;
    block.querySelectorAll("input, select").forEach(el=>el.disabled=block.hidden);
  });
  root.querySelectorAll("[data-action=provider]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===kind)));
  root.querySelector("#probe-result").textContent="测试仅发送一条简短请求，可能产生少量费用。";
}
async function submitModel(operation){
  const root=dialog.querySelector(".model-settings");
  if(!root||root.dataset.busy||!root.closest("form").reportValidity())return;
  const provider=root.dataset.kind;
  const status=root.querySelector("#probe-result");
  const values=Object.fromEntries(new FormData(root.closest("form")));
  root.dataset.busy="1";
  const controls=[...dialog.querySelectorAll("input:enabled,select:enabled,button:enabled")];
  controls.forEach(b=>b.disabled=true);
  status.textContent=operation==="test"?"正在等待模型回答…":"正在验证并切换模型…";
  try{
    const res=await configureModel(provider==="ollama"?{operation,provider,model:values.local}:{operation,provider,...values});
    if(operation==="test"){status.textContent="连接成功 · "+res.model+" 已响应，当前配置未变。";return;}
    await loadProviders();
    if(root.isConnected)dialog.close();
    tell("已切换到 "+res.model+"，下一次调用生效。");
  }catch(error){status.textContent="未更改配置 · "+error.message}
  finally{delete root.dataset.busy;controls.forEach(b=>b.disabled=false);}
}
dialog.addEventListener("close",()=>{const field=dialog.querySelector('.model-settings [name="key"]');if(field)field.value=""});
dialog.addEventListener("cancel",e=>{if(dialog.querySelector(".model-settings[data-busy]"))e.preventDefault()});
async function showStorageStatus(){
  await loadProviders();
  const status=aiStatus?`${aiStatus.provider}${aiStatus.model?" · "+aiStatus.model:""}`:"当前无法读取模型状态。";
  const sources=(aiStatus?.skills||[]).map(v=>line(v.name,`${v.revision||"未取到版本"} · ${(v.files||[]).join("、")}`));
  modal("保存与模型状态",line("数据库",warning||"工作台以 SQLite 保存，浏览器仅保留尚未提交的故障恢复草稿。")+
    line("模型",status)+ (aiStatus?.reason?line("说明",aiStatus.reason):"")+
    line("热点检索",integrations?.search.enabled?integrations.search.provider:"当前未配置或不可用")+
    line("抖音同步",integrations?.douyin.configured?integrations.douyin.provider:"尚未配置授权，可用手动录入")+
    sources.join("")+`<div class="row vspace">${btn("导出备份","export","","","F71")}${btn("导入备份","file","backup","","F71")}</div>`);
}
const actions={
  go:id=>go(id),
  step:id=>setStep(Number(id)),
  "conversation-pane":id=>{const [screen,pane]=id.split(":");showConversationPane(screen,pane);},
  "show-script":()=>{showConversationPane("create","aside");document.querySelector("#script-text")?.focus();},
  close:()=>dialog.close(),
  command:openCommand,
  "command-page":id=>{dialog.close();go(id)},
  "command-references":openReferences,
  "command-material":id=>{dialog.close();go("materials");actions["material-view"](id)},
  "command-work":id=>{dialog.close();go("works");actions["work-view"](id)},
  "task-new":newTask,
  "task-history":taskHistory,
  "load-demo":loadDemo,
  "storage-retry":async()=>{
    if(blockedByConflict){tell("请导出本页草稿后载入数据库版本。");return;}
    if(await flushState())tell("数据库已同步。");
  },
  "storage-reload":()=>modal("载入数据库版本",empty("这会放弃当前页面尚未提交的编辑。如果要保留，请先导出备份。"),"载入",async()=>{
    const envelope=await getState();
    pendingSave=null;blockedByConflict=false;revision=envelope.revision;s=hydrate(envelope.state);
    writeRecovery(null);warning="";analyticsResult=null;
    tell("已载入 SQLite 中的版本。");
  }),
  "task-resume":id=>{
    const record=get(s.taskArchive||[],id);
    if(!record||record.workspace!==s.workspaceId)return;
    parkTask();
    clearCreationInputs();
    s.taskArchive=s.taskArchive.filter(task=>task.id!==id);
    restoreTask(record.state);
    dialog.close();persist();go("create");tell("已恢复这次创作。");
  },
  file:id=>actFile(id),
  "account":()=>modal("账号主体",labeled("主体类型",select("type",["个人","公司"],s.account.type))+labeled("账号名称",input("name",s.account.name,"required")),"保存账号",f=>s.account=f),
  "workspace-edit":id=>openWorkspace(id),
  "workspace-open":id=>{switchWorkspace(id);persist();go("create")},
  "workspace-guide":()=>modal("Agent 引导创建工作区",labeled("主要想分享什么？",input("direction","","required"))+labeled("你想讲给谁？",input("audience","","required"))+labeled("准备发到哪里？",select("channel",["抖音","视频号","小红书","其他渠道"])),"生成配置草案",f=>setTimeout(()=>openWorkspace("",{...f,name:cut(f.direction,20),goal:"收藏率",boundary:"仅使用本人授权的素材"}),0)),
  "workspace-delete":id=>{
    if(s.workspaces.length<2||s.works.some(w=>w.workspace===id)){tell("至少保留一个工作区，有作品引用的工作区保留以供追溯。");return;}
    confirmAction("删除工作区","该工作区及其本轮创作草稿将移除。",()=>{
      if(id===s.workspaceId)switchWorkspace(s.workspaces.find(w=>w.id!==id).id);
      s.workspaces=s.workspaces.filter(w=>w.id!==id);
      if(s.jobs)delete s.jobs[id];
      if(s.topicShortlists)delete s.topicShortlists[id];
      if(s.taskArchive)s.taskArchive=s.taskArchive.filter(task=>task.workspace!==id);
    });
  },
  "mode":id=>{s.mode=id;update()},
  "find-material":()=>{
    const key=val("brief");
    if(!key){tell("请先输入想讲的主题。");return;}
    s.brief=key;
    const words=key.toLowerCase().match(/[a-z]{3,}|[\u4e00-\u9fff]{2}/g)||[];
    const matches=s.materials.filter(m=>m.status==="active"&&m.usage!=="提炼"&&words.some(term=>(m.text+m.title+m.labels).toLowerCase().includes(term)));
    if(!matches.length){tell("未匹配到明确片段，可手动选择或补录素材。");return;}
    s.picked=[...new Set([...s.picked,...matches.map(m=>m.id)])];update();tell(`找到 ${matches.length} 条可能相关素材，请核对。`);
  },
  "quick-material":()=>{
    const text=val(document.querySelector("#quickMaterial")?"quickMaterial":"discussion-text");
    if(!text){tell("先说一件想分享的事。");return;}
    const m=addMaterial({title:cut(extractLine(text),25),text,labels:"",usage:"创作",source:"工作区随手记"});
    clearComposer(document.querySelector("#quickMaterial")?"material":"discuss");
    s.picked.push(m.id);update();
  },
  "pick":id=>{s.picked=s.picked.includes(id)?s.picked.filter(x=>x!==id):[...s.picked,id];update()},
  "generate":async()=>{
    if(!activeSkill("选题")){tell("请先启用选题 Skill。");return;}
    await requestTopics();
  },
  "hot-config":()=>{
    if(!selectedMats().length){tell("先选择一条可创作的素材。");return;}
    modal("热点辅助选题",labeled("回看时间",select("period",["过去 24 小时","过去 7 天","过去 30 天"],s.query||"过去 7 天"))+labeled("关键词",input("query","","required"))+empty("检索公开新闻并合并符合日期要求的人工来源。没有可核对来源时以当前素材出题。"),"查找相关角度",async f=>{
      if(!activeSkill("选题"))throw Error("选题 Skill 已停用。");
      s.query=f.period;
      const hours=f.period==="过去 24 小时"?24:f.period==="过去 30 天"?720:168;
      const query=need(f.query,"请输入检索关键词。");
      const terms=query.toLowerCase().split(/[\s/，、,]+/).filter(Boolean);
      const floor=Date.now()-hours*3600000;
      const manual=s.linkedSources.filter(item=>Date.parse(item.date)>=floor&&terms.some(term=>`${item.title} ${item.url}`.toLowerCase().includes(term)));
      let matches=[];
      try{
        const result=await searchSources(query,hours);
        matches=result.results||[];
      }catch(error){
        tell("联网检索暂不可用，将使用符合时间窗口的已登记来源。");
      }
      const hotSources=[...new Map([...matches,...manual].map(item=>[item.url,{...item,summary:item.description||""}])).values()].slice(0,8);
      if(!await requestTopics(hotSources,false))return false;
      if(!hotSources.length)tell("没有查到符合条件的新闻，候选仅基于已选素材。");
    });
  },
  "source-filter":id=>{s.sourceFilter=id;if(id!=="全部"&&get(s.topics,s.focus)?.source!==id)s.focus=s.topics.find(t=>t.source===id)?.id||"";update()},
  "topic-focus":id=>{s.focus=id;showConversationPane("create","aside");update()},
  "topic-deepen":async id=>{
    const seed=get(s.topics,id);
    if(!seed||!activeSkill("选题"))throw Error("请选中一个方向并启用选题 Skill。");
    if(!seed.materialIds.some(mid=>s.picked.includes(mid)))throw Error("先在素材步骤选回原题素材。");
    await requestTopics([],true,seed);
  },
  "topic-message":async()=>{
    const rows=s.topics.filter(t=>s.sourceFilter==="全部"||t.source===s.sourceFilter);
    const topic=get(rows,s.focus)||rows[0];
    if(!topic){tell("先选一个候选角度。");return;}
    const message=val("topic-message");
    if(!message){tell("输入想改的地方。");return;}
    await suggestTopicEdit(topic,message);
  },
  "topic-shortlist":id=>{
    const ids=shortlist();
    if(!ids.includes(id)&&comparedTopics().length>=3){tell("对照台一次最多比较三个角度。");return;}
    s.topicShortlists[workspace().id]=ids.includes(id)?ids.filter(item=>item!==id):[...ids,id];
    update();
  },
  "topic-compare":openTopicComparison,
  "topic-compare-open":id=>{dialog.close();s.focus=id;s.sourceFilter="全部";showConversationPane("create","aside");update();},
  "topic-evidence":id=>{
    const t=get(s.topics,id);
    modal("素材原文",t.materialIds.map(mid=>{
      const m=get(s.materials,mid);
      return m&&m.status==="active"&&m.usage!=="提炼"?line(m.title,m.text):empty("此素材当前不可用于创作。");
    }).join(""));
  },
  "topic-hot":id=>{
    const t=get(s.topics,id);
    modal("热点来源与关联",line("检索结果",t.hotRef)+line("选题关联",t.reason)+ (t.hotUrl?safeLink(t.hotUrl,"打开已登记来源"):""));
  },
  "topic-edit":id=>openTopicEdit(id),
  "topic-rewrite":id=>openTopicEdit(id,true),
  "topic-confirm":id=>{
    const t=get(s.topics,id);
    if(!t||!topicEvidence(t).anchors.length){tell("选题引用的创作素材已不可用。");return;}
    const signature=item=>[item.id,item.title,item.angle,item.group,item.audience,item.gap,item.reason,item.hook,item.promise,item.beats,item.evidenceNote||"",item.materialIds.join("\0")].join("\u0001");
    const changed=s.chosen&&signature(s.chosen)!==signature(t);
    const changeNotice=s.draft&&(changed||!s.chosen)?empty("采用新版角度或补充新事实时，当前稿件将进入版本记录。"):"";
    modal("确认采用这个角度",line("选题",t.title)+
      labeled("采用理由（可选）",input("reason",t.decision?.reason,"data-feature=F82 placeholder='例如：正好回答读者上次问的问题'"))+
      labeled("补充已核对的事实（可选）",textArea("evidence",t.evidenceNote,"placeholder='没有就留空，待补项会进入草稿检查'"))+
      changeNotice,"确认并去口播",f=>{
        const previous=s.chosen;
        const nextEvidence=f.evidence.trim();
        if(s.draft&&(changed||(previous?.evidenceNote||"")!==nextEvidence)){
          (s.savedDrafts ||= []).push({...clone(s.draft),topic:previous?.id,title:previous?.title,workspace:workspace().id});
          s.draft=null;
          s.threads=[];
        }
        t.evidenceNote=nextEvidence;
        t.decision={reason:f.reason.trim(),confirmedAt:new Date().toISOString(),pending:t.gap};
        cloneTopic(t);
      });
  },
  "draft-turn":id=>{
    const turn=get(s.discussion,id);
    if(!turn||turn.from!=="我"||turn.stage!=="口播")return;
    turn.topicId=s.chosen.id;turn.includeInDraft=true;
    return autoDraft();
  },
  "draft-generate":autoDraft,
  "draft-evidence":openDraftEvidence,
  "draft-save":()=>{
    const d=s.draft;
    if(!d)return;
    if(d.history.at(-1)?.text===d.text)return tell("此正文已保存，无需重复操作。");
    d.history.push(draftVersion(d));update();tell("已保存版本 v"+d.current+"，可从版本记录恢复。")
  },
  "annotate":annotate,
  "annotation-clear":()=>{clearComposer("annotation",s.draft.id);annotation=null;composingTask=false;render();const field=view.querySelector("#script-text");field.setSelectionRange(field.selectionEnd,field.selectionEnd);field.focus({preventScroll:true})},
  "annotation-hint":id=>{const field=view.querySelector("#annotation-composer textarea");field.value=(field.value.trim()?field.value.trim()+"，":"")+id;field.dispatchEvent(new Event("input",{bubbles:true}));field.focus()},
  "draft-rewrite":startDraftRevision,
  "read-script":()=>{
    const d=s.draft;
    if(!d)return;
    modal("口播全文 · v"+d.current,`<article class="script-reader">${esc(d.text)}</article><div class="row">${btn("复制正文","copy-script","","primary","F45")}${btn("返回编辑","close")}</div>`);
  },
  "draft-history":()=>{
    const history=s.draft?.history||[], saved=(s.savedDrafts||[]).map((h,i)=>({h,i})).filter(({h})=>!h.workspace||h.workspace===workspace().id);
    modal("口播版本",(s.draft?line("当前 v"+s.draft.current,s.draft.text):"")+history.map((h,i)=>`${line("历史 v"+h.version,h.text)}${btn("恢复为新版","restore-draft",i,"","F42")}`).reverse().join("")+saved.map(({h,i})=>`${line("更换选题前 · "+(h.title||"口播草稿"),cut(h.text,140))}${btn("查看完整草稿","old-draft",i,"","F42")}`).join("")||empty("保存或改写后，版本会显示在这里。"));
  },
  "restore-draft":id=>{
    const old=s.draft.history[Number(id)];
    archiveDraft();
    const {version,...snapshot}=old;
    Object.assign(s.draft,{missing:[],evidenceNote:undefined,duration:undefined,mode:undefined,turnIds:[],lengthNotice:undefined},snapshot,{checked:false});
    dialog.close();update();revealDraft();
  },
  "old-draft":id=>modal("历史草稿",line("原稿",s.savedDrafts[Number(id)].text)),
  "copy-script":async()=>{
    const value=s.draft.text;
    try{await navigator.clipboard.writeText(value);tell("已复制草稿。")}
    catch{const field=document.querySelector("#script-text");field.focus();field.select();tell("已选中草稿，可用系统复制快捷键。");}
  },
  "finalize":finalWork,
  "profile-axis":id=>{
    s.profileAxis=id;
    update();
  },
  "profile-tab":id=>{
    if(!["memory","portrait","sources","versions"].includes(id))return;
    profileAsideTab=id;
    showConversationPane("profile","aside");
    render();
  },
  "profile-chat":async()=>{
    const answer=val("profile-chat");
    if(!answer){tell("请先记录一条本人回答。");return;}
    if(s.profileInput&&!selectedProfileRecord()){tell("当前记录不再适合提炼，请先切换证据来源。");return;}
    if(currentJob){tell("访谈助手正在回应，请稍后发送。");return;}
    composerDrafts.delete(profileCompositionKey());
    s.chat.push({id:uid(),from:"我",axis:profileAxis(),sourceId:s.profileInput||"",text:answer,observe:!!(s.observeEnabled&&followUp&&profileAxis()!=="公开边界")});
    update();
    focusComposer();
    if(followUp){await nextInterviewQuestion();void maybeObserve()}
  },
  "profile-ask":()=>nextInterviewQuestion(true),
  "profile-retry":()=>nextInterviewQuestion(),
  "profile-event":()=>modal("记录一次真实事件",labeled("标题",input("title","",'required maxlength="120"'))+labeled("事情经过",textArea("text","",'required rows="7" placeholder="当时有什么问题？你实际做了什么？后来如何确认结果？"')),"保存并开始访谈",f=>{
    const m=addMaterial({title:need(f.title,"请填写事件标题。"),text:need(f.text,"请填写完整事件。"),source:"本人叙述",labels:"事件",usage:"提炼"});
    if(m){s.profileInput=m.id;interviewAfterImport();showConversationPane("profile","main");}
  }),
  "profile-use":id=>{
    if(id&&!get(profileRecords(),id)){tell("当前素材的用途未包含 IP 提炼。");return;}
    if(dialog.open)dialog.close();
    s.profileInput=id;
    showConversationPane("profile","main");
    persist();go("profile");
    if(id&&!s.chat.some(m=>!isStarter(m)&&m.sourceId===id&&m.axis===profileAxis()))interviewAfterImport();
  },
  "profile-extract":async()=>{
    if(!activeSkill("提炼")){tell("请在设置中启用提炼 Skill。");return;}
    const snippets=profileEvidenceOptions();
    if(!snippets.length){tell("先导入一条可提炼的记录或回答一个问题。");return;}
    await openMemoryProposal(snippets);
  },
  "profile-reextract":()=>openMemoryProposal(currentMemorySnippets,Number(dialog.querySelector('[name="quote"]')?.value||0)),
  "memory-filter":id=>{s.memoryFilter=id;update();},
  "memory-evidence":id=>{
    const m=get(s.memory,id);
    if(!m)return;
    const reference=m.evidenceRef;
    const material=reference?.kind==="素材"?get(s.materials,reference.id):null;
    const ready=["候选","自述"].includes(m.state);
    const sourceAccess=material&&(material.status==="active"&&material.usage!=="创作");
    modal("审阅记忆证据",line("候选记忆",m.text)+line("引用原话",m.evidence)+line("来源",reference?`${reference.kind} · ${reference.title}`:"人工录入依据")+line("适用范围",m.scope)+line("审阅状态",m.state)+
      (sourceAccess?btn("查看源记录","material-view",material.id,"ghost","F20"):"")+
      (ready?`<div class="note vspace"><p>请核对原话能否支撑这条记忆，并确认适用范围。确认的条目将在下一次版本发布时生效。</p></div>`:""),ready?"确认该记忆":"",()=>{
        if(!String(m.evidence||"").trim())throw Error("需要补充证据后才能确认。");
        if(reference?.kind==="素材"&&!sourceAccess)throw Error("源记录当前不可用于提炼。请恢复授权范围或更新记忆依据。");
        m.state="确认";s.memoryFilter="已确认";tell("记忆已确认。可在版本对照中检查发布内容。");
      });
  },
  "memory-edit":id=>memoryForm(id),
  "memory-toggle":id=>{const m=get(s.memory,id);m.state=m.state==="停用"?"候选":"停用";update();},
  "memory-delete":id=>confirmAction("删除当前记忆","已有 IP 版本仍保留其历史快照。",()=>s.memory=s.memory.filter(m=>m.id!==id)),
  "observe-toggle":toggleObservation,
  "portrait-start":openPortrait,
  "finding-save":saveFinding,
  "finding-hide":id=>{get(s.findings,id).dismissed=true;update()},
  "finding-ask":id=>{
    const finding=get(s.findings,id);
    s.profileInput="";s.profileAxis=finding.kind;
    s.chat.push({id:uid(),axis:profileAxis(),sourceId:"",from:"访谈引导",text:finding.question,generator:finding.generator+" · 反例验证"});
    showConversationPane("profile","main");update();focusComposer();
  },
  "voice-test":blindTest,
  "voice-export":exportVoice,
  "ip-publish":()=>{
    const selected=stagedMemory(), diff=memoryDiff(s.activeMemory,selected);
    if(selected.some(m=>m.refs&&!findingAvailable({citations:m.refs})))return tell("跨事件记忆有失效来源，请先检查或停用该记忆。");
    if(!diff.length){tell("当前确认内容与生效版本一致。");return;}
    modal("发布前对照",`<div class="note"><p>v${s.ipVersion} → v${s.ipVersion+1} · ${diff.length} 处变更。${selected.length?`${selected.length} 条已确认记忆进入新版本。`:"发布后将清空当前生效的 IP 记忆。"}</p></div><div class="stack vspace">${memoryDiffRows(diff)}</div>`,`发布 v${s.ipVersion+1}`,()=>{
      s.ipHistory.unshift({v:s.ipVersion,rows:clone(s.activeMemory)});
      s.activeMemory=clone(selected);s.ipVersion++;tell(`IP Skill v${s.ipVersion} 已发布。`);
    });
  },
  "ip-history":()=>{
    const roots=s.activeMemory.map(m=>`<div class="memory memory-row"><div class="row between"><strong>${esc(m.type)}</strong>${tag(m.scope,"neutral")}</div><p>${esc(m.text)}</p></div>`).join("")||empty("当前生效版本没有记忆。");
    const history=s.ipHistory.map((h,i)=>`<div class="memory memory-row row between"><div><strong>v${h.v}</strong><p class="tiny muted">${h.rows.length} 条记忆</p></div>${btn("对照并恢复","ip-restore",i,"","F16")}</div>`).join("")||empty("发布下一版后，旧版会保存在这里。");
    modal("IP Skill 版本",`<div class="row between"><strong>生效内容</strong>${tag(`v${s.ipVersion}`)}</div><div class="stack vspace">${roots}</div><div class="vspace"><strong>历史版本</strong></div><div class="stack vspace">${history}</div>`);
  },
  "ip-restore":id=>{
    const h=s.ipHistory[Number(id)];
    if(!h)return;
    const diff=memoryDiff(s.activeMemory,h.rows);
    modal("恢复版本前对照",`<div class="note"><p>用 v${h.v} 的生效内容，发布为 v${s.ipVersion+1}。当前编辑中的记忆保持原样。</p></div><div class="stack vspace">${memoryDiffRows(diff)}</div>`,"发布恢复版本",()=>{
      s.ipHistory.unshift({v:s.ipVersion,rows:clone(s.activeMemory)});
      s.activeMemory=clone(h.rows);s.ipVersion++;tell(`已发布恢复版本 v${s.ipVersion}。`);
    });
  },
  "material-edit":id=>materialForm(id),
  "material-view":id=>{const m=get(s.materials,id);if(m)modal(m.title,materialPreview(m));},
  "material-focus":id=>{s.materialFocus=id;update();},
  "material-clear":()=>{
    s.materialSearch="";s.materialFilter="可用";s.materialUsageFilter="全部用途";s.materialSourceFilter="全部来源";s.materialFocus="";update();
  },
  "material-toggle":id=>{
    const m=get(s.materials,id);if(!m)return;
    m.status=m.status==="active"?"archived":"active";
    if(m.status==="archived")s.picked=s.picked.filter(i=>i!==id);
    if(dialog.open)dialog.close();
    update();
    tell(m.status==="archived"?"素材已归档。仍可在归档筛选中查看。":"素材已恢复。");
  },
  "material-to-create":id=>{
    const m=get(s.materials,id);
    if(!m||m.status!=="active"||m.usage==="提炼"){tell("当前素材不可用于创作。");return;}
    if(dialog.open)dialog.close();
    s.picked=[...new Set([...s.picked,id])];
    setStep(1);
    tell(`已将「${m.title}」选入${workspace().name}。`);
  },
  "import-contract":()=>modal("第三方素材接入",line("本地接口","POST /api/materials/import · JSON")+
    line("示例负载",JSON.stringify({source:"Obsidian",externalId:"notes/autoresearch.md",title:"实验复盘",text:"原始记录内容",usage:"创作",labels:"实验"},null,2))+
    line("去重键","来源 + 外部 ID。工作台也可用同一格式的本地 JSON 文件导入。")+btn("选择本地 JSON","file","material","","F24")),
  "works-filter":id=>{s.workFilter=id;update()},
  "work-view":id=>workDetails(get(s.works,id)),
  "publish":id=>openPublish(get(s.works,id)),
  "snapshot":id=>snapshotForm(get(s.works,id)),
  "snapshot-edit":id=>{const [work,index]=id.split("|");snapshotForm(get(s.works,work),Number(index));},
  "work-toggle":id=>{const w=get(s.works,id);w.archived=!w.archived;update();},
  "sync-work":async id=>{
    const w=get(s.works,id);
    if(w.status==="待发布"){tell("请先关联发布记录。");return;}
    if(w.channel!=="抖音"){tell("当前支持授权抖音同步，其他渠道可手动录入。");return;}
    if(!integrations)await loadProviders();
    if(!integrations?.douyin.configured){
      modal("抖音 API 未配置",btn("使用抖音 CLI","cli-connect")+line("使用方式","在服务端配置已获授权的抖音接口，再输入官方 item_id 拉取指标。现可手动录入。")+btn("补录快照","snapshot",id,"primary","F50"));
      return;
    }
    modal("同步抖音作品数据",labeled("官方 item_id",input("itemId",w.itemId||"","required"))+
      labeled("准确发布时间（用来计算观察窗口，可留空）",input("publishedAt",w.sourcePublishedAt||'','type="datetime-local"')),"拉取官方指标",async f=>{
      const publishedAt=f.publishedAt?new Date(f.publishedAt).toISOString():undefined;
      const result=await syncDouyin(need(f.itemId,"请输入官方 item_id。"),publishedAt);
      const snap=result.snapshot;
      const old=w.snapshots.find(x=>x.source===snap.source&&x.asOf===snap.asOf&&x.hours===snap.hours);
      if(old)Object.assign(old,snap);else w.snapshots.push({id:uid(),...snap});
      w.itemId=result.itemId;w.sourcePublishedAt=result.publishedAt;
      w.status="可复盘";
      tell("已通过官方接口写入作品快照。");
    });
  },
  "analysis-evidence":id=>{
    const cfg=reviewConfig(), rows=analysisRows(cfg).find(r=>r.group===id)?.list||[];
    modal(`${id} · 作品证据`,rows.map(r=>`<div class="memory row between"><div><strong>${esc(r.w.title)}</strong><div class="ops-meta">${esc(cfg.metric)} ${metricValue(r.val,cfg.metric)} · ${fmt(r.snap.hours)}h · ${esc(r.snap.asOf)} · ${esc(r.source)}</div></div>${btn("打开作品","work-view",r.w.id,"","F56")}</div>`).join("")||empty("没有参与比较的作品。"));
  },
  "review-scope":()=>{
    const cfg=reviewConfig(), {skipped,included}=currentReview(cfg);
    modal("本轮比较口径",line("观察窗口",`${cfg.dataset} · ${cfg.hours} 小时 ± 6 小时 · ${cfg.metric}`)+line("已纳入",`${included} 条。同渠道、同工作区、同数据口径，每条作品只取最接近窗口的一份快照。`)+
      line("未纳入",`已归档 ${skipped.archived} · 已投流 ${skipped.paid} · 渠道不同 ${skipped.channel} · 待发布 ${skipped.pending} · 口径无匹配快照 ${skipped.window} · 指标未知 ${skipped.metric}`));
  },
  "rule-candidate":()=>{if(!activeSkill("复盘")){tell("请先启用复盘 Skill。");return;}return newRule();},
  "rule-detail":id=>{
    const r=id==="candidate"?s.candidate:s.activeRule;
    if(!r)return;
    const metric=r.metric||"收藏率", evidence=r.evidenceValues?.map(item=>`${item.group} · ${item.title} · ${metricValue(item.measure,metric)} · ${item.date}`).join("\n")||r.evidence.map(key=>get(s.works,key)?.title||"已移除").join("、");
    const progress=id==="active"?trialOutcome(r):null;
    modal("试验设计与证据",line("唯一调整",`将「${r.group}」排在本工作区候选开头。`)+line("试验口径",`${r.version} · ${r.dataset} · ${r.hours} 小时 ± 6 小时 · 两条 ${r.group} 非投流作品`)+line("保留条件",`新作品${metric}中位数高于「${r.comparison||"历史参照方向"}」的 ${metricValue(r.baseline,metric)}`)+line("生成试验时的证据",evidence)+(r.modelAdvice?line("试验解读",`${r.modelAdvice}\n${r.generator||""}`):"")+(r.proposal?line("可评审改动",typeof r.proposal==="string"?r.proposal:JSON.stringify(r.proposal)):"")+(progress?line("已纳入的试验作品",progress.observations.map(item=>`${item.w.title} · ${metricValue(item.value,metric)} · ${item.snap.hours}h`).join("\n")||"尚无符合观察口径的试验作品。"):""));
  },
  "rule-apply":()=>{
    if(!s.candidate)return;
    const apply=()=>{
      if(s.activeRule)s.pastRules.push(clone(s.activeRule));
      s.activeRule=s.candidate;s.candidate=null;s.audit.unshift(`${datestr()} · 启用 ${s.activeRule.version} · ${s.activeRule.group}`);
      update();
    };
    if(s.activeRule)confirmAction("切换正在运行的试验","当前试验将留在更新记录，启用新规则后仍可回退。",apply);
    else apply();
  },
  "rule-keep":()=>{
    if(!s.activeRule||!trialOutcome(s.activeRule).met){tell("需要两条达到目标的同口径作品，才能保留。");return;}
    s.activeRule.retained=true;
    s.audit.unshift(`${datestr()} · 保留 ${s.activeRule.version} · ${s.activeRule.group}`);
    update();
  },
  "rule-rollback":()=>{
    if(!s.activeRule)return;
    s.audit.unshift(`${datestr()} · 回退 ${s.activeRule.version}`);
    s.activeRule=s.pastRules.pop()||null;update();
  },
  "rule-log":()=>modal("试验更新记录",s.audit.map(x=>line("更新",x)).join("")||empty("尚无试验更新。")),
  "skill-edit":id=>{
    const k=get(s.skills,id)||{};
    modal(id?"修改 Skill":"新建 Skill",labeled("名称",input("name",k.name,"required"))+
      labeled("模块",select("type",["提炼","选题","口播","复盘"],k.type))+
      labeled("规则与提示词",textArea("template",k.template,"required")),"保存新版本",f=>{
        if(id){const prev={name:k.name,type:k.type,template:k.template,version:k.version};k.saved.push(prev);Object.assign(k,f,{version:k.version+1});}
        else s.skills.push({id:uid(),...f,version:1,status:"停用",system:false,saved:[]});
      });
  },
  "skill-test":id=>{
    const k=get(s.skills,id);
    modal("试跑 "+k.name,labeled("样例输入",textArea("sample","一次 Agent 实验的输出与预期不同，需要补充排查证据。","required")),"运行 Skill",async f=>{
      const result=await modelAction("正在试跑 Skill","test_skill",{skill:k,sample:f.sample});
      modal("试跑结果",line("当前规则",k.template)+line("样例输入",f.sample)+line("生成方式",runLabel(result))+line("输出",result.result.text));
      return false;
    });
  },
  "skill-toggle":id=>{
    const k=get(s.skills,id);
    if(k.status==="启用")k.status="停用";
    else{for(const row of s.skills)if(row.type===k.type)row.status="停用";k.status="启用";}
    update();
  },
  "skill-history":id=>{
    const k=get(s.skills,id);
    modal("Skill 版本记录",line("当前版本 v"+k.version,k.template)+k.saved.map((h,i)=>line("历史版本 v"+h.version,h.template)+btn("恢复为新版本","skill-restore",id+"|"+i,"","F66")).join(""));
  },
  "skill-restore":id=>{
    const [key,i]=id.split("|"),k=get(s.skills,key),h=k.saved[Number(i)];
    k.saved.push({type:k.type,name:k.name,version:k.version,template:k.template});
    Object.assign(k,h,{version:k.version+1});dialog.close();update();
  },
  "skill-delete":id=>{
    const k=get(s.skills,id);
    if(k.system||k.status==="启用"){tell("内置或启用中的 Skill 请使用停用。");return;}
    if(s.works.some(w=>w.skill.includes(k.name))){tell("有作品引用此 Skill，请使用停用。");return;}
    confirmAction("删除自定义 Skill","当前自定义项将移除。",()=>s.skills=s.skills.filter(x=>x.id!==id));
  },
  "skill-map":()=>modal("业务所用的 Skill",["提炼","选题","口播","复盘"].map(type=>line(type,labelSkill(type))).join("")),
  "sources":()=>modal("公开热点来源",s.linkedSources.map(x=>line(x.title,`${x.date} · ${x.url}`)+safeLink(x.url,"打开来源")).join("")+`<div class="row vspace">${btn("登记公开来源","source-new","","primary","F69")}</div>`),
  "source-new":()=>modal("登记公开来源",labeled("标题",input("title","","required"))+labeled("来源链接",input("url","",'type="url" required'))+labeled("发布日期",input("date",datestr(),'type="date" required')),"保存来源",f=>{
    if(!urlOf(f.url))throw Error("请输入 HTTP 或 HTTPS 链接。");s.linkedSources.push({...f,url:urlOf(f.url)});
  }),
  starter:id=>{
    if(id==="source"){
      showConversationPane("create","aside");
      view.querySelector(".aside-body")?.scrollTo({top:0});
      if(!s.materials.some(m=>m.usage!=="提炼"&&m.status==="active")){composingTask=true;showConversationPane("create","main");render();focusComposer();tell("素材库暂无创作素材，先记下第一条。")}
    }else{
      composerDrafts.set(createKey("discuss"),"请像采访者一样，每次只问一个具体问题，帮我找出最近一段经历里值得分享的细节。");
      composingTask=false;render();focusComposer();
    }
  },
  "cli-connect":cliDialog,
  "cli-login":()=>cliLogin(),
  "cli-confirm":()=>cliLogin("complete"),
  "cli-sync":()=>syncCLI(),
  "cli-metric":id=>{cliMetric=id;render()},
  "cli-more":()=>syncCLI(true),
  "cli-clear":()=>confirmAction("清除抖音概览","已入池的作品和指标会保留。",()=>{delete s.douyinBatch;agentScope=""}),
  "cli-import":importCLI,
  "agent-open":()=>{agentOpen=true;stewardView();steward.querySelector("textarea").focus()},
  "agent-close":minimizeSteward,
  "agent-new":()=>{agentTurns=[];agentDraft="";agentScope="";stewardView()},
  "agent-context":()=>{agentContextOpen=!agentContextOpen;stewardView()},
  "agent-report":()=>{if(agentBusy)return tell("总管正在处理上一条请求。");if(!agentSources.length){agentOpen=true;agentContextOpen=true;stewardView();return tell("请先选择复盘来源。")}agentScope="";return askSteward("生成运营复盘。分别查询抖音近期作品、同窗口对比和作品池，给出数据依据、内容发展方向与下一轮试验。")},
  "agent-quick":id=>askSteward(["生成运营复盘和下轮试验。","哪些作品值得继续做？请给出依据和两个新角度。","我的数据还缺什么？如何补齐？"][Number(id)]),
  "agent-export":id=>{
    const url=URL.createObjectURL(new Blob([agentReport(agentTurns[Number(id)])],{type:"text/markdown;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="有料复盘-"+datestr()+".md";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  },
  "agent-copy":async id=>{await navigator.clipboard.writeText([agentTurns[Number(id)].facts,agentTurns[Number(id)].text].filter(Boolean).join("\n\n"));tell("回答已复制。")},
  "connection":async()=>{
    await loadProviders();
    modal("平台数据配置",btn("抖音 CLI 扫码登录","cli-connect","","primary")+line("抖音官方 API",integrations?.douyin.configured?"已配置服务端授权。发布后可从作品详情同步。":"服务端未配置授权。作品详情可手工补录指标。")+
      line("热点检索",integrations?.search.enabled?integrations.search.provider:"暂不可用，仍可登记公开来源。")+
      line("凭证保存","接口凭证从服务端配置读取，不填入浏览器。"));
  },
  intent:id=>{composingTask=id==="edit";render();focusComposer()},
  discuss,
  "retry-comment":discuss,
  "use-comment":id=>{
    const m=get(s.discussion,id);
    if(!m||m.materialId||m.from!=="我")return;
    const mat=addMaterial({title:cut(extractLine(m.text),25),text:m.text,labels:"",usage:"创作",source:"创作讨论"});
    if(!mat)return;
    m.materialId=mat.id;
    s.picked.push(mat.id);
    update();tell(s.step===1?"已加入本轮素材。":"已加入素材，重新生成选题后可引用。原稿保持不变。");
  },
  "profile-turn":id=>{
    if(!activeSkill("提炼"))return tell("请先启用提炼 Skill。");
    const m=get(profileReplies(),id);
    if(!m||s.profileInput&&!selectedProfileRecord())return tell("原话已不可用。");
    return openMemoryProposal(m.text.split(/(?<=[。！？\n])/).filter(t=>t.trim()).map(t=>({id,kind:"访谈",title:"本人回答",text:cut(t.trim(),320)})));
  },
  "follow-up":()=>{followUp=!followUp;render();focusComposer()},
  "model-config":openModels,
  provider:chooseProvider,
  "forget-model":()=>confirmAction("清除自定义配置","已保存的地址、密钥和远程模型名称将被移除。",async()=>{await configureModel({operation:"forget"});tell("已清除 API 配置。")}),
  "storage-info":showStorageStatus,
  "coverage-clear":()=>{s.coverageFilter="";update();},
  "export":()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="you-liao-local-"+datestr()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  },
  "locate":id=>{
    const row=catalog.find(x=>x[0]===id);
    const [route,stage]=row[3].split(":");
    if(stage&&!(stage==="3"&&!s.chosen))s.step=Number(stage);
    go(route);
    const found=document.querySelector('[data-feature="'+id+'"]');
    if(found){found.classList.add("flash");found.scrollIntoView({block:"nearest"});}
    else tell(row[5]);
  }
};
document.addEventListener("click",event=>{
  const node=event.target.closest("[data-action]");if(!node||node.disabled)return;
  void invokeAction(node.dataset.action,node.dataset.id||"");
});
async function invokeAction(name,id=""){
  try{if(actions[name])await actions[name](id);}
  catch(error){tell(error instanceof Error?error.message:"操作没有完成，请重试。");}
}
document.addEventListener("input",event=>{
  if(event.target.dataset.composerKey){composerDrafts.set(event.target.dataset.composerKey,event.target.value);growField(event.target);syncSend()}
  if(event.target.id==="command-input"){
    const results=document.querySelector("#command-results");
    if(results)results.innerHTML=commandResults(event.target.value);
  }
  if(event.target.id==="script-text"&&s.draft){
    if(currentAnnotation()){annotation=null;composingTask=false;setTimeout(()=>{render();tell("正文已变，选区已解除。重新选中后可继续使用批注。")},0)}
    if(s.draft.history?.at(-1)?.version===s.draft.current)s.draft.current++;s.draft.text=event.target.value;s.draft.checked=false;s.draft.mode="manual";s.draft.lengthNotice=undefined;syncDraftControls();persist();}
  if(event.target.id==="brief"){s.brief=event.target.value;persist();}
});
document.addEventListener("change",event=>{
  if(event.target.dataset.change==="workspace"){switchWorkspace(event.target.value);persist();render();}
  if(event.target.dataset.change==="draft-source"){
    const turn=get(authorTurns(),event.target.dataset.id);
    if(turn){turn.includeInDraft=event.target.checked;if(s.draft)s.draft.checked=false;update()}
  }
  if(event.target.dataset.change==="fact"&&s.draft){s.draft.checked=event.target.checked&&!draftBlocker();syncDraftControls();persist();}
  if(event.target.dataset.change==="draft-duration"&&s.chosen){
    const duration=Number(event.target.value);
    if(!draftDurations.some(option=>option.seconds===duration))return;
    s.chosen.draftDuration=duration;
    const item=get(s.topics,s.chosen.id);
    if(item)item.draftDuration=duration;
    persist();
  }
});
document.addEventListener("submit",event=>{
  if(event.target.id==="annotation-composer"){event.preventDefault();void invokeAction("draft-rewrite");return;}
  if(event.target.id==="discussion-form"){event.preventDefault();void invokeAction(s.step===3?"draft-generate":"discuss");return;}
  if(event.target.id==="creation-composer"){
    event.preventDefault();
    const action=s.step===1?(s.mode==="theme"?"find-material":"quick-material"):s.step===2?"topic-message":"draft-rewrite";
    void invokeAction(action);
    return;
  }
  if(event.target.id==="profile-composer"){event.preventDefault();void invokeAction("profile-chat");return;}
  if(!["search-material","work-search-form","review-form","rule-target-form","coverage-form"].includes(event.target.id))return;
  event.preventDefault();
  const f=Object.fromEntries(new FormData(event.target));
  if(event.target.id==="search-material"){s.materialSearch=f.search;s.materialFilter=f.filter;s.materialUsageFilter=f.usage;s.materialSourceFilter=f.source;}
  else if(event.target.id==="work-search-form"){s.workQuery=f.query.trim();s.workScope=f.scope;s.workDataset=f.dataset;}
  else if(event.target.id==="rule-target-form"){void invokeAction("rule-candidate");return;}
  else if(event.target.id==="coverage-form"){s.coverageFilter=f.filter.trim();}
  else{s.reviewWorkspace=s.workspaces.find(w=>w.name===f.workspace)?.id;s.reviewHours=Number(f.hours);s.reviewMetric=f.metric;s.reviewDataset=f.dataset;}
  update();
});
document.querySelector("#file-input").addEventListener("change",async event=>{
  const file=event.target.files[0], purpose=filePurpose;
  if(!file)return;
  if(file.size>(purpose==="backup"?8_000_000:2_000_000)){tell("文件过大，请选用较小的文本文件。");return;}
  const raw=await file.text();
  if(purpose==="backup"){
    try{
      const data=JSON.parse(raw);
      if(!data.account||!Array.isArray(data.workspaces)||!data.workspaces.length||!Array.isArray(data.materials)||!Array.isArray(data.works)||!Array.isArray(data.memory)||!Array.isArray(data.skills))throw Error("文件不是工作台导出的备份。");
      modal("用备份替换工作台",empty("当前数据库状态会用这份备份替换。请先导出当前数据，再决定是否继续。"),"替换工作台",()=>{
        if(blockedByConflict)throw Error("请先载入数据库版本，再替换工作台。");
        s=hydrate(data);analyticsResult=null;pendingSave=null;
        tell("备份已载入，正在写入 SQLite。");
      });
    }catch(error){tell("备份无法导入："+error.message);}
    return;
  }
  let rows;
  try{
    const payload=file.name.toLowerCase().endsWith(".json")?JSON.parse(raw):null;
    if(raw.trim()==="")throw Error("文件为空。");
    if(payload?.messages){
      const fromOwner=payload.messages.filter(m=>["user","self","本人","我"].includes(m.role));
      if(!fromOwner.length)throw Error("没有识别到本人发言，请改用约定角色或整理成文本。");
      rows=[{title:file.name,text:fromOwner.map(m=>m.content||m.text||"").join("\n"),source:"聊天文件",labels:"聊天"}];
    } else if(payload){
      rows=(Array.isArray(payload)?payload:Array.isArray(payload.items)?payload.items:[payload]).map(m=>({title:String(m.title||file.name),text:String(m.text||""),source:String(m.source||"本地 JSON"),labels:String(m.labels||""),externalId:m.externalId?String(m.externalId):""}));
    } else rows=[{title:file.name,text:raw,source:"本地文件",labels:""}];
    if(!rows.length||rows.some(m=>!m.text.trim()))throw Error("请提供包含正文 text 的记录。");
  }catch(error){tell("导入失败："+error.message);return;}
  modal("确认导入",`<div data-feature="F25">${line("文件预览",`${file.name} · ${rows.length} 条\n${cut(rows[0].text,240)}`)}</div>`+labeled("用途",select("usage",purpose==="profile"?["提炼","双用"]:["创作","双用","提炼"]))+(purpose==="profile"?labeled("说话人确认",select("role",["已确认本人发言","需要先整理"]),""):""),"导入",async f=>{
    if(f.role==="需要先整理")throw Error("请先整理或导出已确认的本人发言。");
    if(!await flushState())throw Error("请先解决本地保存问题，再导入素材。");
    const clean=await Promise.all(rows.map(async m=>({...m,externalId:await materialImportId(m),usage:f.usage})));
    const imported=await importMaterials(clean);
    s=hydrate(imported.state);revision=imported.revision;
    const added=imported.imported;
    if(purpose==="profile"&&added[0]){
      s.profileInput=added[0].id;
      interviewAfterImport();
      showConversationPane("profile","main");
      page="profile";
    }
    if(purpose==="material"&&page==="create")s.picked.push(...added.filter(m=>m.usage!=="提炼").map(m=>m.id));
    tell(`已导入 ${imported.added} 条，跳过 ${imported.skipped} 条重复记录。`);
  });
});
window.addEventListener("hashchange",()=>{const dest=location.hash.slice(1);if(names[dest]){page=dest;render();}});
document.addEventListener("keydown",event=>{
  if(event.target.matches(".composer-field")&&event.key==="Enter"&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229&&!matchMedia("(pointer:coarse)").matches){
    event.preventDefault();
    if(!event.repeat&&!event.target.form.querySelector('button[type="submit"]:disabled'))event.target.form.requestSubmit();
    return;
  }
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){
    event.preventDefault();
    if(!dialog.open||document.querySelector("#command-input"))openCommand();
    return;
  }
  const input=document.querySelector("#command-input");
  if(!input||!dialog.open)return;
  const results=[...document.querySelectorAll("#command-results .command-item")];
  if(event.key==="Enter"&&document.activeElement===input){event.preventDefault();results[0]?.click();return;}
  if(!["ArrowDown","ArrowUp"].includes(event.key)||!results.length)return;
  event.preventDefault();
  const index=results.indexOf(document.activeElement);
  if(event.key==="ArrowUp"&&index===0){input.focus();return;}
  results[Math.max(0,Math.min(results.length-1,index+(event.key==="ArrowDown"?1:-1)))].focus();
});
// CATALOG_BEGIN
catalog = [
["F01","配置个人或公司账号主体","账号与工作区","settings","本地交互","打开账号主体，选择类型、填写名称并保存。","R01","B01"],
["F02","切换或打开工作区","账号与工作区","settings","本地交互","在设置点打开或从创作页下拉切换，回到原区保留任务。","R01","B01"],
["F03","编辑渠道、方向、受众、目标和边界","账号与工作区","settings","本地交互","打开工作区设置并保存；配置出现在选题和复盘中。","R01","B01"],
["F04","新建或由 Agent 引导创建工作区","账号与工作区","settings","本地＋样例","填写三个引导问题，检查配置草案后创建。","R01","B01"],
["F05","删除未被引用的工作区","账号与工作区","settings","本地交互","空工作区可确认删除；有作品或唯一工作区时提示。","R01","B02"],
["F06","发送访谈消息并保存进度","IP 提炼","profile","本地＋样例","发送一条回答，看到下一问；刷新后保留聊天。","R02","B03"],
["F07","导入或选用聊天记录","IP 提炼","profile","本地交互","上传 TXT、Markdown 或约定 JSON，或从侧栏「资料」中选已入库条目。","R02","B04"],
["F08","叙述完整事件","IP 提炼","profile","本地交互","填写事件标题和经过，保存为提炼记录。","R02","B04"],
["F09","主动追问","IP 提炼","profile","本地＋样例","点击继续追问，看到个人或品牌相关问题。","R02","B03"],
["F10","提炼为结构化记忆候选","IP 提炼","profile","本地＋样例","备好一个案例后提炼，候选保留引用片段及状态。","R02","B05"],
["F11","查看 IP 证据与确认状态","IP 提炼","profile","本地交互","点记忆的证据，核对原话和确认状态。","R03","B05"],
["F12","新建一条 IP 记忆","IP 提炼","profile","本地交互","填写类型、描述、来源、范围和状态后保存。","R03","B05"],
["F13","编辑并确认一条 IP 记忆","IP 提炼","profile","本地交互","将候选改成已确认，以本人措辞覆盖样例。","R03","B05"],
["F14","停用或恢复记忆","IP 提炼","profile","本地交互","停用后下次发布 IP 版本时不带入，恢复为候选。","R03","B06"],
["F15","删除当前 IP 记忆","IP 提炼","profile","本地交互","确认删除后记忆离开当前列表，旧版本仍可看。","R03","B06"],
["F16","发布、查看与恢复 IP 版本","IP 提炼","profile","本地交互","启用确认记忆后产生新版本；可从历史恢复为另一新版本。","R03","B06"],
["F17","随手记或新建素材","素材与导入","materials","本地交互","在素材库新建，或在创作第 1 步直接记一件事。","R04","B07"],
["F18","导入本地文本与 JSON","素材与导入","materials","本地交互","上传 TXT、Markdown 或约定 JSON，错误格式给出提示。","R04","B04"],
["F19","搜索和筛选素材","素材与导入","materials","本地交互","按标题、正文、标签检索，并筛可用或归档。","R04","B07"],
["F20","查看素材原文和来源","素材与导入","materials","本地交互","打开素材详情，看全文、来源、标签和用途。","R04","B07"],
["F21","编辑素材内容、标签及使用范围","素材与导入","materials","本地交互","改成仅提炼后，创作选材候选中不再出现。","R04","B07"],
["F22","归档、恢复素材","素材与导入","materials","本地交互","归档不删除原文；从归档筛选中恢复。","R04","B07"],
["F23","选入或移出本次创作","素材与导入","create:1","本地交互","选择可创作素材，观察已选数量并移除。","R04","B07"],
["F24","验证第三方素材负载和去重","素材与导入","settings","接口样例","打开接口契约，重复导入同来源和外部 ID 的 JSON。","R04","B08"],
["F25","导入前预览并确认用途或说话人","素材与导入","materials","本地交互","选择文件后在确认窗检查预览、用途；提炼路径确认本人发言。","R04","B04"],
["F26","按素材、选题、口播三步移动","创作与选题","create:1","本地交互","点进度轴返回；未定选题时提示先确认。","R05","B09"],
["F27","以素材为起点创作","创作与选题","create:1","本地交互","在素材模式选入一段经历并请求候选。","R05","B09"],
["F28","以主题为起点找素材","创作与选题","create:1","本地交互","输主题并匹配本地文本，人工检查或补选。","R05","B09"],
["F29","生成或重新生成候选角度","创作与选题","create:2","本地＋样例","从 Autoresearch 素材生成多个角度，零素材时提示。","R05","B10"],
["F30","按时间窗请求热点关联候选","创作与选题","create:2","本地＋样例","设置窗口和关键词，生成标注来源类别的热点候选。","R06","B11"],
["F31","核对热点来源与关联","创作与选题","create:2","本地＋样例","开启热点路径，打开热点来源查看日期、链接或样例标记。","R06","B11"],
["F32","按候选来源筛选","创作与选题","create:2","本地交互","切换全部、素材驱动与热点关联。","R06","B11"],
["F33","打开候选卡详情判断是否选用","创作与选题","create:2","本地交互","切换候选卡，查看吸引点、适配受众和证据缺口。","R07","B12"],
["F34","点回候选引用的原文","创作与选题","create:2","本地交互","展开引用原文；已取消创作用途的素材提示不可用。","R07","B12"],
["F35","手动修改候选标题、观点或受众","创作与选题","create:2","本地交互","编辑后保存候选，查看其右侧联动详情。","R07","B13"],
["F36","让子 Agent 修改当前候选","创作与选题","create:2","本地＋样例","输入修改意图，查看可手改的建议后保存。","R07","B13"],
["F37","确认选题与处理改题","创作与选题","create:2","本地交互","确认后进第 3 步；改题时留存旧稿。","R07","B13"],
["F38","展示当前创作所用的 IP Skill","口播共创","create:3","本地交互","确认一个选题后，核对左侧 IP 版本和适用记忆。","R08","B14"],
["F39","基于已确认选题出稿","口播共创","create:3","本地＋样例","点生成草稿，核对选题、素材、IP 版号及待核对提示。","R08","B14"],
["F40","直接编辑稿件","口播共创","create:3","本地交互","修改中间稿件，刷新后保留本地内容。","R08","B15"],
["F41","按段与 Agent 多轮改稿","口播共创","create:3","本地＋样例","选择开头、末段或全文，提出修改并查看示例结果。","R08","B15"],
["F42","保存、查看、恢复稿件版本","口播共创","create:3","本地交互","保存后修改并从历史恢复；换题前的稿件可回看。","R08","B15"],
["F43","核对事实并处理占位信息","口播共创","create:3","本地交互","修改归因段后重新勾选；含待补占位时提示处理。","R08","B16"],
["F44","定稿生成待发布作品","口播共创","create:3","本地交互","核对后入池；同一草稿内容重复提交提示已入池。","R09","B16"],
["F45","复制可编辑稿件","口播共创","create:3","本地交互","复制到剪贴板；受浏览器限制时选中文本。","R08","B15"],
["F46","按状态查看作品","作品与指标","works","本地交互","切换全部、待发布、待补数、可复盘和归档。","R09","B17"],
["F47","追溯作品与素材、选题、稿件、Skill","作品与指标","works","本地交互","点击详情，查看关联的来源和版本。","R09","B17"],
["F48","登记作品链接和发布时间","作品与指标","works","本地交互","在待发布行登记有效链接，记录实际发布情况。","R09","B18"],
["F49","修订发布记录并标注投流","作品与指标","works","本地交互","从作品详情编辑发布信息；同一链接不可重复关联。","R09","B18"],
["F50","手工新增指标快照","作品与指标","works","本地交互","录入采集日、小时和至少一项指标，缺失值留空。","R10","B19"],
["F51","修订历史指标快照","作品与指标","works","本地交互","打开作品详情后修订；同来源、日期和窗口合并。","R10","B19"],
["F52","归档或恢复作品","作品与指标","works","本地交互","归档后可从归档视图恢复；归档作品不参与比较。","R09","B17"],
["F53","用授权平台数据同步","作品与指标","works","服务端接入","在已发布作品详情输入抖音 item_id，经官方接口写入快照。","R10","B19"],
["F54","按工作区、窗口、指标和数据集比较","数据与进化","review","本地交互","切换范围查看对应作品，演示与人工录入可分别看。","R11","B20"],
["F55","计算分组中位数与样本门槛","数据与进化","review","本地交互","核对组内中位数；每组不足 3 条时提示样本少。","R11","B20"],
["F56","查看参与比较的作品","数据与进化","review","本地交互","点开纳入作品及其数值，可继续打开作品详情。","R11","B20"],
["F57","生成一个可回退的候选更新","数据与进化","review","本地＋样例","用 6 条演示记录生成一条选题排序试验。","R12","B21"],
["F58","审阅试验差异、证据和范围","数据与进化","review","本地交互","查看调整前后、作品依据、试验工作区与条数。","R12","B21"],
["F59","启用试验并影响候选排序","数据与进化","review","本地交互","启用后在同一工作区重跑匹配素材，观察排序变化。","R12","B22"],
["F60","保留或回退试验","数据与进化","review","本地交互","手工保留，或回退到之前启用的排序规则。","R12","B22"],
["F61","查看试验变更记录","数据与进化","review","本地交互","打开更新记录，可见启用、保留和回退。","R12","B22"],
["F62","新建独立 Skill","Skill 和接入","settings","本地交互","按提炼、选题、口播、复盘类型新增一个配置。","R13","B23"],
["F63","修改 Skill 配置并形成新版本","Skill 和接入","settings","本地交互","编辑规则和提示词后查看递增版本。","R13","B23"],
["F64","用样例试跑 Skill","Skill 和接入","settings","本地＋样例","填入样例并看到模块的本地示例输出。","R13","B23"],
["F65","启用或停用 Skill","Skill 和接入","settings","本地交互","启用一个类型的自定义项，查看正在使用的版本。","R13","B23"],
["F66","查看 Skill 历史并恢复为新版","Skill 和接入","settings","本地交互","从版本历史恢复旧配置，版本号继续递增。","R13","B23"],
["F67","删除未引用的自定义 Skill","Skill 和接入","settings","本地交互","停用且无作品引用时可删；内置项保留。","R13","B23"],
["F68","查看各业务节点使用的 Skill","Skill 和接入","settings","本地交互","打开运行映射，核对四个模块及生效版本。","R13","B23"],
["F69","登记公开热点来源","Skill 和接入","settings","本地交互","登记标题、日期和链接，热点演示可展示人工来源。","R06","B11"],
["F70","配置平台接入方式","Skill 和接入","settings","接口样例","在手动、CLI、官方 API 和 MCP 演示项之间切换。","R14","B24"],
["F71","本地恢复与 JSON 导出","Skill 和接入","settings","本地交互","刷新检查状态，再导出当前的数据快照。","R14","B24"],
["F72","由功能索引定位原型入口","Skill 和接入","coverage","本地交互","点击某项定位页面；需要前置操作时显示验收说明。","R14","B24"],
["F73","搜索和跳转到页面、素材或作品","工作台与任务","create:2","本地交互","在顶部打开跳转，搜素材或作品，并用键盘或鼠标打开。","R14","B24"],
["F74","新建创作并保存上一次进度","工作台与任务","create:1","本地交互","有素材或稿件时点新建创作，打开空白任务。","R05","B09"],
["F75","从工作区创作记录恢复任务","工作台与任务","create:1","本地交互","从创作记录继续旧任务，新旧创作的进度分别保存。","R05","B09"],
["F76","查阅设计参考与开源来源","工作台与任务","settings","本地交互","打开设置页设计参考，查看 GitHub 仓库和对应的设计使用。","R14","B24"],
["F77","按访谈维度切换提问与回答上下文","IP 提炼","profile","本地＋样例","切换表达习惯、能力案例等维度，核对回答按维度及来源保留。","R02","B03"],
["F78","挑选引用原话后形成记忆候选","IP 提炼","profile","本地交互","预览记忆候选时选择原话片段，检查审阅卡片是否保留原引文。","R02","B05"],
["F79","对照新增、修改、移除再发布 IP","IP 提炼","profile","本地交互","确认一条修改，打开版本对照；关闭与确认发布分别检查生效版本。","R03","B06"],
["F80","在列表切换并预览素材全文","素材与导入","materials","本地交互","用来源、用途、状态筛选后切换记录，右栏原文、用途和引用同步变化。","R04","B07"],
["F81","并排比较最多三个候选","创作与选题","create:2","本地交互","将两到三个候选加入对比，看观众收获、原文片段、核对项和讲述顺序。","R07","B12"],
["F82","保存采用理由和已核实补证","创作与选题","create:2","本地交互","采用一个角度时填写理由与核实事实，确认后在口播依据中检查。","R07","B13"],
["F83","预览并应用单段修改","口播共创","create:3","本地＋样例","生成草稿后选一段，核对改前改后。应用时仅替换该段并保留旧版。","R08","B15"],
["F84","按工作区、作品来源和关键词过滤","作品与指标","works","本地交互","在作品池搜索标题或角度，检查统计卡和列表同时刷新。","R09","B17"],
["F85","并列追溯定稿与实际发布内容","作品与指标","works","本地交互","登记与定稿不同的实际发布稿，详情展开后核对两份文本。","R09","B18"],
["F86","查看样本纳入与排除原因","数据与进化","review","本地交互","查看比较口径，核对样例隔离、归档、投流、窗口和缺失指标的计数。","R11","B20"],
["F87","指定试验方向及历史参照","数据与进化","review","本地交互","在两个满足门槛的方向中指定目标及参照，生成带基线的试验。","R12","B21"],
["F88","检查两条新作品的试验结果","数据与进化","review","本地交互","查看已入池、已发布和有效观察计数；满足保留条件后检查启用入口。","R12","B22"]
]
// CATALOG_END
void initApp();
