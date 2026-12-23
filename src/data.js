export const products = [
  { id:'car', name:'Car Insurance', short:'Car', icon:'car-front', tone:'lilac', desc:'Complete protection for your everyday drive.', price:480, unit:'year', kind:'vehicle', benefits:['24/7 roadside assistance','Accidental damage, fire and theft','Optional windscreen and flood coverage'] },
  { id:'motorcycle', name:'Motorcycle Insurance', short:'Motorcycle', icon:'bike', tone:'pink', desc:'Ride confidently with flexible cover.', price:88, unit:'year', kind:'vehicle', benefits:['Comprehensive or third-party cover','Optional roadside assistance','Free road tax voucher on eligible plans'] },
  { id:'accident', name:'Personal Accident', short:'Personal Accident', icon:'heart-pulse', tone:'orange', desc:'A safety net for life’s unexpected moments.', price:1.67, unit:'month', kind:'person', benefits:['Up to RM40,000 accident coverage','Family rates available','Flexible Basic and Gold plans'] },
  { id:'travel', name:'Travel Takaful', short:'Travel', icon:'plane', tone:'blue', desc:'From weekend trips to your next big adventure.', price:2.25, unit:'trip', kind:'travel', benefits:['24/7 travel assistance','Medical and trip disruption benefits','Single-trip and annual options'] },
  { id:'wallet', name:'Wallet Protection', short:'Wallet Protection', icon:'wallet', tone:'teal', desc:'Cover for your cards and digital wallet.', price:6.9, unit:'month', kind:'person', benefits:['Eligible unauthorized card transactions','Selected e-wallet losses','Simple online claims'] },
  { id:'health', name:'Critical Illness Cover', short:'Health', icon:'cross', tone:'pink', desc:'Financial support when it matters most.', price:32, unit:'month', kind:'person', benefits:['Cover for seven critical illnesses','Second medical opinion benefit','Multiple levels of cover'] },
  { id:'savings', name:'Savings Protection', short:'Savings', icon:'piggy-bank', tone:'orange', desc:'Build savings while protecting your family.', price:100, unit:'month', kind:'person', benefits:['Flexible contribution levels','Life coverage','Long-term savings benefits'] }
];

export const vouchers = [
  { id:'WELCOME12', title:'12% off your first plan', detail:'No minimum spend · New customers', icon:'ticket', tone:'lilac', rate:.12 },
  { id:'ROADTAX', title:'Free road tax voucher', detail:'Eligible comprehensive motor plans', icon:'car-front', tone:'teal', rate:0 },
  { id:'TRAVEL20', title:'20% off Travel Takaful', detail:'Single and annual trip plans', icon:'plane', tone:'blue', rate:.2 }
];

export const offers = [
  { tag:'WELCOME OFFER', title:'Protection made simple.', detail:'Get 12% off your first protection plan and cover what matters most.', action:'Explore insurance', route:'products' },
  { tag:'MOTOR OFFER', title:'Drive with peace of mind.', detail:'Get a free road tax voucher with eligible comprehensive motor cover.', action:'Get a quote', route:'product/car' },
  { tag:'TRAVEL OFFER', title:'Go further, worry less.', detail:'Save up to 20% on Travel Takaful for your next trip.', action:'Explore travel cover', route:'product/travel' }
];

export const notifications = [
  ['shield-check','Your car policy is active','Your coverage for Perodua Myvi is ready to view.','Today'],
  ['ticket','A welcome offer for you','Claim 12% off your first protection plan.','Yesterday'],
  ['bell','Renewal reminder','Your comprehensive car cover renews on 18 Dec 2027.','22 Dec']
];

export const initialState = {
  profile:{name:'Aina Rahman',email:'aina@example.com',phone:'+60 12 555 0142',postcode:'57100'},
  policies:[{id:'SP-MY-24081',product:'car',label:'Perodua Myvi · VFK 2481',plan:'Comprehensive',price:480,renewal:'18 Dec 2027'}],
  claimed:[], used:[], autopay:false, marketing:false, reminders:true, read:false,
  chat:[], claims:[], signedIn:true
};
