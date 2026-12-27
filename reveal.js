// Hiệu ứng xuất hiện khi cuộn tới. Không có JS hoặc bật "giảm chuyển động" thì mọi thứ hiện sẵn.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const waiting = new Map(); // phần tử -> các animation đang chờ

  const seen = new IntersectionObserver((entries) => {
    let order = 0; // những thứ cùng vào màn hình thì chạy so le
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const delay = order++ * 90;
      waiting.get(target).forEach((a) => {
        a.effect.updateTiming({ delay: a.effect.getTiming().delay + delay });
        a.play();
      });
      waiting.delete(target);
      seen.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  const reveal = (selector, frames, { parts, step = 0, duration = 600, easing = 'cubic-bezier(.2,.7,.2,1)' } = {}) => {
    document.querySelectorAll(selector).forEach((el) => {
      const targets = parts ? [...el.querySelectorAll(parts)] : [el];
      const list = targets.map((t, i) => {
        const a = t.animate(frames, { duration, easing, delay: i * step, fill: 'backwards' });
        a.pause();
        return a;
      });
      waiting.set(el, [...(waiting.get(el) || []), ...list]);
      seen.observe(el);
    });
  };

  const rise = [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }];
  const fromLeft = [{ opacity: 0, translate: '-70px 0' }, { opacity: 1, translate: '0 0' }];

  reveal('.band .head', rise);
  reveal('.cases', rise);
  // Máy chủ trượt vào tủ rack, rồi đèn LED bật. Điện thoại: khối cao nên chỉ trượt nhẹ, nhanh
  const small = matchMedia('(max-width: 720px)').matches;
  reveal('.rack > .unit', small ? rise : fromLeft, { duration: small ? 350 : 700 });
  reveal('.rack > .unit', [{ opacity: 0.1 }, { opacity: 1, offset: 0.3 }, { opacity: 0.2, offset: 0.6 }, { opacity: 1 }],
    { parts: '.leds i', step: 180, duration: 1100, easing: 'linear' });
  reveal('.repo', [{ opacity: 0, translate: '0 36px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }]);
  reveal('#open-source .btn', rise);
  reveal('.job', rise, { parts: ':scope > *', step: 130 });
  // Lưới kỹ năng có nền tối ở khe, nên chỉ cho chữ bên trong xuất hiện
  if (!small) reveal('.skills', rise, { parts: 'dt, dd', step: 55, duration: 450 });
  reveal('.contact .wrap > :not(.peek)', rise);
  // Theo dõi khung .peek nhưng chỉ đẩy ảnh bên trong: đẩy cả khung thì nó bị cắt mất và không bao giờ được tính là đã thấy
  reveal('.peek', [{ translate: '0 100%' }, { translate: '0 0' }], { parts: 'img', duration: 800, easing: 'cubic-bezier(.3,1.4,.5,1)' });

  // In trang thì hiện hết
  addEventListener('beforeprint', () => waiting.forEach((list) => list.forEach((a) => a.finish())));
}
