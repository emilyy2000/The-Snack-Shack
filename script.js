const products=[
  {id:'toastie',name:'Cheese Toastie',desc:'Hot, melty & golden',price:2.8,emoji:'🥪',category:'savoury',stock:'in',bg:'#ffe9a8'},
  {id:'pizza',name:'Pizza Slice',desc:'Tomato & mozzarella',price:2.2,emoji:'🍕',category:'savoury',stock:'low',bg:'#ffd8c6'},
  {id:'crisps',name:'Sea Salt Crisps',desc:'Crunchy classic',price:.8,emoji:'🍟',category:'savoury',stock:'in',bg:'#d9efca'},
  {id:'cookie',name:'Choc Chip Cookie',desc:'Soft-baked today',price:1.2,emoji:'🍪',category:'sweet',stock:'in',bg:'#ead6bc'},
  {id:'brownie',name:'Fudge Brownie',desc:'Rich & chocolatey',price:1.5,emoji:'🍫',category:'sweet',stock:'low',bg:'#d9c2b6'},
  {id:'fruit',name:'Fruit Pot',desc:'Fresh seasonal fruit',price:1.4,emoji:'🍓',category:'sweet',stock:'out',bg:'#ffd5dd'},
  {id:'juice',name:'Apple Juice',desc:'Chilled, 250ml',price:1.4,emoji:'🧃',category:'drinks',stock:'in',bg:'#ffefb1'},
  {id:'water',name:'Still Water',desc:'Chilled, 500ml',price:.7,emoji:'💧',category:'drinks',stock:'in',bg:'#cceafa'},
  {id:'combo',name:'Lunch Break Combo',desc:'Toastie + any juice',price:3.5,emoji:'🥪',category:'savoury',stock:'in',bg:'#ffe9a8'}
];
let basket=JSON.parse(localStorage.getItem('snackShackBasket')||'{}');
let cashMode=false;
const money=n=>`£${n.toFixed(2)}`;
const byId=id=>products.find(p=>p.id===id);
const menuGrid=document.querySelector('#menuGrid');

function renderMenu(filter='all'){
  menuGrid.innerHTML=products.filter(p=>p.id!=='combo'&&(filter==='all'||p.category===filter)).map(p=>`<article class="snack-card"><div class="snack-image" style="--card-bg:${p.bg}"><span class="stock ${p.stock}">${p.stock==='in'?'In stock':p.stock==='low'?'Low stock':'Sold out'}</span><span aria-hidden="true">${p.emoji}</span></div><div class="snack-info"><h3>${p.name}</h3><p>${p.desc}</p><div class="card-bottom"><span class="price">${money(p.price)}</span><button class="add-button" type="button" data-add="${p.id}" ${p.stock==='out'?'disabled':''} aria-label="Add ${p.name} to basket">+</button></div></div></article>`).join('');
}
function total(){return Object.entries(basket).reduce((sum,[id,q])=>sum+byId(id).price*q,0)}
function save(){localStorage.setItem('snackShackBasket',JSON.stringify(basket));updateBasket()}
function add(id){basket[id]=(basket[id]||0)+1;save();showToast(`${byId(id).name} added`)}
function change(id,amount){basket[id]=(basket[id]||0)+amount;if(basket[id]<=0)delete basket[id];save()}
function updateBasket(){
  const count=Object.values(basket).reduce((a,b)=>a+b,0), entries=Object.entries(basket);
  document.querySelector('#basketCount').textContent=count;document.querySelector('#drawerCount').textContent=`(${count})`;
  document.querySelector('#basketTotal').textContent=money(total());document.querySelector('#checkoutButton').disabled=!count;
  document.querySelector('#basketItems').innerHTML=entries.length?entries.map(([id,q])=>{const p=byId(id);return `<div class="basket-item"><div class="item-emoji">${p.emoji}</div><div class="item-details"><strong>${p.name}</strong><small>${money(p.price)} each</small><div class="quantity"><button data-change="${id}" data-amount="-1" aria-label="Remove one ${p.name}">−</button><span>${q}</span><button data-change="${id}" data-amount="1" aria-label="Add one ${p.name}">+</button></div></div><strong>${money(p.price*q)}</strong></div>`}).join(''):`<div class="empty-basket"><span>🛒</span><h3>Your basket is empty</h3><p>Add something tasty from today’s menu.</p></div>`;
}
function openBasket(open=true){document.querySelector('#basketDrawer').classList.toggle('open',open);document.querySelector('#overlay').classList.toggle('open',open);document.querySelector('#basketDrawer').setAttribute('aria-hidden',!open);document.querySelector('#basketButton').setAttribute('aria-expanded',open);document.body.style.overflow=open?'hidden':''}
function showToast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),1800)}
function openCheckout(){
  openBasket(false);const entries=Object.entries(basket);if(!entries.length)return;
  document.querySelector('#summaryItems').innerHTML=entries.map(([id,q])=>{const p=byId(id);return `<div class="summary-line"><span>${q} × ${p.name}</span><strong>${money(q*p.price)}</strong></div>`}).join('');
  ['summaryTotal','payAmount'].forEach(id=>document.querySelector('#'+id).textContent=money(total()));
  document.querySelector('#checkoutPage').classList.add('open');document.querySelector('#checkoutPage').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';document.querySelector('#checkoutFormView').hidden=false;document.querySelector('#confirmation').hidden=true;document.querySelector('#customerName').focus();
}
function closeCheckout(){document.querySelector('#checkoutPage').classList.remove('open');document.querySelector('#checkoutPage').setAttribute('aria-hidden','true');document.body.style.overflow=''}
document.addEventListener('click',e=>{const addBtn=e.target.closest('[data-add]');if(addBtn)add(addBtn.dataset.add);const changeBtn=e.target.closest('[data-change]');if(changeBtn)change(changeBtn.dataset.change,Number(changeBtn.dataset.amount));});
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderMenu(btn.dataset.filter)}));
document.querySelector('#basketButton').addEventListener('click',()=>openBasket(true));document.querySelector('#closeBasket').addEventListener('click',()=>openBasket(false));document.querySelector('#overlay').addEventListener('click',()=>openBasket(false));document.querySelector('#checkoutButton').addEventListener('click',openCheckout);document.querySelector('#backToMenu').addEventListener('click',closeCheckout);
function setPaymentMode(useCash){cashMode=useCash;const tabs=document.querySelector('.payment-tabs');tabs.children[0].classList.toggle('active',!cashMode);tabs.children[1].classList.toggle('active',cashMode);document.querySelector('#cardFields').hidden=cashMode;document.querySelectorAll('#cardFields input').forEach(i=>i.required=!cashMode);document.querySelector('.pay-button').childNodes[0].textContent=cashMode?'Place order ':'Pay '}
document.querySelector('#cashButton').addEventListener('click',()=>setPaymentMode(true));
document.querySelector('.payment-tabs button:first-child').addEventListener('click',()=>setPaymentMode(false));
document.querySelector('input[name="card"]').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim());
document.querySelector('input[name="expiry"]').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v});
document.querySelector('#paymentForm').addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.target);if(!cashMode&&form.get('card').replace(/\s/g,'').length<16){document.querySelector('input[name="card"]').setCustomValidity('Enter a 16-digit card number');e.target.reportValidity();document.querySelector('input[name="card"]').setCustomValidity('');return}document.querySelector('#confirmedName').textContent=form.get('name');document.querySelector('#orderNumber').textContent='#SS-'+Math.floor(1000+Math.random()*9000);document.querySelector('#checkoutFormView').hidden=true;document.querySelector('#confirmation').hidden=false;basket={};save();document.querySelector('#checkoutPage').scrollTo(0,0)});
document.querySelector('#newOrder').addEventListener('click',()=>{closeCheckout();document.querySelector('#paymentForm').reset()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')openBasket(false)});
renderMenu();updateBasket();
