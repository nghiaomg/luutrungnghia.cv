// Tương tác ở hero: mắt nhìn theo con trỏ, nền dịch nhẹ, bấm avatar để "gửi request"
{
  const hero = document.querySelector('.hero');
  const me = hero.querySelector('.me');
  const bubble = me.querySelector('.bubble');
  const racks = hero.querySelector('.racks');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let svg = null;

  // Nhúng SVG để điều khiển được mắt và server. Mở bằng file:// thì fetch bị chặn, giữ ảnh thường.
  const img = me.querySelector('img');
  fetch(img.getAttribute('src'))
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((text) => {
      const el = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
      if (el.nodeName !== 'svg') return;
      el.querySelector('metadata')?.remove();
      el.setAttribute('aria-hidden', 'true');
      img.replaceWith(el);
      svg = el;
    })
    .catch(() => {});

  const look = (x, y) => {
    if (calm.matches) return;
    const box = hero.getBoundingClientRect();
    racks.style.translate = `${((x - box.left) / box.width - 0.5) * -24}px 0`;
    if (!svg) return;
    const s = svg.getBoundingClientRect();
    const dx = x - (s.left + s.width * 0.443);
    const dy = y - (s.top + s.height * 0.443);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 250) * 11; // lệch tối đa 11 đơn vị trong viewBox
    svg.querySelectorAll('#eyes > *').forEach((e) => { e.style.translate = `${(dx / d) * k}px ${(dy / d) * k}px`; });
  };
  hero.addEventListener('pointermove', (e) => look(e.clientX, e.clientY));
  hero.addEventListener('pointerdown', (e) => look(e.clientX, e.clientY));

  const steps = {
    en: ['POST /magic …', 'Checking the signature …', '202 Accepted. Magic queued.'],
    vi: ['POST /magic …', 'Đang kiểm tra chữ ký …', '202 Accepted. Phép màu đã vào hàng đợi.'],
  };
  const colors = ['#5fe39a', '#4cb3cf', '#fffdfb', '#ff8d83'];
  let timers = [];

  const burst = (x, y) => {
    for (let i = 0; i < 14; i++) {
      const dot = document.createElement('i');
      dot.className = 'spark';
      dot.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      me.append(dot);
      const a = (i / 14) * Math.PI * 2;
      const r = 70 + Math.random() * 70;
      dot.animate(
        [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(200deg) scale(.3)`, opacity: 0 }],
        { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' },
      ).onfinish = () => dot.remove();
    }
  };

  me.addEventListener('click', (e) => {
    const lang = document.documentElement.lang === 'vi' ? 'vi' : 'en';
    timers.forEach(clearTimeout);
    bubble.classList.remove('ok');
    bubble.textContent = steps[lang][0];
    timers = [
      setTimeout(() => { bubble.textContent = steps[lang][1]; }, 500),
      setTimeout(() => { bubble.textContent = steps[lang][2]; bubble.classList.add('ok'); }, 1200),
    ];
    if (calm.matches) return;
    const box = me.getBoundingClientRect();
    const byKey = e.detail === 0; // bấm bằng bàn phím thì nổ từ chồng server
    burst(byKey ? box.width * 0.78 : e.clientX - box.left, byKey ? box.height * 0.55 : e.clientY - box.top);
    svg?.querySelectorAll('#server, #hands, #palm').forEach((el) => el.animate(
      [{ translate: '0 0' }, { translate: '0 -45px' }, { translate: '0 8px' }, { translate: '0 0' }],
      { duration: 600, easing: 'ease-out' },
    ));
  });

  // Đổi ngôn ngữ thì script.js đặt lại câu gợi ý, nên huỷ lượt đang chạy
  document.querySelector('#lang').addEventListener('click', () => {
    timers.forEach(clearTimeout);
    bubble.classList.remove('ok');
  });
}
