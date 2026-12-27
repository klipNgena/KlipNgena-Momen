const WA_NUMBER = "6281234567890"; // nomor contoh fiktif untuk demo
const rupiah = n => "Rp" + n.toLocaleString("id-ID");

const EXTRAS = {
  makanan: [
    {id:"telur", name:"Telur dadar", price:5000},
    {id:"tahu-tempe", name:"Tahu + tempe", price:4000},
    {id:"sambal", name:"Sambal ekstra", price:3000},
    {id:"kerupuk", name:"Kerupuk udang", price:2000}
  ],
  minuman: [
    {id:"gelas-besar", name:"Gelas lebih besar", price:3000},
    {id:"extra-es", name:"Es ekstra", price:1000}
  ],
  paket: [
    {id:"telur", name:"Telur dadar", price:5000},
    {id:"kerupuk", name:"Kerupuk udang", price:2000},
    {id:"sambal", name:"Sambal ekstra", price:3000}
  ]
};

const MENU = [
  {id:"ayam-bakar", cat:"makanan", name:"Nasi Ayam Bakar Arang", desc:"Ayam bakar bumbu kecap rempah, nasi pulen, lalapan, sambal terasi dadakan.", price:18000, img:"img/ayam-bakar.svg", tag:"Andalan contoh",
   variantTitle:"Level sambal", variants:[{name:"Tidak pedas",price:0},{name:"Sedang",price:0},{name:"Pedas nampol",price:0}]},
  {id:"ayam-geprek", cat:"makanan", name:"Nasi Ayam Geprek", desc:"Ayam crispy digeprek sambal bawang, nasi, timun, dan kemangi.", price:15000, img:"img/ayam-geprek.svg",
   variantTitle:"Level sambal", variants:[{name:"Level 1",price:0},{name:"Level 3",price:0},{name:"Level 5",price:2000}]},
  {id:"lele", cat:"makanan", name:"Nasi Lele Goreng Rempah", desc:"Lele gurih renyah, nasi, lalapan, sambal tomat segar.", price:16000, img:"img/lele.svg",
   variantTitle:"Pilihan sambal", variants:[{name:"Sambal tomat",price:0},{name:"Sambal terasi",price:0},{name:"Sambal bawang",price:0}]},
  {id:"nasi-campur", cat:"makanan", name:"Nasi Campur Saka", desc:"Nasi, ayam suwir bumbu Bali, telur balado, kering tempe, sambal matah.", price:20000, img:"img/nasi-campur.svg",
   variantTitle:"Porsi nasi", variants:[{name:"Reguler",price:0},{name:"Nasi tambah",price:4000}]},
  {id:"es-teh", cat:"minuman", name:"Es Teh Melati", desc:"Teh melati diseduh pekat, manisnya pas, es batu kristal.", price:5000, img:"img/es-teh.svg",
   variantTitle:"Tingkat manis", variants:[{name:"Manis pas",price:0},{name:"Kurang manis",price:0},{name:"Tanpa gula",price:0}]},
  {id:"es-jeruk", cat:"minuman", name:"Es Jeruk Peras", desc:"Jeruk peras asli, segar asam manis, dibuat saat dipesan.", price:8000, img:"img/es-jeruk.svg",
   variantTitle:"Tingkat manis", variants:[{name:"Manis pas",price:0},{name:"Kurang manis",price:0}]},
  {id:"kopi", cat:"minuman", name:"Kopi Susu Aren", desc:"Espresso, susu segar, gula aren asli. Dingin dan creamy.", price:12000, img:"img/kopi.svg", tag:"Favorit contoh",
   variantTitle:"Kekuatan kopi", variants:[{name:"Reguler",price:0},{name:"Double shot",price:4000},{name:"Less coffee",price:0}]},
  {id:"paket-berdua", cat:"paket", name:"Paket Berdua", desc:"2 nasi ayam bakar, 2 es teh melati, kerupuk, sambal ekstra.", price:39000, img:"img/paket-berdua.svg", tag:"Hemat contoh",
   variantTitle:"Level sambal", variants:[{name:"Sedang",price:0},{name:"Pedas",price:0},{name:"Campur dua level",price:0}]},
  {id:"paket-keluarga", cat:"paket", name:"Paket Keluarga", desc:"4 nasi ayam bakar, 4 es teh, tahu tempe, lalapan besar, sambal ekstra.", price:75000, img:"img/paket-keluarga.svg",
   variantTitle:"Level sambal", variants:[{name:"Sedang",price:0},{name:"Pedas",price:0},{name:"Tidak pedas",price:0}]}
];

let cart = [];
let current = null;
let detailQty = 1;

const $ = s => document.querySelector(s);
const menuList = $("#menuList");

function renderMenu(cat="semua"){
  menuList.innerHTML = MENU.filter(m => cat==="semua" || m.cat===cat).map((m,i)=>`
    <article class="menu-card" data-id="${m.id}" style="animation-delay:${i*45}ms" tabindex="0" role="button" aria-label="Lihat detail ${m.name}">
      <img src="${m.img}" alt="Ilustrasi contoh ${m.name}" loading="lazy" width="640" height="480">
      <div class="menu-body">
        ${m.tag?`<span class="tag">${m.tag}</span>`:""}
        <h3>${m.name}</h3><p>${m.desc}</p>
        <div class="price-row"><span class="price">${rupiah(m.price)}</span>
        <button class="add-btn" data-add="${m.id}" aria-label="Tambah cepat ${m.name}">+</button></div>
      </div>
    </article>`).join("");
}

document.querySelectorAll(".segmented button").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".segmented button").forEach(b=>{b.classList.remove("active");b.setAttribute("aria-selected","false")});
    btn.classList.add("active"); btn.setAttribute("aria-selected","true");
    renderMenu(btn.dataset.cat);
  });
});

menuList.addEventListener("click",e=>{
  const add = e.target.closest("[data-add]");
  if(add){ e.stopPropagation(); quickAdd(add.dataset.add); return; }
  const card = e.target.closest(".menu-card");
  if(card) openDetail(card.dataset.id);
});
menuList.addEventListener("keydown",e=>{
  if(e.key==="Enter"){ const card=e.target.closest(".menu-card"); if(card) openDetail(card.dataset.id); }
});

function defaultLine(item){
  return {key:item.id+"|"+item.variants[0].name+"|", id:item.id, name:item.name, variant:item.variants[0].name,
    extras:[], note:"", unit:item.price+item.variants[0].price, qty:1};
}
function quickAdd(id){
  const item = MENU.find(m=>m.id===id);
  addLine(defaultLine(item));
  toast(item.name+" ditambahkan");
}
function addLine(line){
  const found = cart.find(c=>c.key===line.key);
  if(found) found.qty += line.qty; else cart.push(line);
  updateCartUI(true);
}

function openDetail(id){
  current = MENU.find(m=>m.id===id); detailQty = 1;
  $("#detailImg").src = current.img;
  $("#detailImg").alt = "Ilustrasi contoh " + current.name;
  $("#detailName").textContent = current.name;
  $("#detailDesc").textContent = current.desc;
  $("#variantTitle").textContent = current.variantTitle;
  $("#detailNote").value = "";
  $("#variantList").innerHTML = current.variants.map((v,i)=>`
    <label class="choice"><span class="left"><input type="radio" name="variant" value="${i}" ${i===0?"checked":""}>${v.name}</span>
    <span class="plus">${v.price?"+ "+rupiah(v.price):"Termasuk"}</span></label>`).join("");
  $("#extraList").innerHTML = EXTRAS[current.cat].map(x=>`
    <label class="choice"><span class="left"><input type="checkbox" name="extra" value="${x.id}">${x.name}</span>
    <span class="plus">+ ${rupiah(x.price)}</span></label>`).join("");
  document.querySelectorAll("#detailSheet input").forEach(inp=>inp.addEventListener("change",updateDetailTotal));
  updateDetailTotal();
  showSheet("#detailSheet");
}
function detailCalc(){
  const v = current.variants[Number(document.querySelector('input[name="variant"]:checked').value)];
  const extras = [...document.querySelectorAll('input[name="extra"]:checked')]
    .map(c=>EXTRAS[current.cat].find(x=>x.id===c.value));
  const unit = current.price + v.price + extras.reduce((s,x)=>s+x.price,0);
  return {v, extras, unit, total: unit*detailQty};
}
function updateDetailTotal(){
  $("#qtyVal").textContent = detailQty;
  $("#detailTotal").textContent = rupiah(detailCalc().total);
}
$("#qtyMinus").onclick = ()=>{ detailQty=Math.max(1,detailQty-1); updateDetailTotal(); };
$("#qtyPlus").onclick = ()=>{ detailQty=Math.min(50,detailQty+1); updateDetailTotal(); };
$("#addDetail").onclick = ()=>{
  const {v,extras,unit} = detailCalc();
  const note = $("#detailNote").value.trim();
  addLine({key:current.id+"|"+v.name+"|"+extras.map(x=>x.id).join(",")+"|"+note,
    id:current.id, name:current.name, variant:v.name, extras:extras.map(x=>x.name),
    note, unit, qty:detailQty});
  closeSheets(); toast(current.name+" masuk pesanan");
};

function cartCount(){ return cart.reduce((s,c)=>s+c.qty,0); }
function cartTotal(){ return cart.reduce((s,c)=>s+c.unit*c.qty,0); }

function updateCartUI(pop=false){
  const badge = $("#cartBadge");
  badge.textContent = cartCount(); badge.hidden = cartCount()===0;
  if(pop && cartCount()){ badge.classList.remove("pop"); void badge.offsetWidth; badge.classList.add("pop"); }
  $("#waFloatText").textContent = cartCount()? "Kirim · "+rupiah(cartTotal()) : "WhatsApp";
  $("#cartEmpty").style.display = cart.length? "none":"block";
  $("#cartItems").innerHTML = cart.map((c,i)=>`
    <div class="cart-item">
      <div class="grow"><h4>${c.name}</h4>
      <p>${c.variant}${c.extras.length?" · + "+c.extras.join(", "):""}${c.note?"<br>Catatan: "+escapeHtml(c.note):""}<br>${rupiah(c.unit)} / porsi</p>
      <div class="mini-stepper"><button data-dec="${i}" aria-label="Kurangi">−</button><strong>${c.qty}</strong><button data-inc="${i}" aria-label="Tambah">+</button></div></div>
      <span class="line-total">${rupiah(c.unit*c.qty)}</span>
    </div>`).join("");
  $("#subTotal").textContent = rupiah(cartTotal());
  $("#grandTotal").textContent = rupiah(cartTotal());
}
$("#cartItems").addEventListener("click",e=>{
  const inc=e.target.closest("[data-inc]"), dec=e.target.closest("[data-dec]");
  if(inc) cart[Number(inc.dataset.inc)].qty++;
  if(dec){ const i=Number(dec.dataset.dec); cart[i].qty--; if(cart[i].qty<=0) cart.splice(i,1); }
  if(inc||dec) updateCartUI();
});
function escapeHtml(s){ return s.replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }

function waMessage(){
  const lines = ["Halo Saka Rasa (demo contoh), saya mau pesan:",""];
  cart.forEach((c,i)=>{
    lines.push(`${i+1}. ${c.name} x${c.qty} — ${rupiah(c.unit*c.qty)}`);
    lines.push(`   Varian: ${c.variant}`);
    if(c.extras.length) lines.push(`   Tambahan: ${c.extras.join(", ")}`);
    if(c.note) lines.push(`   Catatan: ${c.note}`);
  });
  lines.push("", "Total menu: " + rupiah(cartTotal()));
  const name=$("#custName").value.trim(), mode=$("#custMode").value, addr=$("#custAddr").value.trim();
  if(name) lines.push("Nama: "+name);
  lines.push("Cara: "+mode);
  if(mode==="Diantar" && addr) lines.push("Alamat: "+addr);
  lines.push("", "Terima kasih.");
  return lines.join("\n");
}
function sendWhatsApp(){
  if(!cart.length){ toast("Pilih menu dulu ya"); document.querySelector("#menu").scrollIntoView({behavior:"smooth"}); return; }
  window.open("https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(waMessage()),"_blank");
}
$("#sendWa").onclick = sendWhatsApp;
$("#waFloat").onclick = ()=>{ cart.length? showSheet("#cartSheet") : sendWhatsApp(); };
$("#openCart").onclick = ()=>showSheet("#cartSheet");

function showSheet(sel){
  document.querySelectorAll(".sheet").forEach(s=>{
    if("#"+s.id!==sel){ s.classList.remove("show"); s.hidden=true; }
  });
  const bd=$("#sheetBackdrop"); bd.hidden=false; requestAnimationFrame(()=>bd.classList.add("show"));
  const sh=$(sel); sh.hidden=false; requestAnimationFrame(()=>requestAnimationFrame(()=>sh.classList.add("show")));
  document.body.style.overflow="hidden";
}
function closeSheets(keepBackdrop=false){
  document.querySelectorAll(".sheet").forEach(s=>{ s.classList.remove("show"); setTimeout(()=>{ if(!s.classList.contains("show")) s.hidden=true; },240); });
  if(!keepBackdrop){
    const bd=$("#sheetBackdrop"); bd.classList.remove("show"); setTimeout(()=>bd.hidden=true,220);
    document.body.style.overflow="";
  }
}
$("#sheetBackdrop").onclick = ()=>closeSheets();
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeSheets());
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeSheets(); });

let toastTimer;
function toast(msg){
  const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}

// status buka contoh 10.00-21.00
(function(){
  const h=new Date().getHours(), open=h>=10&&h<21;
  $("#statusBuka").textContent = open? "Buka sekarang · sampai 21.00" : "Tutup · buka 10.00–21.00";
})();

// bottom nav active state
const navLinks=[...document.querySelectorAll(".bottom-nav a")];
const obs=new IntersectionObserver(es=>es.forEach(en=>{
  if(en.isIntersecting) navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+en.target.id));
}),{rootMargin:"-40% 0px -55% 0px"});
["beranda","galeri","menu"].forEach(id=>obs.observe(document.getElementById(id)));

// PWA
let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredPrompt=e; $("#installBtn").hidden=false; });
$("#installBtn").onclick=async()=>{ if(!deferredPrompt)return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; $("#installBtn").hidden=true; };
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

renderMenu();
updateCartUI();
