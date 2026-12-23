import icon0 from 'lucide/icons/arrow-left.svg?raw';
import icon1 from 'lucide/icons/arrow-right.svg?raw';
import icon2 from 'lucide/icons/arrow-up-right.svg?raw';
import icon3 from 'lucide/icons/bell.svg?raw';
import icon4 from 'lucide/icons/bike.svg?raw';
import icon5 from 'lucide/icons/car.svg?raw';
import icon6 from 'lucide/icons/car-front.svg?raw';
import icon7 from 'lucide/icons/chevron-down.svg?raw';
import icon8 from 'lucide/icons/chevron-right.svg?raw';
import icon9 from 'lucide/icons/circle-check.svg?raw';
import icon10 from 'lucide/icons/code.svg?raw';
import icon11 from 'lucide/icons/credit-card.svg?raw';
import icon12 from 'lucide/icons/cross.svg?raw';
import icon13 from 'lucide/icons/file-check.svg?raw';
import icon14 from 'lucide/icons/file-plus.svg?raw';
import icon15 from 'lucide/icons/file-text.svg?raw';
import icon16 from 'lucide/icons/headset.svg?raw';
import icon17 from 'lucide/icons/heart-pulse.svg?raw';
import icon18 from 'lucide/icons/history.svg?raw';
import icon19 from 'lucide/icons/house.svg?raw';
import icon20 from 'lucide/icons/landmark.svg?raw';
import icon21 from 'lucide/icons/layout-grid.svg?raw';
import icon22 from 'lucide/icons/lock-keyhole.svg?raw';
import icon23 from 'lucide/icons/phone.svg?raw';
import icon24 from 'lucide/icons/piggy-bank.svg?raw';
import icon25 from 'lucide/icons/plane.svg?raw';
import icon26 from 'lucide/icons/quote.svg?raw';
import icon27 from 'lucide/icons/refresh-cw.svg?raw';
import icon28 from 'lucide/icons/search.svg?raw';
import icon29 from 'lucide/icons/send.svg?raw';
import icon30 from 'lucide/icons/settings.svg?raw';
import icon31 from 'lucide/icons/shield.svg?raw';
import icon32 from 'lucide/icons/shield-check.svg?raw';
import icon33 from 'lucide/icons/shield-plus.svg?raw';
import icon34 from 'lucide/icons/sparkles.svg?raw';
import icon35 from 'lucide/icons/text.svg?raw';
import icon36 from 'lucide/icons/ticket.svg?raw';
import icon37 from 'lucide/icons/type.svg?raw';
import icon38 from 'lucide/icons/user-round.svg?raw';
import icon39 from 'lucide/icons/wallet.svg?raw';
import icon40 from 'lucide/icons/x.svg?raw';

const icons = {
  'arrow-left': icon0,
  'arrow-right': icon1,
  'arrow-up-right': icon2,
  'bell': icon3,
  'bike': icon4,
  'car': icon5,
  'car-front': icon6,
  'chevron-down': icon7,
  'chevron-right': icon8,
  'circle-check': icon9,
  'code': icon10,
  'credit-card': icon11,
  'cross': icon12,
  'file-check': icon13,
  'file-plus': icon14,
  'file-text': icon15,
  'headset': icon16,
  'heart-pulse': icon17,
  'history': icon18,
  'house': icon19,
  'landmark': icon20,
  'layout-grid': icon21,
  'lock-keyhole': icon22,
  'phone': icon23,
  'piggy-bank': icon24,
  'plane': icon25,
  'quote': icon26,
  'refresh-cw': icon27,
  'search': icon28,
  'send': icon29,
  'settings': icon30,
  'shield': icon31,
  'shield-check': icon32,
  'shield-plus': icon33,
  'sparkles': icon34,
  'text': icon35,
  'ticket': icon36,
  'type': icon37,
  'user-round': icon38,
  'wallet': icon39,
  'x': icon40,
};

export function icon(name) {
  return `<i class="icon" aria-hidden="true">${icons[name] ?? ''}</i>`;
}
