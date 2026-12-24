import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import { icon } from './icons.js';
import './style.css';
import { products, vouchers, offers, notifications, initialState } from './data.js';
import {
  card, cardHeader, cardTitle, cardDescription, cardContent, cardFooter, cardImage,
  cardSubtitle, cardThumbnail, cardValue, cardTimestamp,
} from './card.js';
import { escapeHtml as safe } from './html.js';

const key = 'secure-plus-v1';
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const notice = document.querySelector('#toast');
const money = value => 'RM ' + Number(value).toLocaleString('en-MY', {minimumFractionDigits:2,maximumFractionDigits:2});
const readStore = (name, fallback) => {
  try { return JSON.parse(localStorage.getItem(name)) ?? fallback; }
  catch { return fallback; }
};
let state = {...structuredClone(initialState), ...readStore(key, {})};
let quote = readStore(key + '-quote', null);
let slide = 0;
let activeTab = 'quote';
let voucherMode = 'available';
let policyMode = 'policies';
let toastTimer;
const save = () => localStorage.setItem(key, JSON.stringify(state));
const getProduct = id => products.find(item => item.id === id);
const initials = () => safe(state.profile.name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join(''));
const go = route => { if (location.hash === '#/' + route) render(); else location.hash = '/' + route; };
const link = (route,label,cls='') => `<a href="#/${route}" class="${cls}">${label}</a>`;
const button = (action,label,cls='button') => `<button type="button" class="${cls}" data-action="${action}">${label}</button>`;
const tile = (name,tone='lilac') => `<span class="tile ${tone}">${icon(name)}</span>`;
const tabs = (items,current,action) => `<div class="tabs" aria-label="Sections">${items.map(([id,label])=>button(action + ':' + id,label,id===current?'selected':'')).join('')}</div>`;
const intro = (title,desc,back) => `<div class="page-head">${back?link(back,icon('arrow-left')+' Back','back'):''}<h1>${title}</h1><p>${desc}</p></div>`;
const section = (title,desc,action='') => `<div class="section-title"><div><h2>${title}</h2><p>${desc}</p></div>${action}</div>`;
const empty = (symbol,title,desc,action='') => `<div class="empty">${tile(symbol)}<h3>${title}</h3><p>${desc}</p>${action}</div>`;
const field = (label,name,value='',type='text',extra='') => `<label>${label}<input name="${name}" type="${type}" value="${safe(value)}" ${extra}></label>`;
const select = (label,name,values) => `<label>${label}<select name="${name}">${values.map(value=>`<option>${safe(value)}</option>`).join('')}</select></label>`;
const navItems = [['home','house','Home'],['products','layout-grid','Explore'],['policies','shield-check','My policies'],['vouchers','ticket','Vouchers']];
const routeNow = () => location.hash.slice(2) || 'home';

function nav(route, mobile=false) {
  const section = route.split('/')[0];
  return navItems.concat(mobile?[['settings','user-round','Account']]:[]).map(([id,symbol,label])=>{
    const selected = id===section || (id==='products' && ['product','checkout'].includes(section)) || (id==='policies' && ['policy','claim'].includes(section)) || (id==='settings' && ['settings','profile','privacy','autopay','notifications','help','chat'].includes(section));
    return `<a href="#/${id}" ${selected?'aria-current="page"':''}>${icon(symbol)}<span>${label}</span></a>`;
  }).join('');
}

function header(route) {
  return `<header class="site-header"><div class="shell top">
    ${link('home',`<span class="brand-icon">${icon('shield-plus')}</span><span>secure<span class="plus">+</span></span>`,'brand')}
    <nav class="desktop-nav" aria-label="Main navigation">${nav(route)}</nav>
    <div class="head-actions">
      <a href="#/notifications" class="icon-button notification" aria-label="Notifications">${icon('bell')}${state.read?'':'<b></b>'}</a>
      ${link('settings',`<span class="avatar">${initials() || 'SP'}</span><span class="account-name">${state.signedIn?safe(state.profile.name.split(' ')[0]):'Account'}</span>${icon('chevron-down')}`,'account')}
    </div></div></header>`;
}

function policyCard(policy, compact=false) {
  if (!policy) return empty('shield','No active policies','Explore plans to find cover that fits.',link('products','Explore insurance','button primary'));
  const product = getProduct(policy.product);
  return card(`
    ${cardHeader(tile(product.icon,product.tone)+cardTitle(product.name)+cardDescription(safe(policy.label)), '<span class="status"><span></span>Active</span>')}
    ${cardContent(`<dl class="policy-meta"><dt>Policy number</dt><dd>${safe(policy.id)}</dd><dt>Renews on</dt><dd>${safe(policy.renewal)}</dd></dl>`)}
    ${cardFooter(link('policy/'+policy.id,'View policy '+icon('arrow-right'),'button secondary wide'))}
  `, { className:'policy-card', size:compact?'sm':'default' });
}

function productCard(product) {
  return card(`
    ${cardHeader(tile(product.icon,product.tone)+cardTitle(product.name)+cardDescription(product.desc), icon('arrow-up-right'))}
    ${cardFooter(`<div class="price">From ${cardValue(money(product.price))} / ${product.unit}</div>`)}
  `, { tag:'a', href:'#/product/'+product.id, className:'product-card' });
}

function voucherCard(voucher) {
  const used = state.used.includes(voucher.id);
  const claimed = state.claimed.includes(voucher.id);
  const action = used ? '<span class="used">Used</span>' : claimed ? '<span class="status"><span></span>Claimed</span>' : button('voucher:'+voucher.id,'Claim','button secondary');
  return card(`
    ${tile(voucher.icon,voucher.tone)}
    ${cardHeader(cardTitle(voucher.title)+cardDescription(voucher.detail))}
    ${cardFooter(action)}
  `, { className:'voucher-card', size:'sm' });
}

function offerCard(offer) {
  return card(`
    ${cardImage({ src:'/protection.webp', alt:'Umbrella sheltering a house and a car', width:1000, height:667 })}
    <div class="hero-copy">
      ${cardHeader(`<span class="offer-tag">${icon('sparkles')} ${offer.tag}</span>${cardTitle(offer.title, 'h2')}`)}
      ${cardContent(cardDescription(offer.detail))}
      ${cardFooter(link(offer.route,offer.action+' '+icon('arrow-right'),'button hero-button'))}
    </div>
    <div class="dots" aria-label="Select an offer">${offers.map((item,i)=>`<button data-action="slide:${i}" class="${i===slide?'current':''}" aria-label="${item.tag}" aria-pressed="${i===slide}"></button>`).join('')}</div>
  `, { tag:'section', label:'Insurance offers', className:'hero' });
}

function home() {
  return `<div class="welcome"><div><h1>Welcome back, ${safe(state.profile.name.split(' ')[0]) || 'Aina'} <span class="wave">✦</span></h1><p>Explore insurance and manage your coverage in one place.</p></div>
  ${link('help',icon('headset')+' Help center','button plain help-link')}</div>
  <div class="overview">${offerCard(offers[slide])}
    <section class="policy-panel"><div class="panel-title"><h2>My coverage</h2>${link('policies','View all '+icon('chevron-right'),'text-link')}</div>${policyCard(state.policies[0],true)}</section>
  </div>
  <section class="block">${section('Explore insurance','Get coverage for the people and things you care about.',link('products','View all products '+icon('arrow-right'),'text-link'))}
    <div class="categories">${products.map(product=>link('product/'+product.id,tile(product.icon,product.tone)+`<strong>${product.short}</strong>`,'category')).join('')}
    ${link('products',tile('layout-grid','neutral')+'<strong>View more</strong>','category')}</div>
  </section>
  <section class="block">${section('Recommended plans','Flexible cover for your everyday needs.',link('products','Browse plans '+icon('arrow-right'),'text-link'))}<div class="product-grid">${[products[0],products[3],products[2]].map(productCard).join('')}</div></section>
  <section class="block">${section('Vouchers','Save on eligible insurance plans.',link('vouchers','View vouchers '+icon('arrow-right'),'text-link'))}<div class="voucher-grid">${vouchers.slice(0,2).map(voucherCard).join('')}</div></section>`;
}

function catalog() {
  return intro('Explore insurance','Compare protection for your vehicle, trips, health and more.') + `<label class="search">${icon('search')}<input type="search" id="search" placeholder="Search insurance plans" aria-label="Search insurance plans"></label><div class="product-grid" id="catalog">${products.map(productCard).join('')}</div>`;
}

function productPage(product) {
  const typeFields = product.kind==='vehicle' ? `${select('Coverage plan','plan',['Comprehensive','Third-party'])}${field('Vehicle registration','registration', 'VFK 2481','text','required maxlength="16"')}${select('Vehicle model','model',product.id==='car'?['Perodua Myvi','Proton Saga','Honda City']:['Honda Wave','Yamaha Y15ZR','Modenas Kriss'])}${field('Postal code','postcode',state.profile.postcode,'text','required inputmode="numeric" pattern="[0-9]{5}"')}${select('Marital status','marital',['Single','Married','Prefer not to say'])}` :
    product.kind==='travel' ? `${select('Travel type','plan',['Single Trip','Annual Trip'])}${select('Destination','destination',['Malaysia','Singapore','Thailand','Japan','Worldwide'])}${field('Departure date','start',new Date().toISOString().slice(0,10),'date','required')}${field('Travellers','travellers','1','number','min="1" max="10" required')}` :
    `${select('Coverage plan','plan',['Basic','Gold'])}${field('Full name','name',state.profile.name,'text','required maxlength="80"')}${select('Coverage for','people',['Individual','Family'])}`;
  const faqs = [['Who provides this cover?','Secure+ uses fictional quotes for this app. No insurer issues a policy from these prices.'],['How can I see the full coverage?','Generate a quote and review the plan summary before continuing to checkout.'],['How do I renew my policy?','Open My policies and choose the policy you want to review or renew.']];
  const content = activeTab==='quote' ? `<form data-form="quote" data-id="${product.id}"><h2>Coverage details</h2><div class="fields">${typeFields}${field('Referral code (optional)','referral','','text','maxlength="24"')}</div>
     <label class="check"><input type="checkbox" required> I agree to use mock information for this quote.</label><button class="button primary">${product.kind==='vehicle'?'Get a quote':'Review quote'} ${icon('arrow-right')}</button></form>` :
    activeTab==='claim' ? `<h2>How to make a claim</h2><ol class="steps"><li>Choose your active cover in My policies.</li><li>Enter the incident date and what happened.</li><li>Submit your details and check the status under Claims.</li></ol>${link('policies','Go to my policies','button primary')}` :
    `<h2>Frequently asked questions</h2>${faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`;
  return intro(product.name,product.desc,'products')+`<div class="detail-grid"><section class="card">${tabs([['quote','Quote'],['claim','How to claim'],['faq','FAQ']],activeTab,'detail')}${content}</section>
    <aside class="card benefits"><div class="side-illustration ${product.tone}">${icon(product.icon)}</div><h2>What’s covered</h2><ul>${product.benefits.map(benefit=>`<li>${icon('circle-check')}${benefit}</li>`).join('')}</ul>
    <div class="summary-line"><span>Starting from</span><b>${money(product.price)} / ${product.unit}</b></div>${link('vouchers',icon('ticket')+' Available vouchers '+icon('chevron-right'),'button secondary wide')}</aside></div>`;
}

function checkout() {
  const product = quote && getProduct(quote.product);
  if (!product) return intro('Checkout','Generate a quote to continue.','products')+empty('file-text','No quote selected','Choose an insurance product first.',link('products','Browse plans','button primary'));
  const eligible = vouchers.filter(v=>state.claimed.includes(v.id) && !state.used.includes(v.id) && (v.id==='WELCOME12' || (v.id==='TRAVEL20' && product.id==='travel') || (v.id==='ROADTAX' && product.kind==='vehicle' && quote.plan==='Comprehensive')));
  return intro('Review and pay','Check your coverage and payment details.','product/'+product.id)+`<div class="detail-grid">
    <form data-form="pay" class="card"><h2>Payment method</h2><label class="payment-option"><input type="radio" name="method" value="Demo card" checked>${icon('credit-card')} Demo card <span>•••• 4242</span></label>
    <label class="payment-option"><input type="radio" name="method" value="Demo online banking">${icon('landmark')} Demo online banking</label>
    <label>Apply a voucher<select name="voucher" id="voucher-select"><option value="">No voucher</option>${eligible.map(v=>`<option value="${v.id}" data-rate="${v.rate}">${v.title}</option>`).join('')}</select></label>
    <p class="soft-note">${icon('lock-keyhole')} This is a mock payment. No money will be charged.</p><button class="button primary">Confirm mock payment ${icon('arrow-right')}</button></form>
    <aside class="card"><h2>Order summary</h2><div class="summary-product">${tile(product.icon,product.tone)}<div><h3>${product.name}</h3><p>${safe(quote.label)}</p></div></div>
    <div class="summary-line"><span>Coverage plan</span><b>${safe(quote.plan)}</b></div><div class="summary-line"><span>Premium</span><b>${money(quote.price)}</b></div><div class="summary-line"><span>Voucher saving</span><b id="discount">${money(0)}</b></div><div class="summary-line total"><span>Total payment</span><b id="total">${money(quote.price)}</b></div></aside>
  </div>`;
}

function policies() {
  return intro('My policies','Manage your cover and check the status of your claims.') +
    tabs([['policies','Active policies'],['claims','Claims']],policyMode,'policies') +
    (policyMode==='policies' ? (state.policies.length?`<div class="product-grid">${state.policies.map(policy=>policyCard(policy)).join('')}</div>`:policyCard(null)) :
      (state.claims.length?`<div class="list-card">${state.claims.map(claim=>`<div class="list-row">${tile('file-check')}<div><b>${safe(claim.id)}</b><p>${safe(claim.policy)} · ${safe(claim.date)}</p></div><span class="status"><span></span>Submitted</span></div>`).join('')}</div>`:empty('file-check','No claims yet','Claims submitted from your policies will appear here.')));
}

function policyPage(policy) {
  const product = getProduct(policy.product);
  return intro(product.name,'Policy '+safe(policy.id),'policies')+`<div class="detail-grid"><section class="card"><h2>Coverage overview</h2>
  ${[['Insured item',policy.label],['Policy number',policy.id],['Plan',policy.plan],['Premium',money(policy.price)],['Renewal date',policy.renewal]].map(([label,value])=>`<div class="summary-line"><span>${label}</span><b>${safe(value)}</b></div>`).join('')}</section>
  <aside class="card"><h2>Manage policy</h2><p class="muted">Submit a claim or review available cover for your next renewal.</p>
  ${link('claim/'+policy.id,icon('file-plus')+' Start a claim','button primary wide')}${link('product/'+policy.product,icon('refresh-cw')+' Review renewal options','button secondary wide')}</aside></div>`;
}

function claimPage(policy) {
  return intro('Submit a claim','Tell us what happened under policy '+safe(policy.id)+'.','policy/'+policy.id)+`<form class="card narrow" data-form="claim" data-id="${policy.id}"><div class="fields one">${field('Incident date','date','','date','required')}${select('Incident type','type',['Accidental damage','Theft or loss','Medical expense','Trip disruption','Other'])}
  <label>Description<textarea name="description" rows="4" required maxlength="300" placeholder="Describe the incident using mock details"></textarea></label></div><button class="button primary">Submit mock claim ${icon('arrow-right')}</button></form>`;
}

function voucherPage() {
  const items = vouchers.filter(v=>voucherMode==='available' || (voucherMode==='claimed' && state.claimed.includes(v.id) && !state.used.includes(v.id)) || (voucherMode==='history' && state.used.includes(v.id)));
  return intro('Insurance vouchers','Claim offers and apply eligible vouchers at checkout.') +
    tabs([['available','Available'],['claimed','My vouchers'],['history','History']],voucherMode,'vouchers') +
    (items.length?`<div class="voucher-grid">${items.map(voucherCard).join('')}</div>`:empty('ticket',voucherMode==='history'?'No vouchers used yet':'No claimed vouchers yet','Browse available offers to find a voucher.',button('vouchers:available','Explore vouchers','button primary')));
}

const settings = [['profile','user-round','My insurance profile','Contact details and address'],['vouchers','ticket','My vouchers','Claimed offers and voucher history'],['autopay','credit-card','Auto-pay management','Manage automatic renewals'],['privacy','lock-keyhole','Privacy management','Consent and notification preferences'],['help','headset','Help center','Answers and insurance support']];
function settingsPage() {
  const accountAction = state.signedIn ? button('signout','Sign out','button secondary wide') : link('signin','Sign in','button primary wide');
  const account = card(`
    ${cardHeader(`<span class="avatar large">${initials()}</span>${cardTitle(safe(state.profile.name), 'h2')}${cardSubtitle(safe(state.profile.email))}`)}
    ${cardFooter(accountAction)}
  `, { tag:'aside', className:'account-card' });
  return intro('Account','Manage your Secure+ profile and preferences.')+`<div class="detail-grid"><section class="list-card">
  ${settings.map(([route,symbol,title,note])=>link(route,tile(symbol)+`<div><b>${title}</b><p>${note}</p></div>`+icon('chevron-right'),'list-row')).join('')}</section>
  ${account}</div>`;
}
function profilePage() {
  return intro('My insurance profile','Update the mock details used to prefill forms.','settings')+`<form class="card narrow" data-form="profile"><div class="fields">${field('Full name','name',state.profile.name,'text','required maxlength="80"')}${field('Email address','email',state.profile.email,'email','required')}${field('Phone number','phone',state.profile.phone,'tel','required')}${field('Postal code','postcode',state.profile.postcode,'text','required pattern="[0-9]{5}" inputmode="numeric"')}</div>
  <button class="button primary">Save profile</button></form>`;
}
function toggle(name,title,desc) {
  return `<label class="toggle-row"><span><b>${title}</b><small>${desc}</small></span><input type="checkbox" role="switch" data-toggle="${name}" ${state[name]?'checked':''}></label>`;
}
function preferences(route) {
  return route==='privacy' ? intro('Privacy management','Control communications for your mock account.','settings')+`<div class="card narrow">${toggle('marketing','Marketing updates','Receive offers and product updates.')}${toggle('reminders','Policy reminders','Receive updates about renewals and policy changes.')}</div>` :
    intro('Auto-pay management','Manage how your mock plans renew.','settings')+`<div class="card narrow"><div class="summary-product">${tile('credit-card')}<div><h3>Demo card ending in 4242</h3><p>Saved mock payment method</p></div></div>${toggle('autopay','Automatic renewals','Use the saved demo card for mock renewals.')}</div>`;
}

function notificationsPage() {
  const cards = notifications.map(([symbol,title,desc,date])=>card(`
    ${cardThumbnail(tile(symbol))}
    ${cardHeader(cardTitle(title, 'h2')+cardDescription(desc))}
    ${cardFooter(cardTimestamp(date))}
  `, { className:'notification-card', size:'sm' }));
  return intro('Notifications','Policy updates, offers and reminders.','home')+`<div class="notification-list narrow">${cards.join('')}</div>`;
}
function helpPage() {
  const items = [['Where do I find my policy?','Open My policies and select View policy to see your cover and renewal details.'],['How do I apply a voucher?','Claim it on the Vouchers page, then select it at checkout for an eligible plan.'],['How do I submit a claim?','Open an active policy and select Start a claim. You can check its status under My policies → Claims.']];
  return intro('Help center','Find answers or talk to mock insurance support.','home')+`<div class="detail-grid"><section class="card"><h2>Common questions</h2>${items.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section><aside class="card">${tile('headset')}<h2>Insurance Services</h2><p class="muted">Ask about policies, claims, or vouchers.</p>${link('chat','Start a chat '+icon('arrow-right'),'button primary')}</aside></div>`;
}
function chatPage() {
  return intro('Insurance Services','Mock support chat','help')+`<section class="card narrow chat"><div class="messages"><p class="bubble">Hi! How can we help you with your insurance today?</p>${state.chat.map(([author,message])=>`<p class="bubble ${author==='you'?'mine':''}">${safe(message)}</p>`).join('')}</div>
  <form data-form="chat"><input name="message" placeholder="Type a message" aria-label="Type a message" required maxlength="300"><button class="button primary" aria-label="Send message">${icon('send')}</button></form></section>`;
}
function auth(route) {
  const layouts = {
    signin:['Welcome back','Sign in to your mock Secure+ account.'],
    register:['Create your account','Set up a local mock insurance profile.'],
    forgot:['Reset your password','Use a sample email to simulate recovery.'],
    verify:['Verify your email','Use the mock verification code 123456.'],
    reset:['Choose a new password','Complete the mock password reset.']
  };
  const [title,desc] = layouts[route];
  return intro(title,desc,'settings')+`<form class="card narrow" data-form="${route}"><div class="fields one">
    ${route==='register'?field('Full name','name','','text','required maxlength="80"'):''}
    ${['signin','register','forgot'].includes(route)?field('Email address','email',route==='register'?'':state.profile.email,'email','required'):''}
    ${['signin','register','reset'].includes(route)?field('Mock password','password','','password','required minlength="6"'):''}
    ${route==='verify'?field('Verification code','code','','text','inputmode="numeric" required pattern="123456" title="Enter 123456"'):''}</div>
    <button class="button primary">${{signin:'Sign in',register:'Create account',forgot:'Send mock code',verify:'Verify',reset:'Reset password'}[route]}</button>
    ${route==='signin'?`<div class="auth-links">${link('forgot','Forgot password?','text-link')}${link('register','Create an account','text-link')}${button('demo','Continue as Aina','text-link')}</div>`:''}</form>`;
}

function render() {
  const route = routeNow();
  const [page,id] = route.split('/');
  const product = getProduct(id);
  const policy = state.policies.find(item=>item.id===id);
  if (page==='notifications' && !state.read) { state.read=true; save(); }
  const pages = {
    home, products:catalog, product:()=>product && productPage(product), checkout, policies, policy:()=>policy && policyPage(policy), claim:()=>policy && claimPage(policy),
    vouchers:voucherPage, settings:settingsPage, profile:profilePage, privacy:()=>preferences(page), autopay:()=>preferences(page), notifications:notificationsPage,
    help:helpPage, chat:chatPage, signin:()=>auth(page), register:()=>auth(page), forgot:()=>auth(page), verify:()=>auth(page), reset:()=>auth(page)
  };
  const content = Object.hasOwn(pages,page) && pages[page]();
  app.innerHTML = header(route)+`<main id="main" class="shell main" tabindex="-1">${content || intro('Page not found','Select a page from the main navigation.','home')}</main><footer class="site-footer shell"><span>secure<b>+</b> · Mock insurance app</span>${link('help','Help center')}</footer><nav class="mobile-nav" aria-label="Main navigation">${nav(route,true)}</nav>`;
  document.title = (app.querySelector('h1')?.textContent ?? 'Insurance')+' | Secure+';
  if (page==='chat') {
    const messages = app.querySelector('.messages');
    messages.scrollTop = messages.scrollHeight;
  }
}

function toast(text) {
  notice.textContent=text;
  notice.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>notice.classList.remove('visible'),3100);
}
function modal(symbol,title,text,action) {
  dialog.innerHTML=`<form method="dialog"><button class="icon-button dialog-close" aria-label="Close dialog">${icon('x')}</button></form><div class="dialog-content">${tile(symbol,'teal')}<h2 id="dialog-title">${title}</h2><p>${text}</p>${action}</div>`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.showModal();
}
function rerender(action) {
  render();
  [...app.querySelectorAll('[data-action]')].find(element=>element.dataset.action===action)?.focus({preventScroll:true});
}

document.addEventListener('click', event=>{
  const control=event.target.closest('[data-action]');
  if (!control) {
    if (dialog.open && event.target.closest('a[href^="#/"]')) dialog.close();
    return;
  }
  const action=control.dataset.action;
  const [verb,value]=action.split(':');
  if (verb==='slide') slide=Number(value);
  else if (verb==='detail') activeTab=value;
  else if (verb==='vouchers') voucherMode=value;
  else if (verb==='policies') policyMode=value;
  else if (verb==='voucher' && vouchers.some(v=>v.id===value) && !state.claimed.includes(value)) {
    state.claimed.push(value); save(); toast('Voucher claimed.');
  } else if (verb==='signout' || verb==='demo') {
    state.signedIn=verb==='demo'; save(); go(state.signedIn?'home':'signin'); return;
  }
  rerender(action);
});
document.addEventListener('input', event=>{
  if (event.target.id!=='search') return;
  const term=event.target.value.trim().toLowerCase();
  const found=products.filter(item=>(item.name+' '+item.desc+' '+item.short).toLowerCase().includes(term));
  document.querySelector('#catalog').innerHTML=found.length?found.map(productCard).join(''):empty('search','No matching plans','Try searching for car, travel, or health.');
});
document.addEventListener('change', event=>{
  const input=event.target;
  if (input.dataset.toggle) {
    state[input.dataset.toggle]=input.checked; save(); toast('Preference saved.');
  }
  if (input.id==='voucher-select' && quote) {
    const discount=quote.price*Number(input.selectedOptions[0].dataset.rate || 0);
    document.querySelector('#discount').textContent=money(discount);
    document.querySelector('#total').textContent=money(quote.price-discount);
  }
});
document.addEventListener('submit', event=>{
  const form=event.target;
  const type=form.dataset.form;
  if (!type) return;
  event.preventDefault();
  const fields=Object.fromEntries(new FormData(form));
  if (type==='quote') {
    const product=getProduct(form.dataset.id);
    const multiplier={Gold:1.65,'Annual Trip':28,'Third-party':.58}[fields.plan] || 1;
    const price=Math.round(product.price*multiplier*(Number(fields.travellers) || (fields.people==='Family'?2.1:1))*100)/100;
    const label=product.kind==='vehicle'?fields.model+' · '+fields.registration.toUpperCase():product.kind==='travel'?fields.destination+' · '+fields.travellers+' traveller(s)':fields.people+' coverage';
    quote={product:product.id,plan:fields.plan,price,label};
    localStorage.setItem(key+'-quote',JSON.stringify(quote));
    modal('file-check','Your quote is ready',`${safe(fields.plan)} · ${money(price)} / ${fields.plan==='Annual Trip'?'year':product.unit}`,link('checkout','Review and pay '+icon('arrow-right'),'button primary wide'));
  } else if (type==='pay' && quote) {
    const voucher=vouchers.find(v=>v.id===fields.voucher && state.claimed.includes(v.id) && !state.used.includes(v.id));
    if (voucher) state.used.push(voucher.id);
    const id='SP-MY-'+Date.now().toString(36).slice(-7).toUpperCase();
    const date=new Date();
    const product=getProduct(quote.product);
    if (product.unit==='month') date.setMonth(date.getMonth()+1);
    else if (product.unit==='trip' && quote.plan==='Single Trip') date.setDate(date.getDate()+7);
    else date.setFullYear(date.getFullYear()+1);
    state.policies.unshift({...quote,id,price:Math.round(quote.price*(1-(voucher?.rate || 0))*100)/100,renewal:date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})});
    save();
    quote=null;
    localStorage.removeItem(key+'-quote');
    go('policy/'+id);
    modal('circle-check','Payment successful',`Your mock policy ${id} is active.`,link('policy/'+id,'View policy '+icon('arrow-right'),'button primary wide'));
  } else if (type==='claim') {
    state.claims.unshift({...fields,id:'CL-'+Date.now().toString(36).slice(-7).toUpperCase(),policy:form.dataset.id});
    save(); policyMode='claims'; go('policies'); toast('Mock claim submitted.');
  } else if (type==='profile') {
    state.profile=fields; save(); render(); toast('Profile saved.');
  } else if (type==='chat') {
    const message=fields.message.trim();
    if (!message) return;
    const answer=/claim/i.test(message)?'To submit a claim, open My policies, select your cover, and choose Start a claim.':/voucher|discount/i.test(message)?'Claim a voucher in Vouchers and select it at checkout for an eligible plan.':'You can view coverage and renewal details in My policies, or compare available plans in Explore.';
    state.chat.push(['you',message],['support',answer]); save(); render();
    app.querySelector('input[name="message"]').focus();
  } else if (['signin','register'].includes(type)) {
    if (fields.name) state.profile.name=fields.name;
    state.profile.email=fields.email;
    state.signedIn=true; save(); go('home'); toast('Signed in to your mock account.');
  } else if (type==='forgot') go('verify');
  else if (type==='verify') go('reset');
  else if (type==='reset') { go('signin'); toast('Mock password reset complete.'); }
});

window.addEventListener('hashchange',()=>{
  activeTab='quote';
  render();
  window.scrollTo(0,0);
  if (!dialog.open) app.querySelector('main').focus({preventScroll:true});
});
render();
