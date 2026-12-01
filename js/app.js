(() => {
'use strict';
const products={adelie:{id:'adelie',name:'Костюм ADELIE з мініспідницею шоколад',price:7800,image:'assets/images/dress-adelie.jpg',sizes:['S','M','L'],category:'set'},elizabeth:{id:'elizabeth',name:'Сукня ELIZABETH',price:4800,image:'assets/images/dress-elizabeth.jpg',sizes:['XS','S','M','L'],category:'dress'},amour:{id:'amour',name:'Сукня AMOUR',price:5100,image:'assets/images/dress-amour.jpg',sizes:['XS','S','M','L'],category:'dress'},emanuela:{id:'emanuela',name:'Сукня EMANUELA',price:5700,image:'assets/images/dress-emanuela.jpg',sizes:['XS','S','M','L','XL'],category:'dress'},antibes:{id:'antibes',name:'Сукня ANTIBES',price:3600,image:'assets/images/dress-antibes.jpg',sizes:['XS','S','M'],category:'dress'},francesca:{id:'francesca',name:'Сукня FRANCESCA',price:4300,image:'assets/images/dress-francesca.jpg',sizes:['XS','S','M','L'],category:'dress'}};
Object.assign(products,{"adelie-long":{"id":"adelie-long","name":"Костюм ADELIE з довгою спідницею","price":8000,"image":"assets/images/dress-adelie-dovga.webp","sizes":["XS","S","M","L","XL"],"category":"set"},"angelica":{"id":"angelica","name":"Сукня ANGELICA","price":6900,"image":"assets/images/dress-angelica.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"antoinetta":{"id":"antoinetta","name":"Костюм-сукня ANTOINETTA","price":5900,"image":"assets/images/dress-antoinetta-yellow.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"dalila":{"id":"dalila","name":"Сукня DALILA","price":4600,"image":"assets/images/dress-dalila.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"emma":{"id":"emma","name":"Сукня EMMA","price":5700,"image":"assets/images/dress-emma.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"erika":{"id":"erika","name":"Сукня ERIKA","price":5300,"image":"assets/images/dress-erika.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"flora":{"id":"flora","name":"Сукня FLORA","price":5200,"image":"assets/images/dress-flora.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"leola":{"id":"leola","name":"Сукня LEOLA","price":2800,"image":"assets/images/dress-leola.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"lirienna":{"id":"lirienna","name":"Сукня LIRIENNA","price":9100,"image":"assets/images/dress-lirienna.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"lolita":{"id":"lolita","name":"Сукня LOLITA","price":5200,"image":"assets/images/dress-lolita.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"lucrezia":{"id":"lucrezia","name":"Сукня LUCREZIA","price":4500,"image":"assets/images/dress-lucrezia.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"molly":{"id":"molly","name":"Сукня MOLLY","price":4800,"image":"assets/images/dress-molly.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"napoli":{"id":"napoli","name":"Сукня NAPOLI","price":7600,"image":"assets/images/dress-napoli.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"monaco":{"id":"monaco","name":"Сукня MONACO","price":5200,"image":"assets/images/dress-monaco.webp","sizes":["XS","S","M","L","XL"],"category":"dress"},"monica":{"id":"monica","name":"Сукня MONICA","price":3900,"image":"assets/images/dress-monica.webp","sizes":["XS","S","M","L","XL"],"category":"dress"}});
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('lumiere_'+key))??fallback}catch{return fallback}};
const write=(key,val)=>{try{localStorage.setItem('lumiere_'+key,JSON.stringify(val))}catch{}};
let cart=read('cart',[]),favorites=read('favorites',[]),pendingProduct=null,selectedSize='';
let previousFocus=null;
if(!Array.isArray(cart))cart=[];
cart=cart.filter(x=>products[x?.id]&&products[x.id].sizes.includes(x.size)&&Number.isInteger(x.qty)&&x.qty>0);
if(!Array.isArray(favorites))favorites=[];
favorites=[...new Set(favorites.filter(id=>!!products[id]))];
const money=n=>new Intl.NumberFormat('uk-UA').format(n)+' ₴';
function toast(msg,error=false){const region=$('.toast-region');if(!region)return;const el=document.createElement('div');el.className='toast'+(error?' error':'');el.textContent=msg;region.append(el);setTimeout(()=>el.remove(),3000)}
function count(){return cart.reduce((sum,x)=>sum+x.qty,0)}
function updateBadges(){const badge=$('#cart-badge');if(badge){badge.textContent=count();badge.classList.toggle('is-hidden',count()===0)}$$('.footer-cart-count').forEach(x=>x.textContent=count());$$('.favorites-badge').forEach(x=>{x.textContent=favorites.length;x.classList.toggle('is-hidden',!favorites.length)});$$('[data-favorite]').forEach(b=>{const on=favorites.includes(b.dataset.favorite);b.classList.toggle('is-favorite',on);b.innerHTML=on?'<i class="fa-solid fa-heart"></i>':'<i class="fa-regular fa-heart"></i>';b.setAttribute('aria-pressed',String(on))})}
function saveCart(){write('cart',cart);updateBadges()}
function addProduct(id,size){const p=products[id];if(!p)return;const found=cart.find(x=>x.id===id&&x.size===size);if(found)found.qty++;else cart.push({id,size,qty:1});saveCart();closeModal();toast(`${p.name} · ${size} — додано до кошика`)}

/* Checkout: client-side validation + order request sent to FormSubmit.
   Payment is NOT taken on this website. The owner confirms orders separately. */
function setupCheckoutValidation(form, onSuccess) {
  const namePattern = /^[\p{L}\p{M}][\p{L}\p{M}ʼ’'\-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}ʼ’'\-]*)+$/u;
  const phonePattern = /^\+380\d{9}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const rules = {
    name(value) {
      if (!value) return 'Введіть ім’я та прізвище.';
      if (value.length > 80) return 'Ім’я та прізвище занадто довгі (до 80 символів).';
      if (!namePattern.test(value) || value.split(/\s+/).some(part => [...part.replace(/[ʼ’'\-]/g, '')].length < 2))
        return 'Вкажіть ім’я та прізвище літерами, наприклад: Анна Коваль.';
      return '';
    },
    phone(value) {
      if (!value) return 'Введіть номер телефону.';
      if (!phonePattern.test(value)) return 'Формат телефону: +380XXXXXXXXX (9 цифр після +380).';
      return '';
    },
    email(value) {
      if (!value) return 'Введіть електронну пошту.';
      if (value.length > 254 || !emailPattern.test(value))
        return 'Введіть коректну пошту, наприклад: name@example.com.';
      return '';
    },
    delivery(value) {
      if (!value) return 'Введіть місто та відділення доставки.';
      if (value.length > 120 || !/^[\p{L}\p{M}’ʼ'\-]+(?: [\p{L}\p{M}’ʼ'\-]+)*,?\s+(?:відділення|відд\.?|поштомат|№)\s*№?\s*[1-9]\d{0,3}$/iu.test(value))
        return 'Вкажіть місто і номер відділення, наприклад: Львів, відділення №5.';
      return '';
    },
    comment(value) {
      if (value.length > 500) return 'Коментар не може перевищувати 500 символів.';
      return '';
    }
  };
  const names = Object.keys(rules);
  const fields = Object.fromEntries(names.map(name => [name, form.elements.namedItem(name)]));
  let submitted = false;
  let pending = false;
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.innerHTML || '';
  const consent = form.querySelector('#checkout-consent');
  const consentError = form.querySelector('#checkout-error-consent');
  const status = form.querySelector('#checkout-send-status');
  function showStatus(message, state = '') {
    if (!status) return;
    status.textContent = message;
    status.className = 'checkout-send-status' + (state ? ' is-' + state : '');
  }
  function validateConsent() {
    const error = !consent?.checked;
    if (consentError) consentError.textContent = error ? 'Підтвердьте згоду на передавання даних для обробки заявки.' : '';
    consent?.setAttribute('aria-invalid', String(error));
    return !error;
  }
  consent?.addEventListener('change', () => {
    if (submitted) validateConsent();
    showStatus('');
  });
  function validate(name) {
    const input = fields[name];
    if (!input) return true;
    const error = rules[name](input.value.normalize('NFC').trim().replace(/\s+/g, ' '));
    const note = form.querySelector('#checkout-error-' + name);
    if (note) note.textContent = error;
    input.classList.toggle('is-invalid', !!error);
    input.classList.toggle('is-valid', !error && !!input.value.trim());
    input.setAttribute('aria-invalid', String(!!error));
    return !error;
  }
  for (const name of names) {
    const input = fields[name];
    if (!input) continue;
    let touched = false;
    input.addEventListener('blur', () => { touched = true; validate(name); });
    input.addEventListener('input', () => {
      if (name === 'phone') input.value = input.value.slice(0, 13);
      if (!touched && input.value.trim()) touched = true;
      if (touched || submitted) validate(name);
      const summary = form.querySelector('#checkout-form-summary');
      if (summary) summary.textContent = '';
    });
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    submitted = true;
    let firstInvalid = null;
    for (const name of names) {
      if (!validate(name) && !firstInvalid) firstInvalid = fields[name];
    }
    if (!validateConsent() && !firstInvalid) firstInvalid = consent;
    if (firstInvalid) {
      const summary = form.querySelector('#checkout-form-summary');
      if (summary) summary.textContent = 'Перевірте позначені поля перед надсиланням.';
      firstInvalid.focus({ preventScroll: false });
      return;
    }
    if (!cart.length) {
      showStatus('Кошик порожній. Додайте сукню перед оформленням.', 'error');
      return;
    }
    pending = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('is-sending');
      submitButton.textContent = 'Надсилаємо замовлення…';
    }
    showStatus('З’єднуємося із сервісом надсилання. Не закривайте вікно.', 'pending');
    try {
      const orderNumber = await sendCheckoutEmail(form);
      onSuccess(orderNumber);
      const overlay = form.closest('.modal-overlay');
      if (overlay && form.isConnected) {
        const title = overlay.querySelector('.modal-head h2');
        if (title) title.textContent = 'Замовлення надіслано';
        const confirmation = document.createElement('div');
        confirmation.className = 'checkout-success';
        confirmation.setAttribute('role', 'status');
        confirmation.innerHTML = `<span class="checkout-success-icon" aria-hidden="true">✓</span><h3>Дякуємо за замовлення!</h3><p>Вашу заявку надіслано. Ми зв’яжемося з вами для підтвердження наявності товарів, доставки та оплати.</p><p class="checkout-success-number">Номер заявки: <strong>${orderNumber}</strong></p><button type="button" class="btn btn-dark btn-block" data-close>Продовжити покупки</button>`;
        confirmation.querySelector('[data-close]')?.addEventListener('click', closeModal);
        form.replaceWith(confirmation);
        confirmation.querySelector('button')?.focus({ preventScroll: true });
      } else {
        toast('Заявку на замовлення надіслано. Ми зв’яжемося з вами.');
      }
    } catch (error) {
      showStatus('Не вдалося надіслати заявку. Перевірте інтернет і спробуйте ще раз. Дані та кошик збережені.', 'error');
      console.warn('Lumiere checkout: submission not confirmed', error);
    } finally {
      pending = false;
      if (submitButton && submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.classList.remove('is-sending');
        submitButton.innerHTML = submitLabel;
      }
    }
  });
}

// FormSubmit sends the request to the owner's mailbox after one-time address activation.
// A successful API response confirms acceptance by the service, not actual delivery or payment.
async function sendCheckoutEmail(form) {
  const orderNumber = 'LM-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const values = Object.fromEntries(['name', 'phone', 'email', 'delivery', 'comment'].map(key => [key, form.elements.namedItem(key)?.value.trim() || '']));
  const total = cart.reduce((sum, x) => sum + products[x.id].price * x.qty, 0);
  const items = cart.map((x, index) => {
    const p = products[x.id];
    return `${index + 1}. ${p.name} | Розмір: ${x.size} | Кількість: ${x.qty} | Ціна за 1 шт.: ${money(p.price)} | Сума: ${money(p.price * x.qty)}`;
  }).join('\n');
  const payload = {
    _subject: 'Lumiere — нове замовлення ' + orderNumber,
    _template: 'table',
    _captcha: 'false',
    _honey: form.elements.namedItem('_honey')?.value || '',
    _replyto: values.email,
    'Номер заявки': orderNumber,
    'Ім’я та прізвище': values.name,
    'Телефон': values.phone,
    email: values.email,
    'Місто та відділення доставки': values.delivery,
    'Товари, розміри та кількість': items,
    'Разом за товари': money(total),
    'Коментар': values.comment || 'Без коментаря',
    'Дата заявки': new Date().toLocaleString('uk-UA'),
    'Сторінка замовлення': location.href
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch('https://formsubmit.co/ajax/viktoriababskaa@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const data = await response.json();
    if (!response.ok || (data?.success !== true && data?.success !== 'true')) {
      throw new Error('Email provider did not accept the order request');
    }
    return orderNumber;
  } finally {
    clearTimeout(timeout);
  }
}

function openModal(type,extra={}){const root=$('#app-modal-root');if(!root)return;if(!root.querySelector('.modal-overlay'))previousFocus=document.activeElement;let title='',body='',center=false;
if(type==='advisor'){title='Підберіть свій розмір';center=true;body=`<p class="modal-muted">Вкажіть обхвати в сантиметрах. Рекомендація орієнтовна й залежить від крою виробу.</p><form class="modal-form" id="advisor-form"><div class="measurement-grid"><label>Обхват грудей, см<input type="number" name="chest" min="60" max="160" placeholder="Напр. 90" required></label><label>Обхват талії, см<input type="number" name="waist" min="45" max="150" placeholder="Напр. 70" required></label><label>Обхват стегон, см<input type="number" name="hips" min="65" max="170" placeholder="Напр. 96" required></label></div><button class="btn btn-dark btn-block">Підібрати розмір ↗</button></form><div id="advisor-result-slot"></div>`}
if(type==='size'){title='Оберіть розмір';center=true;const p=products[extra.id];pendingProduct=extra.id;selectedSize='';body=`<div class="quick-product"><p class="modal-muted">${p.name} · ${money(p.price)}</p><div class="size-options">${p.sizes.map(s=>`<button type="button" class="size-option" data-size="${s}">${s}</button>`).join('')}</div><button class="text-link" data-open="advisor">Не впевнені у розмірі? Запустити Size Advisor ↗</button><p class="size-help">Розмір потрібно вибрати перед додаванням товару до кошика.</p><button class="btn btn-dark btn-block" id="confirm-add" disabled>Додати до кошика</button></div>`}
if(type==='cart'){title=`Ваш кошик (${count()})`;const total=cart.reduce((s,x)=>s+(products[x.id]?.price||0)*x.qty,0);body=cart.length?`<div class="cart-items">${cart.map(x=>{const p=products[x.id];if(!p)return '';return `<article class="cart-item"><img src="${p.image}" alt=""><div><h3>${p.name}</h3><p>Розмір: <strong>${x.size}</strong> · ${money(p.price)}</p><div class="cart-item-controls"><div class="qty-control"><button data-qty="-1" data-id="${x.id}" data-size="${x.size}" aria-label="Зменшити кількість">−</button><span>${x.qty}</span><button data-qty="1" data-id="${x.id}" data-size="${x.size}" aria-label="Збільшити кількість">+</button></div><button class="remove-item" data-remove="${x.id}" data-size="${x.size}">Видалити</button></div></div></article>`}).join('')}</div><div class="cart-summary"><div class="summary-line"><span>Вартість товарів</span><strong>${money(total)}</strong></div><div class="summary-line"><span>Доставка</span><span>За тарифами перевізника</span></div><div class="summary-line total"><span>Разом</span><strong>${money(total)}</strong></div><button class="btn btn-dark btn-block" data-open="checkout">Перейти до оформлення ↗</button><button class="btn btn-quiet btn-block" data-close>Продовжити покупки</button></div>`:`<div class="empty-cart"><i class="fa-solid fa-bag-shopping"></i><h3>Ваш кошик поки порожній</h3><p>Знайдіть річ, яка пасуватиме саме вам.</p><a href="catalog.html" class="btn btn-dark">Перейти до каталогу</a></div>`}
if(type==='favorites'){title='Обране';body=favorites.length?favorites.map(id=>{const p=products[id];if(!p)return '';return `<article class="favorite-row"><img src="${p.image}" alt=""><div><h3>${p.name}</h3><p>${money(p.price)}</p><button class="btn-text-buy" data-add="${id}">Обрати розмір</button></div><button class="remove-item" data-unfavorite="${id}">Прибрати</button></article>`}).join(''):'<div class="empty-cart"><i class="fa-regular fa-heart"></i><h3>Тут поки нічого немає</h3><p>Натисніть сердечко на товарі, щоб зберегти його.</p><a class="btn btn-dark" href="catalog.html">Дивитись каталог</a></div>'}
if(type==='contacts'){title='Зв’язатися з Lumiere';body=`<div class="contact-summary"><p class="modal-muted">Маєте запитання щодо розміру, замовлення або догляду? Напишіть нам.</p><p class="contact-line"><i class="fa-solid fa-location-dot"></i> Шоурум у Львові · адресу буде уточнено</p><p class="contact-line"><i class="fa-regular fa-clock"></i> Пн–Сб · за попереднім записом</p></div><form class="modal-form" id="contact-form"><label>Ваше ім’я<input name="name" required placeholder="Як до вас звертатися"></label><label>Електронна пошта<input type="email" name="email" required placeholder="name@example.com"></label><label>Повідомлення<textarea name="message" required placeholder="Чим можемо допомогти?"></textarea></label><button class="btn btn-dark btn-block">Надіслати повідомлення ↗</button></form>`}
if(type==='checkout'){
  title='Оформлення замовлення';
  body=`<p class="modal-muted">Замовлення: ${count()} шт. · ${money(cart.reduce((s,x)=>s+products[x.id].price*x.qty,0))}</p>
    <form class="modal-form checkout-form" id="checkout-form" novalidate>
      <p class="checkout-intro">Перевірте контактні дані та склад замовлення. Після надсилання ми зв’яжемося з вами для підтвердження деталей.</p>
      <div class="checkout-field"><label for="checkout-name">Ім’я та прізвище <span aria-hidden="true">*</span></label><input id="checkout-name" name="name" required autocomplete="name" maxlength="80" placeholder="Анна Коваль" aria-describedby="checkout-error-name" aria-invalid="false"><p class="checkout-error" id="checkout-error-name" aria-live="polite"></p></div>
      <div class="checkout-field"><label for="checkout-phone">Телефон <span aria-hidden="true">*</span></label><input id="checkout-phone" name="phone" type="tel" inputmode="tel" required maxlength="13" placeholder="+380XXXXXXXXX" autocomplete="tel" aria-describedby="checkout-error-phone" aria-invalid="false"><p class="checkout-error" id="checkout-error-phone" aria-live="polite"></p></div>
      <div class="checkout-field"><label for="checkout-email">Електронна пошта <span aria-hidden="true">*</span></label><input id="checkout-email" name="email" type="email" required maxlength="254" placeholder="name@example.com" autocomplete="email" aria-describedby="checkout-error-email" aria-invalid="false"><p class="checkout-error" id="checkout-error-email" aria-live="polite"></p></div>
      <div class="checkout-field"><label for="checkout-delivery">Місто та відділення доставки <span aria-hidden="true">*</span></label><input id="checkout-delivery" name="delivery" required maxlength="120" placeholder="Львів, відділення №5" autocomplete="off" aria-describedby="checkout-error-delivery" aria-invalid="false"><p class="checkout-error" id="checkout-error-delivery" aria-live="polite"></p></div>
      <div class="checkout-field"><label for="checkout-comment">Коментар до замовлення</label><textarea id="checkout-comment" name="comment" maxlength="500" placeholder="Необов’язково" aria-describedby="checkout-error-comment" aria-invalid="false"></textarea><p class="checkout-error" id="checkout-error-comment" aria-live="polite"></p></div>
      <label class="checkout-consent" for="checkout-consent"><input type="checkbox" id="checkout-consent" name="consent" required aria-describedby="checkout-error-consent"><span>Погоджуюся з <a href="privacy.html" target="_blank" rel="noopener noreferrer">політикою конфіденційності</a> та передаванням контактних даних через сервіс FormSubmit для обробки заявки.</span></label>
      <p class="checkout-error" id="checkout-error-consent" aria-live="polite"></p>
      <input class="checkout-honey" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="checkout-summary" id="checkout-form-summary" role="alert" aria-live="assertive"></p>
      <p class="checkout-send-status" id="checkout-send-status" role="status" aria-live="polite"></p>
      <button class="btn btn-dark btn-block" type="submit">Надіслати замовлення <span aria-hidden="true">↗</span></button>
      <p class="form-disclaimer">Оплата на сайті не проводиться. Ми зв’яжемося з вами для узгодження наявності товарів, способу оплати й доставки.</p>
    </form>`;
}

if(type==='quickview'){const p=products[extra.id];if(!p){toast('Модель не знайдена. Оновіть каталог.',true);return;}const candidate=p.image.replace(/\.jpg$/i,'-quickview.jpg');const previewImage=p.image.endsWith('.webp')?p.image:candidate;title=p.name;center=true;body=`<div class="quickview-grid"><figure class="quickview-image-wrap"><img src="${previewImage}" alt="${p.name}"></figure><section class="quickview-details" aria-label="Інформація про товар"><p class="section-tag">LUMIERE</p><h3>${money(p.price)}</h3><p class="modal-muted">${p.category==='set'?'Комплект':'Сукня'} · Колекція Lumiere</p><p class="size-help">Розміри для вибору: ${p.sizes.join(', ')}</p><button class="btn btn-dark btn-block" data-add="${p.id}">Обрати розмір</button><button class="btn btn-outline btn-block" data-favorite="${p.id}">Додати в обране ♡</button></section></div>`}
if(type==='reset-password'){title='Відновлення пароля';center=true;body='<p class="modal-muted">Введіть email — у реальному сервісі на нього надійде посилання для відновлення.</p><form class="modal-form" id="reset-form"><label>Електронна пошта<input type="email" name="email" required placeholder="name@example.com"></label><button class="btn btn-dark btn-block">Надіслати інструкцію</button></form>'}
const overlay=document.createElement('div');overlay.className='modal-overlay modal-'+type;overlay.innerHTML=`<section class="modal-panel ${center?'center-panel':''}" role="dialog" aria-modal="true" aria-label="${title}"><div class="modal-head"><h2>${title}</h2><button class="modal-close" data-close aria-label="Закрити">×</button></div>${body}</section>`;root.replaceChildren(overlay);document.body.classList.add('modal-open');requestAnimationFrame(()=>overlay.classList.add('is-open'));overlay.querySelector('.modal-close')?.focus({preventScroll:true});overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.closest('[data-close]'))closeModal()});overlay.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openModal(b.dataset.open)}));overlay.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openModal('size',{id:b.dataset.add})}));overlay.querySelectorAll('[data-size]').forEach(b=>b.addEventListener('click',()=>{selectedSize=b.dataset.size;overlay.querySelectorAll('[data-size]').forEach(x=>x.classList.toggle('is-selected',x===b));const confirm=$('#confirm-add',overlay);if(confirm)confirm.disabled=false}));$('#confirm-add',overlay)?.addEventListener('click',()=>{if(pendingProduct&&selectedSize)addProduct(pendingProduct,selectedSize)});overlay.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{const item=cart.find(x=>x.id===b.dataset.id&&x.size===b.dataset.size);if(!item)return;item.qty+=Number(b.dataset.qty);if(item.qty<=0)cart=cart.filter(x=>x!==item);saveCart();refreshCartModal(overlay,b)}));overlay.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart=cart.filter(x=>!(x.id===b.dataset.remove&&x.size===b.dataset.size));saveCart();refreshCartModal(overlay,b,true)}));overlay.querySelectorAll('[data-unfavorite]').forEach(b=>b.addEventListener('click',()=>{favorites=favorites.filter(x=>x!==b.dataset.unfavorite);write('favorites',favorites);updateBadges();openModal('favorites')}));overlay.querySelectorAll('[data-favorite]').forEach(b=>b.addEventListener('click',()=>toggleFavorite(b.dataset.favorite)));overlay.querySelector('#advisor-form')?.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget),ch=+d.get('chest'),wa=+d.get('waist'),hip=+d.get('hips');if(!ch||!wa||!hip)return;const avg=(ch+wa+hip)/3;let size=avg<81?'XS':avg<89?'S':avg<97?'M':avg<105?'L':'XL';const slot=$('#advisor-result-slot');slot.innerHTML=`<div class="advisor-result"><span class="section-tag">ВАША РЕКОМЕНДАЦІЯ</span><h3>Орієнтовний розмір: ${size}</h3><p>Результат розраховано за введеними мірками як загальну підказку. Для конкретного виробу перевірте доступність розміру в картці товару.</p><button type="button" class="btn btn-dark btn-block" id="save-measurements">Зберегти мірки на цьому пристрої</button></div>`;$('#save-measurements').addEventListener('click',()=>{write('measurements',{ch,wa,hip,size});toast('Мірки збережено на цьому пристрої')})});overlay.querySelector('#contact-form')?.addEventListener('submit',e=>{e.preventDefault();closeModal();toast('Дякуємо! Форма працює в демо-режимі; повідомлення не відправлено на сервер.')});if (type === 'checkout') setupCheckoutValidation(overlay.querySelector('#checkout-form'), () => { cart=[];saveCart(); });overlay.querySelector('#reset-form')?.addEventListener('submit',e=>{e.preventDefault();closeModal();toast('Демо: лист не відправлявся, підключіть сервіс авторизації.')});}
// Update the existing cart nodes in place: no modal flash, lost scroll or focus.
function refreshCartModal(overlay,button,remove=false){
 const row=button.closest('.cart-item');
 const item=cart.find(x=>x.id===(button.dataset.id||button.dataset.remove)&&x.size===button.dataset.size);
 if(remove||!item){row?.remove();}
 else {const value=row?.querySelector('.qty-control span');if(value)value.textContent=String(item.qty);}
 const heading=overlay.querySelector('.modal-head h2');if(heading)heading.textContent=`Ваш кошик (${count()})`;
 const total=cart.reduce((sum,x)=>sum+products[x.id].price*x.qty,0);
 overlay.querySelectorAll('.cart-summary .summary-line strong').forEach(el=>el.textContent=money(total));
 if(!cart.length){openModal('cart');return;}
 if(!remove&&item){const focus=row?.querySelector(`[data-qty="${button.dataset.qty}"]`);focus?.focus({preventScroll:true});}
}
function closeModal(){const root=$('#app-modal-root');root?.replaceChildren();document.body.classList.remove('modal-open');pendingProduct=null;selectedSize='';if(previousFocus?.isConnected){if(previousFocus.matches('[data-quickview]') && !previousFocus.matches(':focus-visible')){previousFocus.blur()}else previousFocus.focus({preventScroll:true})}previousFocus=null}
function toggleFavorite(id){favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];write('favorites',favorites);updateBadges();toast(favorites.includes(id)?'Додано в обране':'Видалено з обраного')}
function filterCatalog(){
 const grid=$('.catalog-products');if(!grid)return;
 const groups=['category','occasion','length','silhouette','sleeve','size','color'];
 const selected=Object.fromEntries(groups.map(n=>[n,$$(`#catalog-filters input[name="${n}"]:checked`).map(x=>x.value)]));
 const range=$('#price-range');const max=range?Number(range.value):10000;
 const search=($('#site-search')?.value||'').trim().toLocaleLowerCase('uk');
 if($('#price-value'))$('#price-value').textContent=money(max);
 const cards=$$('.product-card',grid);
 const values=(card,k)=>(card.dataset[k==='size'?'sizes':k]||'').split(/\s+/).filter(Boolean);
 const matches=(card,exclude='')=>{
  const p=products[card.dataset.product];if(!p||p.price>max)return false;
  const text=(p.name+' '+(card.querySelector('.product-subtitle')?.textContent||'')).toLocaleLowerCase('uk');
  return (!search||text.includes(search))&&groups.every(k=>k===exclude||!selected[k].length||selected[k].some(v=>values(card,k).includes(v)));
 };
 cards.forEach(card=>{card.classList.toggle('is-hidden',!matches(card));});
 const sort=$('#sort-products')?.value||'featured';
 const visible=cards.filter(c=>!c.classList.contains('is-hidden'));
 visible.sort((a,b)=>{
  const ap=products[a.dataset.product].price,bp=products[b.dataset.product].price;
  if(sort==='price-asc')return ap-bp;
  if(sort==='price-desc')return bp-ap;
  if(sort==='name')return products[a.dataset.product].name.localeCompare(products[b.dataset.product].name,'uk');
  if(sort==='new')return Number(b.classList.contains('new-product'))-Number(a.classList.contains('new-product'))||Number(a.dataset.order||0)-Number(b.dataset.order||0);
  return Number(a.dataset.order||0)-Number(b.dataset.order||0);
 }).forEach(c=>grid.append(c));
 const n=visible.length;
 if($('#results-count'))$('#results-count').textContent=`${n} ${n%10===1&&n%100!==11?'товар':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'товари':'товарів'}`;
 const active=Object.values(selected).reduce((a,v)=>a+v.length,0)+(max<10000?1:0)+(search?1:0);
 if($('#active-filter-count'))$('#active-filter-count').textContent=active?`(${active})`:'';
 $('#catalog-empty')?.classList.toggle('is-hidden',n>0);
 // Facet counts exclude their own group, allowing selection of alternatives without dead ends.
 $$('#catalog-filters input[type="checkbox"]').forEach(input=>{
   const label=input.closest('label');const countLabel=label?.querySelector('.facet-count');if(!countLabel)return;
   const amount=cards.filter(card=>matches(card,input.name)&&values(card,input.name).includes(input.value)).length;
   countLabel.textContent=String(amount);
   label.classList.toggle('facet-unavailable',amount===0&&!input.checked);
   input.setAttribute('aria-label',`${label.querySelector('.facet-name')?.textContent?.trim()||input.value}: ${amount} товарів`);
 });
 const summary=$('#selected-filter-summary');
 if(summary){summary.replaceChildren();
  for(const group of groups){for(const value of selected[group]){
   const input=$$('#catalog-filters input[type="checkbox"]').find(x=>x.name===group&&x.value===value);
   const chip=document.createElement('button');chip.type='button';chip.className='active-filter-chip';chip.textContent=(input?.closest('label')?.querySelector('.facet-name')?.textContent?.trim()||value)+' ×';
   chip.setAttribute('aria-label','Прибрати фільтр '+chip.textContent);
   chip.addEventListener('click',()=>{if(input){input.checked=false;filterCatalog();}});summary.append(chip);
  }}
  if(max<10000){const chip=document.createElement('button');chip.type='button';chip.className='active-filter-chip';chip.textContent=`До ${money(max)} ×`;chip.addEventListener('click',()=>{range.value=10000;filterCatalog();});summary.append(chip);}
  summary.classList.toggle('is-hidden',!summary.childElementCount);
 }
}
function init(){updateBadges();document.addEventListener('click',e=>{if(e.target.closest('#app-modal-root'))return;const open=e.target.closest('[data-open]');if(open){e.preventDefault();openModal(open.dataset.open);return}const add=e.target.closest('[data-add]');if(add){e.preventDefault();openModal('size',{id:add.dataset.add});return}const inquire=e.target.closest('[data-inquire]');if(inquire){e.preventDefault();location.href='index.html#feedback';return}const fav=e.target.closest('[data-favorite]');if(fav){e.preventDefault();toggleFavorite(fav.dataset.favorite);return}const quick=e.target.closest('[data-quickview]');
 if(quick){e.preventDefault();openModal('quickview',{id:quick.dataset.quickview});return}
 // Product photos are an intuitive second entry point; heart and other controls stay independent.
 const photo=e.target.closest('.product-card .product-image-box');
 if(photo && !e.target.closest('button,a')){
   const id=photo.closest('.product-card')?.dataset.product;
   if(id && products[id]){e.preventDefault();openModal('quickview',{id});return}
 }});document.addEventListener('keydown',e=>{const modal=$('.modal-overlay');if(e.key==='Escape'&&modal){closeModal();return}if(e.key==='Tab'&&modal){const focusable=$$('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled])',modal).filter(el=>el.getClientRects().length);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});const menu=$('.mobile-menu-toggle');menu?.addEventListener('click',()=>{const header=$('.site-header'),open=header.classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open));menu.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';menu.setAttribute('aria-label',open?'Закрити меню':'Відкрити меню')});$$('.main-nav a').forEach(a=>a.addEventListener('click',()=>$('.site-header')?.classList.remove('menu-open')));const search=$('#site-search');const isCatalog=location.pathname.endsWith('catalog.html');if(search&&isCatalog)search.value=new URLSearchParams(location.search).get('q')||'';$('.header-search')?.addEventListener('submit',e=>{e.preventDefault();if(!search)return;if(!isCatalog)location.href='catalog.html?q='+encodeURIComponent(search.value.trim());else filterCatalog()});search?.addEventListener('input',()=>{if(isCatalog)filterCatalog()});$$('#catalog-filters input[type="checkbox"]').forEach(x=>x.addEventListener('change',filterCatalog));$('#price-range')?.addEventListener('input',filterCatalog);$('#sort-products')?.addEventListener('change',filterCatalog);$('#filter-toggle')?.addEventListener('click',()=>{const panel=$('#catalog-filters'),open=panel?.classList.toggle('filter-open');$('#filter-toggle').setAttribute('aria-expanded',String(!!open));if(open)requestAnimationFrame(()=>panel.scrollIntoView({behavior:'smooth',block:'start'}))});$('#apply-filters')?.addEventListener('click',()=>{const panel=$('#catalog-filters'),toggle=$('#filter-toggle');panel?.classList.remove('filter-open');toggle?.setAttribute('aria-expanded','false');toggle?.focus({preventScroll:true});$('.catalog-results-top')?.scrollIntoView({behavior:'smooth',block:'start'});});$('#clear-filters')?.addEventListener('click',resetFilters);$('#empty-reset')?.addEventListener('click',resetFilters);function resetFilters(){$$('#catalog-filters input[type="checkbox"]').forEach(x=>x.checked=false);if($('#price-range'))$('#price-range').value=10000;if(search)search.value='';filterCatalog()}
$$('.subscribe-form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.reset();toast('Дякуємо за підписку! Демо-форма не надсилає дані на сервер.')}));$$('[data-account-tab]').forEach(tab=>tab.addEventListener('click',()=>{const register=tab.dataset.accountTab==='register';$$('[data-account-tab]').forEach(x=>{x.classList.toggle('is-active',x===tab);x.setAttribute('aria-selected',String(x===tab))});$('#login-form')?.classList.toggle('is-hidden',register);$('#register-form')?.classList.toggle('is-hidden',!register);$('#account-success')?.classList.add('is-hidden')}));$$('.toggle-password').forEach(b=>b.addEventListener('click',()=>{const input=b.parentElement.querySelector('input');input.type=input.type==='password'?'text':'password';b.innerHTML=input.type==='password'?'<i class="fa-regular fa-eye"></i>':'<i class="fa-regular fa-eye-slash"></i>'}));$('#login-form')?.addEventListener('submit',e=>{e.preventDefault();$('#account-form')?.classList.add('is-hidden');$('#account-success-title').textContent='Демо-вхід';$('#account-success-message').textContent='Форма валідна, але для справжньої авторизації необхідно підключити сервер.';$('#account-success').classList.remove('is-hidden');e.currentTarget.classList.add('is-hidden')});$('#register-form')?.addEventListener('submit',e=>{e.preventDefault();$('#account-success-title').textContent='Демо-реєстрація';$('#account-success-message').textContent='Інтерфейс працює, але акаунт не створено: підключіть backend та безпечне зберігання паролів.';$('#account-success').classList.remove('is-hidden');e.currentTarget.classList.add('is-hidden')});filterCatalog()}
document.addEventListener('DOMContentLoaded',init);
})();
