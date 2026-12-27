{
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  /* ---------- Mô phỏng request ---------- */

  // Mỗi lớp: [giá trị khi qua, giá trị khi bị chặn]
  const gates = [
    { vi: ['203.0.113.24', '198.51.100.7'], en: ['203.0.113.24', '198.51.100.7'] },
    { vi: ['Đúng đối tác', 'Không tồn tại'], en: ['Known partner', 'Does not exist'] },
    { vi: ['Khớp nội dung', 'Không khớp nội dung'], en: ['Matches payload', 'Does not match payload'] },
    { vi: ['Token còn hạn', 'Token hết hạn'], en: ['Token still valid', 'Token expired'] },
    { vi: ['Được tạo giao dịch', 'Chỉ được xem'], en: ['Can create transactions', 'Read only'] },
  ];
  const idle = { vi: 'Chưa chạy tới', en: 'Not reached' };
  const checking = { vi: 'Đang kiểm tra…', en: 'Checking…' };

  // stop: vị trí lớp chặn request, -1 là qua hết
  const cases = {
    ok: {
      stop: -1, code: '202 Accepted',
      vi: 'Qua đủ năm lớp. Giao dịch được đẩy vào RabbitMQ để worker xử lý tiếp, nên API trả lời ngay.',
      en: 'All five checks passed. The transaction goes to RabbitMQ for a worker to process, so the API answers right away.',
    },
    ip: {
      stop: 0, code: '403 Forbidden',
      vi: 'IP không nằm trong whitelist. Request dừng ngay ở lớp ngoài cùng.',
      en: 'The IP is not on the whitelist. The request stops at the outermost layer.',
    },
    key: {
      stop: 1, code: '401 Unauthorized',
      vi: 'API key không khớp với đối tác nào.',
      en: 'The API key does not belong to any partner.',
    },
    sign: {
      stop: 2, code: '401 Unauthorized',
      vi: 'Nội dung đã đổi sau khi ký, nên chữ ký không còn khớp.',
      en: 'The payload changed after it was signed, so the signature no longer matches.',
    },
    token: {
      stop: 3, code: '401 Unauthorized',
      vi: 'Token đã hết hạn. Đối tác cần lấy token mới rồi gửi lại.',
      en: 'The token has expired. The partner needs a new one before retrying.',
    },
    role: {
      stop: 4, code: '403 Forbidden',
      vi: 'Đã biết người gửi là ai, nhưng vai trò này không được tạo giao dịch.',
      en: 'The sender is known, but this role may not create transactions.',
    },
  };

  const gateEls = $$('.gate');
  const reply = $('.reply');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let lang = 'en';
  let current = 'ok';
  let run = 0;

  const setGate = (i, state, text) => {
    gateEls[i].className = `gate ${state}`;
    gateEls[i].querySelector('span').textContent = text;
  };

  const showReply = (key) => {
    const c = cases[key];
    reply.classList.toggle('bad', c.stop >= 0);
    $('#code').textContent = c.code;
    $('#msg').textContent = c[lang];
  };

  const showResult = (key) => {
    const { stop } = cases[key];
    gates.forEach((g, i) => {
      if (stop < 0 || i < stop) setGate(i, 'ok', g[lang][0]);
      else if (i === stop) setGate(i, 'bad', g[lang][1]);
      else setGate(i, '', idle[lang]);
    });
    showReply(key);
  };

  const send = async (key) => {
    const id = ++run;
    current = key;
    $$('.cases button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.case === key)));
    if (calm.matches) return showResult(key);

    const { stop } = cases[key];
    gates.forEach((_, i) => setGate(i, '', idle[lang]));
    $('#code').textContent = '…';
    $('#msg').textContent = '';
    reply.classList.remove('bad');

    for (let i = 0; i < gates.length; i++) {
      setGate(i, '', checking[lang]);
      await wait(300);
      if (id !== run) return; // đã chọn request khác
      if (i === stop) break;
      setGate(i, 'ok', gates[i][lang][0]);
    }
    showResult(key);
  };

  $$('.cases button').forEach((b) => b.addEventListener('click', () => send(b.dataset.case)));

  /* ---------- Thu gọn danh sách dài trên điện thoại ---------- */

  const more = $$('.project ul')
    .filter((list) => list.children.length > 3 && !list.closest('.compact'))
    .map((list, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'more';
      list.id = `points-${i}`;
      list.classList.add('long');
      button.setAttribute('aria-controls', list.id);
      list.after(button);
      return { list, button };
    });

  const labelMore = () => more.forEach(({ list, button }) => {
    const open = list.classList.contains('open');
    const rest = list.children.length - 2;
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open
      ? { vi: 'Thu gọn', en: 'Show less' }[lang]
      : { vi: `Xem thêm ${rest} ý`, en: `Show ${rest} more` }[lang];
  });

  more.forEach(({ list, button }) => button.addEventListener('click', () => {
    list.classList.toggle('open');
    labelMore();
  }));
  labelMore();

  /* ---------- Song ngữ ---------- */

  const texts = $$('[data-vi]').map((el) => ({ el, en: el.innerHTML, vi: el.dataset.vi }));
  const labels = $$('[data-vi-label]').map((el) => ({ el, en: el.getAttribute('aria-label'), vi: el.dataset.viLabel }));
  const alts = $$('[data-vi-alt]').map((el) => ({ el, en: el.alt, vi: el.dataset.viAlt }));
  const toggle = $('#lang');

  const setLang = (next) => {
    lang = next;
    document.documentElement.lang = next;
    texts.forEach((t) => { t.el.innerHTML = t[next]; });
    labels.forEach((t) => t.el.setAttribute('aria-label', t[next]));
    alts.forEach((t) => { t.el.alt = t[next]; });
    const other = next === 'vi' ? 'en' : 'vi';
    toggle.textContent = other.toUpperCase();
    toggle.lang = other;
    toggle.setAttribute('aria-label', other === 'en' ? 'Switch to English' : 'Chuyển sang tiếng Việt');
    run++; // dừng lượt mô phỏng đang chạy
    showResult(current);
    labelMore();
  };

  const store = {
    get: () => { try { return localStorage.getItem('lang'); } catch { return null; } },
    set: (v) => { try { localStorage.setItem('lang', v); } catch { /* trình duyệt chặn lưu trữ */ } },
  };

  toggle.addEventListener('click', () => {
    setLang(lang === 'vi' ? 'en' : 'vi');
    store.set(lang);
  });

  const wanted = new URLSearchParams(location.search).get('lang') || store.get();
  if (wanted === 'vi') setLang('vi');

  /* ---------- Sao chép email ---------- */

  const copy = $('#copy');
  let timer;
  copy.addEventListener('click', async () => {
    const email = 'dev.luutrungnghia@gmail.com';
    let done = true;
    try { await navigator.clipboard.writeText(email); } catch { done = false; }
    copy.textContent = done
      ? { vi: 'Đã sao chép', en: 'Copied' }[lang]
      : { vi: 'Chưa sao chép được', en: 'Could not copy' }[lang];
    clearTimeout(timer);
    timer = setTimeout(() => { copy.textContent = { vi: 'Sao chép email', en: 'Copy email' }[lang]; }, 2000);
  });
}
