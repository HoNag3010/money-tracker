'use strict'
const $ = s => document.querySelector(s)
const paths = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M3 4h18v16H3z M7 9h.1 M7 15h.1 M11 9h6 M11 15h6',
 add:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 7v10 M7 12h10',
 budget:'M3 18a10 10 0 1 1 18 0 M12 14l4-6 M5 12h1 M18 12h1 M8 7l1 1 M12 5v1 M12 13a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
 report:'M10 2a10 10 0 1 0 10 14L10 12z M14 2v7l8-1a10 10 0 0 0-8-6 M15 12l7 2v-3z',
 gear:'M10 2h4l.6 2.6 2 .9 2.4-1.2 2.4 3.5-1.9 2 .5 2.2 2 1.5-1.4 4-2.7-.2-1.6 1.6-.2 2.5H8l-.3-2.5-1.6-1.6-2.7.2-1.4-4L4 12l.5-2.2-1.9-2L5 4.3l2.4 1.2 2-.9z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
 right:'M9 5l7 7-7 7',out:'M5 19L19 5M6 5h13v13',in:'M19 5L5 19M5 6v13h13',move:'M3 7h18l-4-4M21 17H3l4 4'
}
function icon(name,size=24){
 const fill=['grid','report','gear'].includes(name)?'currentColor':'none'
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${paths[name]}" fill="${fill}" fill-rule="evenodd" stroke="currentColor" stroke-width="${fill==='none'?2:1}" stroke-linejoin="round" stroke-linecap="round"/></svg>`
}
const tabs=['Tổng quan','Giao dịch','Thêm','Ngân sách','Báo cáo','Tài khoản','Cài đặt']
const types=['Chi tiêu','Thu nhập','Chuyển tiền']
const categories=['Ăn uống','Di chuyển','Mua sắm','Nhà ở','Giải trí','Sức khỏe','Khác']
const pad=n=>String(n).padStart(2,'0')
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const today=iso(new Date())
const month=today.slice(0,7)
const monthAt=i=>iso(new Date(+month.slice(0,4),+month.slice(5)-1+i,1)).slice(0,7)
const money=n=>n.toLocaleString('en-US')+' ₫'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(action,label,cls='')=>`<button type="button" data-action="${action}" class="${cls}">${label}</button>`
const key='money-tracker-web-v1'
function sample(){
 const entries=[2150000,3450000,1720000,2740000,4460000].map((amount,i)=>({date:monthAt(i-5)+'-12',type:0,category:categories[i],title:categories[i],account:0,amount}))
 function add(days,title,amount,type,category,account){
  entries.push({date:month+'-'+pad(Math.max(1,+today.slice(-2)-days)),title,amount,type,category,account})
 }
 add(5,'Lương tháng này',18500000,1,'Lương',0)
 add(4,'Siêu thị',1360000,0,'Mua sắm',0)
 add(3,'Ăn tối',420000,0,'Ăn uống',1)
 add(2,'Grab',85000,0,'Di chuyển',0)
 add(1,'Cà phê',55000,0,'Ăn uống',1)
 add(0,'Ăn trưa',125000,0,'Ăn uống',0)
 return {accounts:[{name:'Ngân hàng',amount:26000000},{name:'Tiền mặt',amount:2400000}],entries,budgets:[{category:'Ăn uống',amount:3000000},{category:'Di chuyển',amount:1500000}],categories:[...categories]}
}
let db=JSON.parse(localStorage.getItem(key))||sample()
let page=0,filter=0,period=1
const sum=(rows,type)=>rows.reduce((n,r)=>n+(r.type===type?r.amount:0),0)
const current=()=>db.entries.filter(r=>r.date.startsWith(month))
const balance=i=>db.entries.reduce((n,r)=>n+(r.account===i?(r.type===1?1:-1)*r.amount:0)+(r.type===2&&r.to===i?r.amount:0),db.accounts[i].amount)
const total=()=>db.accounts.reduce((n,_,i)=>n+balance(i),0)
function chart(){
 const totals={}
 for(const r of db.entries)if(!r.type)totals[r.date.slice(0,7)]=(totals[r.date.slice(0,7)]||0)+r.amount
 const first=Object.keys(totals).sort()[0]
 if(!first)return '<div class="box hint">Chưa có khoản chi</div>'
 const months=[]
 for(let i=0;i<6||monthAt(-i)>=first;i++)months.unshift(monthAt(-i))
 const max=Math.max(...Object.values(totals)), scale=10**Math.floor(Math.log10(max/4))
 const step=Math.ceil(max/4/scale*2)*scale/2
 const x=i=>33+i*66,y=n=>14+144*(1-n/(4*step))
 const width=months.length*66
 const coords=months.map((m,i)=>x(i)+','+y(totals[m]||0)).join(' ')
 const ticks=[4,3,2,1,0]
 return `<div class="plot"><aside>${ticks.map(t=>`<span style="top:${y(t*step)-7}px">${money(t*step)}</span>`).join('')}</aside>
 <div class="chart"><svg width="${width}" height="188" style="width:${width}px" role="img" aria-label="Tổng chi tiêu theo tháng">
 <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#6056f6" stop-opacity=".2"/><stop offset="1" stop-color="#6056f6" stop-opacity=".01"/></linearGradient></defs>
 ${ticks.map(t=>`<path d="M0 ${y(t*step)}h${width}" stroke="#d6d6df"/>`).join('')}
 <polygon points="33,158 ${coords} ${width-33},158" fill="url(#shade)"/>
 <polyline points="${coords}" fill="none" stroke="#6056f6" stroke-width="3" stroke-linejoin="round"/>
 ${months.map((m,i)=>`<g><title>${m}: ${money(totals[m]||0)}</title><circle cx="${x(i)}" cy="${y(totals[m]||0)}" r="4.5" fill="#6056f6" stroke="white" stroke-width="2"/><text x="${x(i)}" y="179" text-anchor="middle" fill="#696975" font-size="11">${m.slice(5)}/${m.slice(0,4)}</text></g>`).join('')}
 </svg></div></div>`
}
function entries(limit){
 const list=db.entries.map((r,i)=>({...r,i})).filter(r=>limit||!filter||r.type===filter-1)
 list.sort((a,b)=>b.date.localeCompare(a.date)||b.i-a.i)
 return list.slice(0,limit||list.length).map(r=>{
  const dir=['out','in','move'][r.type]
  const sub=r.type===2?db.accounts[r.account].name+' → '+db.accounts[r.to].name:r.category
  return btn('entry:'+r.i,`<span class="round ${dir}">${icon(dir,19)}</span><span><b>${esc(r.title)}</b><small>${esc(sub)}</small></span><span><b class="${r.type===1?'in':''}">${['−','+',''][r.type]}${money(r.amount)}</b><small>${r.date.split('-').reverse().join('/')}</small></span>`,'item')
 }).join('')||'<p class="hint">Chưa có giao dịch</p>'
}
function dashboard(){
 return `<header><div><h1>Xin chào 👋</h1><small>tháng ${+month.slice(5)} năm ${month.slice(0,4)}</small></div>${btn('page:6',icon('gear',21)+'<span style="position:absolute;clip-path:inset(50%)">Cài đặt</span>','round')}</header>
 ${btn('page:5',`<span>Số dư</span><strong class="amount">${money(total())}</strong>
 <div class="pair"><div><small>${icon('in',14)}Thu nhập</small><b>${money(sum(current(),1))}</b></div>
 <div><small>${icon('out',14)}Chi tiêu</small><b>${money(sum(current(),0))}</b></div></div>
 <div class="row">Xem các tài khoản ${icon('right',17)}</div>`,'hero')}
 ${btn('page:3',`<div class="item"><span class="out">${icon('budget',21)}</span><span><b>Ngân sách</b><small>${db.budgets.length} ngân sách</small></span></div>`,'box')}
 <h2>Chi tiêu theo tháng</h2>${chart()}<h2>Giao dịch gần đây</h2>${entries(3)}`
}
const segments=(items,value,action)=>'<div class="segments">'+items.map((name,i)=>btn(action+':'+i,name,i===value?'chosen':'')).join('')+'</div>'
function reports(){
 const week=new Date(today+'T12:00')
 week.setDate(week.getDate()-(week.getDay()+6)%7)
 const rows=db.entries.filter(r=>period===0?r.date>=iso(week)&&r.date<=today:r.date.startsWith(period===1?month:month.slice(0,4)))
 const spent=sum(rows,0),income=sum(rows,1)
 const colors=['#ff9100','#ff4373','#518aff','#8656ee','#18b7b0']
 const slices=[],items=[]
 let start=0
 db.categories.forEach((c,i)=>{
  const n=sum(rows.filter(r=>r.category===c),0)
  if(!n)return
  const color=colors[i%colors.length],end=start+100*n/spent
  slices.push(color+' '+start+'% '+end+'%')
  start=end
  items.push(`<p class="row"><span><b style="color:${color}">●</b> ${esc(c)}</span>${money(n)}</p>`)
 })
 return segments(['Tuần','Tháng','Năm'],period,'period')+`
 <div class="pair"><div class="box"><small>Thu nhập</small><b class="in">${money(income)}</b></div><div class="box"><small>Chi tiêu</small><b class="out">${money(spent)}</b></div></div>
 <h2>Chi tiêu theo danh mục</h2><div class="box">${spent?'<div class="ring" style="background:conic-gradient('+slices.join(',')+')"></div>'+items.join('<br>'):'Chưa có khoản chi'}</div>
 <div class="box"><small>Thu nhập trừ chi tiêu</small><b>${money(income-spent)}</b></div>`
}
function render(){
 document.title=tabs[page]+' · Money Tracker'
 $('nav').innerHTML=tabs.slice(0,5).map((t,i)=>btn('page:'+i,icon(['grid','list','add','budget','report'][i])+t,page===i?'active':'')).join('')
 let html=page?`<header><h1>${tabs[page]}</h1>${btn('page:0','Tổng quan','text')}</header>`:dashboard()
 if(page===1)html+=segments(['Tất cả',...types],filter,'filter')+entries()
 if(page===3)html+=db.budgets.map((b,i)=>{
  const n=sum(current().filter(r=>b.category==='Tất cả'||r.category===b.category),0)
  return btn('budget:'+i,`<b>${esc(b.category)}</b><progress max="${b.amount}" value="${n}"></progress><small>Đã chi ${money(n)} / ${money(b.amount)}</small>`,'box')
 }).join('')+btn('budget','＋ Thêm ngân sách','text')
 if(page===4)html+=reports()
 if(page===5)html+=`<div class="hero">Tổng số dư<strong class="amount">${money(total())}</strong></div>`+db.accounts.map((a,i)=>btn('account:'+i,`<div class="row">${esc(a.name)}<b>${money(balance(i))}</b></div>`,'box')).join('')+btn('account','＋ Thêm tài khoản','text')
 if(page===6)html+=btn('page:5','Tài khoản ›','box')+btn('category','Thêm danh mục chi tiêu ›','box')+'<h2>Dữ liệu bản web</h2><p class="hint">Bản xem thử bắt đầu với dữ liệu minh họa. Thay đổi chỉ lưu trên trình duyệt này, không đồng bộ với iOS hay ngân hàng.</p><br>'+btn('clear','Xóa dữ liệu và bắt đầu mới','box danger')+btn('reset','Khôi phục dữ liệu mẫu','box')
 $('main').innerHTML=html
 if($('.chart'))$('.chart').scrollLeft=$('.chart').scrollWidth
}
const input=(label,name,value,attrs='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${attrs} required></label>`
const select=(label,name,items,value)=>`<label>${label}<select name="${name}">${items.map(([k,v])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
function save(next){
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{alert('Không thể lưu. Hãy kiểm tra quyền lưu trữ của trình duyệt.');return}
 db=next
 $('dialog').close()
 render()
}
function edit(kind,index){
 const form=$('form'),dialog=$('dialog')
 const collection={entry:'entries',budget:'budgets',account:'accounts',category:'categories'}[kind]
 const item=db[collection][index]||{}
 const name={entry:'giao dịch',budget:'ngân sách',account:'tài khoản',category:'danh mục'}[kind]
 const accounts=db.accounts.map((a,i)=>[i,a.name])
 const cats=db.categories.map(c=>[c,c])
 let html=`<header><h1>${index===undefined?'Thêm':'Sửa'} ${name}</h1>${btn('close','Hủy','text')}</header>`
 if(kind==='entry')html+=select('Loại giao dịch','type',types.map((v,i)=>[i,v]),item.type||0)
 if(kind!=='category')html+=input(kind==='account'?'Số dư ban đầu (₫)':'Số tiền (₫)','amount',item.amount??(kind==='account'?0:''),'type="number" step="1" max="999999999999999" '+(kind==='account'?'':'min="1"'))
 if(kind==='entry'){
  html+=select('Tài khoản','account',accounts,item.account??0)+select('Chuyển đến','to',accounts,item.to??1)
  html+=select('Danh mục','category',cats,item.category)+input('Nguồn thu','source',item.type===1?item.category:'Lương')
  html+=input('Nội dung','title',item.title||'','maxlength="70"')+input('Ngày giao dịch','date',item.date||today,'type="date" min="1900-01-01" max="'+today+'"')
 }else if(kind==='budget')html+=select('Danh mục','category',[['Tất cả','Tất cả'],...cats],item.category)
 else html+=input('Tên '+name,'name',item.name||'','maxlength="36"')
 form.innerHTML=html+'<div class="actions">'+(index===undefined?'':btn('delete','Xóa','danger'))+'<button class="primary">Lưu</button></div>'
 const field=n=>form.elements.namedItem(n)
 if(kind==='entry'){
  const update=()=>['category','source','to'].forEach((n,i)=>{
   field(n).disabled=field(n).parentElement.hidden=Number(field('type').value)!==i
  })
  field('type').onchange=update
  update()
 }
 const next=structuredClone(db)
 const list=next[collection]
 if(index!==undefined)form.querySelector('[data-action=delete]').onclick=()=>{
  if(kind==='account'){
   if(list.length===1||db.entries.some(r=>r.account===index||r.to===index))return alert('Cần giữ ít nhất một tài khoản và các tài khoản đã có giao dịch.')
   for(const r of next.entries){if(r.account>index)r.account--;if(r.to>index)r.to--}
  }
  if(confirm('Xóa '+name+' này?')){list.splice(index,1);save(next)}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const r=Object.fromEntries(new FormData(form))
  for(const k in r){
   r[k]=r[k].trim()
   if(!r[k])return alert('Vui lòng điền đầy đủ thông tin.')
   if(['type','account','to','amount'].includes(k))r[k]=Number(r[k])
  }
  if(r.type===2&&(r.to===undefined||r.account===r.to))return alert('Hãy chọn hai tài khoản khác nhau.')
  if(r.type===1)r.category=r.source
  if(kind==='category'&&list.includes(r.name))return alert('Danh mục đã tồn tại.')
  list[index??list.length]=kind==='category'?r.name:r
  save(next)
 }
 dialog.showModal()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]')
 if(!button)return
 const [action,arg]=button.dataset.action.split(':')
 const i=arg===undefined?undefined:Number(arg)
 if(action==='close')return $('dialog').close()
 if(action==='page'){
  if(i===2)return edit('entry')
  page=i;filter=0;window.scrollTo(0,0)
 }else if(action==='filter')filter=i
 else if(action==='period')period=i
 else if(action==='reset'||action==='clear'){
  if(confirm('Thay thế toàn bộ dữ liệu trên trình duyệt này?')){
   page=0
   save(action==='reset'?sample():{accounts:[{name:'Tiền mặt',amount:0}],entries:[],budgets:[],categories:[...categories]})
  }
  return
 }else if(action!=='delete')return edit(action,i)
 render()
})
render()
