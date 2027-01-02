// SPDX-License-Identifier: GPL-3.0-only
const methods = [
  {label:'Buy Me a Coffee', url:'', domains:['buymeacoffee.com','www.buymeacoffee.com']},
  {label:'카카오페이', qr:'', url:'', domains:['qr.kakaopay.com','qr.kakao.com']},
  {label:'PayPal · 해외', url:'', domains:['paypal.me','www.paypal.me','www.paypal.com','paypal.com']},
];
const menu = document.querySelector('#methods');
const english = document.documentElement.lang === 'en';
for (const m of methods) {
  if (english) m.label = m.label.replace('카카오페이','KakaoPay').replace(' · 해외',' · International');
  if (m.qr && ['kakao.png','toss.png'].includes(m.qr)) {
    const row = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = m.label+(english?' QR code':' QR 보기');
    const img = document.createElement('img');
    img.src = m.qr;
    img.alt = m.label+' QR';
    img.width = 200;
    row.append(title,img);
    menu.append(row);
  }
  if (!m.url) continue;
  let u;
  try { u = new URL(m.url); } catch { continue; }
  if (u.protocol !== 'https:' || !m.domains.includes(u.hostname) || u.username || u.password) continue;
  const link = document.createElement('a');
  link.href = u.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = m.label+' ↗';
  menu.append(link);
}
if (menu.children.length) document.querySelector('#soon').hidden = true;

