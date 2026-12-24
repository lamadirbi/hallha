(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     CONTACT CONFIG
     ============================================================ */
  const cfg = Object.assign({
    whatsapp: '',
    instagram: '',
    facebook: '',
    defaultMessage: 'مرحباً حلّها 👋 بدي أطلب حل واجب/مشروع.'
  }, window.HALLHA_CONFIG || {});

  const waNumber = String(cfg.whatsapp || '').replace(/\D/g, '').replace(/^00/, '');
  const waBase = waNumber ? `https://wa.me/${waNumber}` : '';
  const igUrl = String(cfg.instagram || '').trim();
  const fbUrl = String(cfg.facebook || '').trim();

  function applyWaLinks(root = document) {
    $$('[data-wa]', root).forEach((a) => {
      if (waBase) {
        const msg = a.dataset.waMsg || cfg.defaultMessage;
        a.href = `${waBase}?text=${encodeURIComponent(msg)}`;
        a.target = '_blank';
        a.rel = 'noopener';
      } else {
        a.href = '#contact';
        a.removeAttribute('target');
        a.removeAttribute('rel');
      }
    });
  }
  applyWaLinks();

  function handleFromUrl(url) {
    try {
      const parts = new URL(url, location.href).pathname.split('/').filter(Boolean);
      return parts.length ? '@' + parts[parts.length - 1] : '';
    } catch (e) {
      return '';
    }
  }

  function setupContactCards() {
    const notice = $('#configNotice');
    const map = {
      whatsapp: {
        url: waBase,
        el: $('#ccWaText'),
        ok: waBase ? `راسلنا: +${waNumber}` : 'اطلب واجبك'
      },
      instagram: {
        url: igUrl,
        el: $('#ccIgText'),
        ok: handleFromUrl(igUrl) ? `تابعنا: ${handleFromUrl(igUrl)}` : 'تابعنا وشوف النماذج'
      },
      facebook: {
        url: fbUrl,
        el: $('#ccFbText'),
        ok: 'صفحتنا على فيسبوك'
      }
    };

    $$('.contact-card').forEach((card) => {
      const key = card.dataset.contact;
      const info = map[key];
      if (!info) return;
      if (info.url) {
        card.href = info.url;
        card.target = '_blank';
        card.rel = 'noopener';
        card.hidden = false;
        if (info.el) info.el.textContent = info.ok;
      } else if (key === 'whatsapp') {
        card.removeAttribute('target');
        card.removeAttribute('rel');
        card.addEventListener('click', (e) => {
          e.preventDefault();
          showConfigNotice();
        });
      } else {
        card.hidden = true;
      }
    });

    if (notice) notice.hidden = Boolean(waBase);
  }

  function showConfigNotice() {
    const notice = $('#configNotice');
    if (!notice) return;
    notice.hidden = false;
    notice.classList.remove('pulse');
    void notice.offsetWidth;
    notice.classList.add('pulse');
    notice.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }
  setupContactCards();

  /* ============================================================
     REQUEST FORM → WHATSAPP
     ============================================================ */
  const requestForm = $('#requestForm');
  if (requestForm) {
    const fName = $('#reqName');
    const fMajor = $('#reqMajor');
    const fType = $('#reqType');
    const fSubject = $('#reqSubject');
    const fDue = $('#reqDue');
    const fSource = $('#reqSource');
    const fDetails = $('#reqDetails');
    const status = $('#reqStatus');
    const required = [
      [fName, 'اكتب اسمك أول شي.'],
      [fMajor, 'اكتب تخصصك الجامعي.'],
      [fType, 'اختار نوع الخدمة.'],
      [fDetails, 'اكتب تفاصيل الخدمة (10 أحرف على الأقل).']
    ];

    if (fDue) {
      const now = new Date();
      fDue.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function fieldError(field) {
      const val = field.value.trim();
      if (!val) return true;
      return field === fDetails && val.length < 10;
    }

    required.forEach(([field, msg]) => {
      field.addEventListener('input', () => {
        if (field.validationMessage) field.setCustomValidity(fieldError(field) ? msg : '');
      });
    });

    function formatDue(value) {
      if (!value) return '';
      const [y, m, d] = value.split('-');
      return `${d}/${m}/${y}`;
    }

    requestForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      required.forEach(([field, msg]) => {
        const bad = fieldError(field);
        field.setCustomValidity(bad ? msg : '');
        if (bad && !firstInvalid) firstInvalid = field;
      });
      if (status) {
        status.hidden = true;
        status.className = 'rf-status';
        status.textContent = '';
      }
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.reportValidity();
        return;
      }
      if (!waBase) {
        showConfigNotice();
        return;
      }

      const lines = [
        'مرحباً حلّها 👋',
        'بدي أطلب خدمة من الموقع:',
        '',
        `• الاسم: ${fName.value.trim()}`,
        `• التخصص الجامعي: ${fMajor.value.trim()}`,
        `• نوع الخدمة: ${fType.value}`
      ];
      if (fSubject.value.trim()) lines.push(`• المادة / المساق: ${fSubject.value.trim()}`);
      if (fDue.value) lines.push(`• موعد التسليم: ${formatDue(fDue.value)}`);
      if (fSource.value) lines.push(`• عرفت عنكم من: ${fSource.value}`);
      lines.push('', `• تفاصيل الخدمة: ${fDetails.value.trim()}`);

      // Mirror the request to the dashboard API when hosted with PHP; harmless when unavailable.
      try {
        fetch('/api/public-request.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            name: fName.value.trim(),
            major: fMajor.value.trim(),
            service: fType.value,
            subject: fSubject.value.trim(),
            due: fDue.value,
            source: fSource.value,
            details: fDetails.value.trim()
          })
        }).catch(() => {});
      } catch (err) { /* noop */ }

      const url = `${waBase}?text=${encodeURIComponent(lines.join('\n'))}`;
      const win = window.open(url, '_blank');
      if (win) {
        try { win.opener = null; } catch (err) { /* noop */ }
      }
      if (status) {
        status.className = 'rf-status is-ok';
        status.innerHTML = `<b>جهّزنا رسالتك ✓</b> إذا ما فتح واتساب تلقائياً، <a href="${url}" target="_blank" rel="noopener">اضغط هون لفتح المحادثة</a> وراجع الرسالة واضغط «إرسال».`;
        status.hidden = false;
      }
    });
  }

  /* ============================================================
     HEADER / NAV / SCROLL
     ============================================================ */
  const header = $('.site-header');
  const menuBtn = $('#menuBtn');
  const mainNav = $('#mainNav');
  const progressBar = $('.scroll-progress i');
  const toTop = $('#toTop');

  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    }
  }

  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      setMenu(!document.body.classList.contains('nav-open'));
    });
    mainNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('nav-open') && !e.target.closest('.site-header')) setMenu(false);
    });
  }

  const headerRequest = $('#headerRequest');
  if (headerRequest) {
    headerRequest.addEventListener('click', (e) => {
      const section = document.getElementById('request');
      const nameInput = $('#reqName');
      if (!section) return;
      e.preventDefault();
      setMenu(false);
      section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#request');
      const focusName = () => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      };
      if (reduceMotion) focusName();
      else setTimeout(focusName, 520);
    });
  }

  let scrollTicking = false;
  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('scrolled', y > 14);
    if (toTop) toTop.classList.toggle('show', y > 650);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    }
    scrollTicking = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  const revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach((el) => revealIO.observe(el));
  }

  /* ============================================================
     ACTIVE NAV LINK
     ============================================================ */
  const navLinks = $$('.main-nav a[href^="#"]:not(.nav-cta)');
  const linkBySection = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window && linkBySection.size) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-active', a === linkBySection.get(entry.target.id)));
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
    linkBySection.forEach((link, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ============================================================
     WORKS FILTER
     ============================================================ */
  const filterBtns = $$('.filter-btn');
  const workCards = $$('.work-card, .work-cta');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      workCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.hidden = !show;
        if (show) card.classList.add('in');
      });
    });
  });

  /* ============================================================
     FAQ ACCORDION
     ============================================================ */
  const faqItems = $$('.faq-item');
  function syncFaq() {
    faqItems.forEach((item) => {
      const btn = $('.faq-q', item);
      item.classList.toggle('open', btn.getAttribute('aria-expanded') === 'true');
    });
  }
  faqItems.forEach((item) => {
    const btn = $('.faq-q', item);
    btn.addEventListener('click', () => {
      const willOpen = btn.getAttribute('aria-expanded') !== 'true';
      faqItems.forEach((other) => {
        const otherBtn = $('.faq-q', other);
        const open = other === item && willOpen;
        other.classList.toggle('open', open);
        otherBtn.setAttribute('aria-expanded', String(open));
      });
    });
  });
  syncFaq();

  /* ============================================================
     WORKS DATA + MODAL
     ============================================================ */
  const WORKS = {
    'gym': {
      cat: 'مشروع برمجي',
      tags: ['C#', 'WinForms', 'Access', 'مشروع مقرر'],
      title: 'نظام إدارة الصالة الرياضية',
      lead: 'تطبيق سطح مكتب عربي متكامل لإدارة مشتركي صالة رياضية: تسجيل دخول، بحث وفلترة، إضافة وتعديل وتجديد، حساب تلقائي لتواريخ الانتهاء والرسوم، إحصائيات فورية، وتصدير Excel.',
      cover: 'assets/img/works/gym-main.png',
      coverAlt: 'الواجهة الرئيسية لنظام إدارة الصالة الرياضية',
      facts: [
        { k: 'النوع', v: 'تطبيق سطح مكتب (Desktop)' },
        { k: 'التقنيات', v: 'C# · .NET 4.8 · Windows Forms · Access · OOP' },
        { k: 'المادة', v: 'البرمجة المرئية (Visual Programming)' },
        { k: 'الحالة', v: 'مشروع مقرر مكتمل + فيديو عرض' }
      ],
      features: [
        'تسجيل دخول مع إظهار/إخفاء كلمة المرور وحماية شاشة البداية',
        'إدارة كاملة للمشتركين: إضافة، تعديل، تجديد، وحذف',
        'حساب تلقائي لتاريخ الانتهاء والرسوم حسب نوع الاشتراك (شهري / ربع / نصف / سنوي)',
        'بحث ديناميكي فوري + فلتر «الاشتراكات الفعالة فقط»',
        'تلوين الصفوف حسب الحالة: فعال، ينتهي قريباً، منتهي، موقوف',
        'لوحة 6 بطاقات إحصائية + تصدير Excel/CSV بترميز UTF-8',
        '16 مشتركاً تجريبياً جاهزاً لتجربة كل الشاشات'
      ],
      video: 'assets/video/gym-demo.mp4',
      videoPoster: 'assets/img/works/gym-main.png',
      gallery: [
        { src: 'assets/img/works/gym-main.png', alt: 'الواجهة الرئيسية مع الإحصائيات وجدول المشتركين', caption: 'الواجهة الرئيسية — إحصائيات فورية وجدول مشتركين ملوّن حسب الحالة' },
        { src: 'assets/img/works/gym-add.png', alt: 'نموذج إضافة مشترك جديد', caption: 'إضافة مشترك جديد مع حساب الانتهاء والرسوم تلقائياً' },
        { src: 'assets/img/works/gym-edit.png', alt: 'نموذج تعديل بيانات مشترك', caption: 'تعديل بيانات المشترك وتجديد الاشتراك' },
        { src: 'assets/img/works/gym-active.png', alt: 'فلتر الاشتراكات الفعالة', caption: 'فلتر الاشتراكات الفعالة فقط' },
        { src: 'assets/img/works/gym-login.png', alt: 'شاشة تسجيل الدخول', caption: 'شاشة تسجيل الدخول' }
      ],
      note: 'حساب الدخول للتجربة: <code>admin</code> / <code>1234</code> — المشروع مبني على قاعدة بيانات Access محلية ولا يحتاج أي مكتبات خارجية.'
    },

    'currency': {
      cat: 'مشروع برمجي',
      tags: ['C#', 'WinForms', 'JSON', 'GDI+'],
      title: 'نظام تحويل العملات',
      lead: 'تطبيق سطح مكتب عربي (RTL) لتحويل العملات وإدارة أسعار يومية من ملفات JSON، مع مفضلة أزواج التحويل، أرشيف تاريخي، تحليل إحصائي، ورسم بياني خطي مرسوم يدوياً بـ GDI+.',
      cover: 'assets/img/works/currency-converter.png',
      coverAlt: 'واجهة نظام تحويل العملات مع نتيجة التحويل',
      facts: [
        { k: 'النوع', v: 'تطبيق سطح مكتب (Desktop)' },
        { k: 'التقنيات', v: 'C# · .NET 4.8 · WinForms · JSON · GDI+ · OOP' },
        { k: 'الاختبارات', v: '52 اختبار خدمة ناجح' },
        { k: 'الحالة', v: 'مشروع مكتمل' }
      ],
      features: [
        'تحويل فوري بين العملات وفق أحدث الأسعار مع زر تبديل (Swap)',
        'استيراد ملفات JSON يومية مع تحقق كامل من الصيغة والبيانات',
        'أرشيف يومي مرتّب تلقائياً وعرض جداول الأسعار',
        'مفضلة لأزواج التحويل بدون تكرار',
        'تحليل تاريخي: أدنى، أعلى، متوسط، ونسبة التغير + رسم خطي بـ GDI+',
        'تطبيق مبادئ OOP: تغليف، تجريد، وراثة، وتعدد أشكال مع 52 اختبار خدمة'
      ],
      gallery: [
        { src: 'assets/img/works/currency-converter.png', alt: 'شاشة التحويل الرئيسية', caption: 'شاشة التحويل — 100 دولار = 328.39 شيكل' },
        { src: 'assets/img/works/currency-chart.png', alt: 'الرسم البياني التاريخي لسعر الشيكل', caption: 'التحليل التاريخي والرسم البياني الخطي (GDI+)' },
        { src: 'assets/img/works/currency-rates.png', alt: 'جدول أسعار العملات اليومية', caption: 'جدول الأسعار اليومية المستوردة من JSON' },
        { src: 'assets/img/works/currency-favorites.png', alt: 'قائمة أزواج التحويل المفضلة', caption: 'مفضلة أزواج التحويل' },
        { src: 'assets/img/works/currency-login.png', alt: 'شاشة تسجيل الدخول', caption: 'شاشة الدخول' }
      ],
      note: 'تطبيق كامل بواجهة عربية RTL — مثالي كمشروع مقرر برمجة كائنية التوجه أو تطبيقات سطح المكتب.'
    },

    'java-library': {
      cat: 'مشروع برمجي',
      tags: ['Java 17', 'OOP', 'Files', 'اختبارات آلية'],
      title: 'نظام إدارة المكتبة — Java',
      lead: 'مشروع Java 17 كائني التوجه من سطر الأوامر لإدارة مكتبة: كتب، أعضاء، استعارات، وإرجاع مع غرامات تأخير تلقائية، بحث عربي، حفظ واستعادة للبيانات من ملفات UTF-8، ومجموعة اختبارات آلية.',
      cover: 'assets/img/works/java-library.png',
      coverAlt: 'غلاف مشروع نظام إدارة المكتبة بلغة Java مع ناتج التشغيل',
      facts: [
        { k: 'النوع', v: 'تطبيق Console' },
        { k: 'اللغة', v: 'Java 17 — بدون أي مكتبات خارجية' },
        { k: 'البنية', v: '7 أصناف OOP + صنف اختبارات' },
        { k: 'الاختبارات', v: '24 اختباراً آلياً ناجحاً' },
        { k: 'الملفات', v: 'حفظ واستعادة UTF-8' },
        { k: 'الحالة', v: 'مشروع جاهز + كود مصدّر ZIP' }
      ],
      features: [
        'إضافة كتب وأعضاء بأرقام تسلسلية تلقائية (B-001 / M-001)',
        'قواعد استعارة: حد 3 استعارات للعضو، منع التكرار، ومنع الاستعارة عند نفاد النسخ',
        'غرامة تأخير 2.0 لكل يوم + تقرير استعارات متأخرة وحساب الغرامة الحالية',
        'بحث عربي/إنجليزي بالعنوان أو المؤلف أو التصنيف أو الرقم',
        'حفظ واستعادة البيانات من ملفات نصية UTF-8',
        'معالجة أخطاء مخصصة عبر LibraryException',
        '24 اختباراً آلياً بنجاح كامل: ALL TESTS PASSED (24 checks)'
      ],
      gallery: [
        { src: 'assets/img/works/java-library.png', alt: 'غلاف المشروع مع ناتج التشغيل الفعلي', caption: 'ناتج التشغيل الفعلي: استعارة، رفض تلقائي، إرجاع بغرامة، بحث، تقرير، وحفظ' }
      ],
      note: 'طريقة التشغيل: <code>javac -encoding UTF-8 -d out src/library/*.java</code> ثم <code>java -Dfile.encoding=UTF-8 -cp out library.Main --demo</code> — أو حمّل الـ ZIP واقرأ README.',
      actions: [
        { label: 'تحميل الكود (ZIP)', href: 'downloads/java-library.zip', icon: 'download', primary: true, download: true }
      ]
    },

    'taskflow': {
      cat: 'تطبيق ويب',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'LocalStorage'],
      title: 'TaskFlow — منظّم مهام الطلاب',
      lead: 'تطبيق ويب عملي (صفحة واحدة بدون مكتبات) لإدارة مهام الدراسة: إضافة مهام مع المادة والأولوية وتاريخ التسليم، تصفية حسب الحالة، بحث فوري، إحصائيات ونسبة إنجاز متحركة، وحفظ تلقائي في المتصفح.',
      cover: 'assets/img/works/taskflow.png',
      coverAlt: 'واجهة تطبيق TaskFlow لإدارة مهام الطلاب',
      facts: [
        { k: 'النوع', v: 'تطبيق ويب (Single Page)' },
        { k: 'التقنيات', v: 'HTML5 · CSS3 · JavaScript — بدون مكتبات' },
        { k: 'المزايا', v: 'إحصائيات · تصفية · بحث · حفظ تلقائي' },
        { k: 'التشغيل', v: 'مباشرة من المتصفح بدون تثبيت' },
        { k: 'الحالة', v: 'نموذج حي — جرّبه الآن' }
      ],
      features: [
        'إضافة مهام مع المادة والأولوية (عالية/متوسطة/منخفضة) وتاريخ التسليم',
        'تبويبات تصفية: الكل، اليوم، قيد الإنجاز، مكتملة — مع عدّادات لحظية',
        'بحث فوري في العنوان والمادة + تمييز المهام المتأخرة والمستحقة اليوم',
        'بطاقات إحصائيات: الإجمالي، قيد الإنجاز، المكتملة، ونسبة الإنجاز',
        'حفظ تلقائي في localStorage — بياناتك تبقى بعد إغلاق المتصفح',
        'تصميم عربي RTL متجاوب + إشعارات Toast + حالات فراغ واضحة'
      ],
      gallery: [
        { src: 'assets/img/works/taskflow.png', alt: 'واجهة TaskFlow على سطح المكتب', caption: 'واجهة سطح المكتب — إحصائيات، تبويبات، ومهام' },
        { src: 'assets/img/works/taskflow-mobile.png', alt: 'واجهة TaskFlow على الجوال', caption: 'نسخة الجوال — تصميم متجاوب بالكامل', portrait: true }
      ],
      note: 'البيانات تُحفظ في متصفحك فقط (localStorage) — جرّب تضيف مهمة، علّمها كمكتملة، أو احذفها.',
      actions: [
        { label: 'افتح التطبيق مباشرة', href: 'samples/taskflow/index.html', icon: 'external', primary: true, newTab: true }
      ]
    },

    'quiz-python': {
      cat: 'كويز',
      tags: ['Python', '10 أسئلة', 'مفتاح إجابات', 'PDF'],
      title: 'كويز أساسيات Python',
      lead: 'نموذج كويز من 10 أسئلة اختيار من متعدد يغطي أساسيات لغة Python الأكثر تكراراً في الامتحانات، مع مفتاح إجابات وشرح مختصر لكل سؤال — جاهز للطباعة PDF.',
      cover: 'assets/img/works/quiz-python.png',
      coverAlt: 'صفحة نموذج كويز أساسيات Python',
      facts: [
        { k: 'النوع', v: 'كويز اختيار من متعدد — 10 أسئلة' },
        { k: 'المواضيع', v: 'العمليات · القوائم · التقطيع · الدوال · الاستثناءات · النصوص' },
        { k: 'المستوى', v: 'مبتدئ – متوسط' },
        { k: 'الوقت المقترح', v: '20 دقيقة' },
        { k: 'الحالة', v: 'نموذج + مفتاح إجابات + PDF' }
      ],
      features: [
        '10 أسئلة بأربعة خيارات لكل سؤال وتنسيق ورقي واضح',
        'تغطية لأساسيات Python: القسمة الصحيحة، القوائم، التقطيع، الدوال، try/except، وغيرها',
        'مفتاح إجابات مع شرح مختصر لكل سؤال',
        'PDF جاهز للطباعة A4 (صفحتان: الأسئلة + مفتاح الإجابات)',
        'نفس القالب يتخصص لمادتك: الأسئلة، المستوى، واسم المادة'
      ],
      gallery: [
        { src: 'assets/img/works/quiz-python.png', alt: 'صفحة كويز Python', caption: 'صفحة الكويز — عنوان، تعليمات، وأسئلة مرتّبة' }
      ],
      note: 'شوف النموذج كاملاً أو حمّل الـ PDF الجاهز للطباعة من الأزرار أعلاه.',
      actions: [
        { label: 'تحميل الكويز PDF', href: 'samples/quizzes/python-quiz.pdf', icon: 'download', primary: true, download: true },
        { label: 'فتح النموذج في المتصفح', href: 'samples/quizzes/python-quiz.html', icon: 'external', newTab: true }
      ]
    },

    'quiz-sql': {
      cat: 'كويز',
      tags: ['SQL', '10 أسئلة', 'مفتاح إجابات', 'PDF'],
      title: 'كويز قواعد البيانات — SQL',
      lead: 'نموذج كويز من 10 أسئلة اختيار من متعدد يغطي أوامر SQL الأساسية: الاستعلام، التصفية، التجميع، الربط بين الجداول، القيود، والتعامل مع NULL — مع مفتاح إجابات وشرح مختصر.',
      cover: 'assets/img/works/quiz-sql.png',
      coverAlt: 'صفحة نموذج كويز SQL',
      facts: [
        { k: 'النوع', v: 'كويز اختيار من متعدد — 10 أسئلة' },
        { k: 'المواضيع', v: 'SELECT · DISTINCT · WHERE/HAVING · JOIN · GROUP BY · NULL · ORDER BY' },
        { k: 'الجداول', v: 'Students · Enrollments' },
        { k: 'المستوى', v: 'مبتدئ – متوسط' },
        { k: 'الحالة', v: 'نموذج + مفتاح إجابات + PDF' }
      ],
      features: [
        '10 أسئلة بأربعة خيارات مع أمثلة استعلامات واضحة',
        'تغطية الفروقات المهمة: WHERE مقابل HAVING، أنواع JOIN، UNIQUE مقابل PRIMARY KEY',
        'أسئلة تتبّع ناتج استعلامات حقيقية',
        'مفتاح إجابات مع شرح مختصر لكل سؤال',
        'PDF جاهز للطباعة A4 (صفحتان: الأسئلة + مفتاح الإجابات)'
      ],
      gallery: [
        { src: 'assets/img/works/quiz-sql.png', alt: 'صفحة كويز SQL', caption: 'صفحة الكويز — جداول المستخدمة وتعليمات واضحة' }
      ],
      note: 'شوف النموذج كاملاً أو حمّل الـ PDF الجاهز للطباعة من الأزرار أعلاه.',
      actions: [
        { label: 'تحميل الكويز PDF', href: 'samples/quizzes/sql-quiz.pdf', icon: 'download', primary: true, download: true },
        { label: 'فتح النموذج في المتصفح', href: 'samples/quizzes/sql-quiz.html', icon: 'external', newTab: true }
      ]
    },

    'quiz-java': {
      cat: 'كويز',
      tags: ['Java', 'OOP', '10 أسئلة', 'PDF'],
      title: 'كويز Java — البرمجة كائنية التوجه',
      lead: 'نموذج كويز من 10 أسئلة اختيار من متعدد يغطي مبادئ OOP الأربعة، الوراثة، تعدد الأشكال، الصنف المجرّد، المُحدِّدات، والمُعامِلات — مع أسئلة تتبّع ناتج الكود ومفتاح إجابات وشرح.',
      cover: 'assets/img/works/quiz-java.png',
      coverAlt: 'صفحة نموذج كويز Java OOP',
      facts: [
        { k: 'النوع', v: 'كويز اختيار من متعدد — 10 أسئلة' },
        { k: 'المواضيع', v: 'Encapsulation · Inheritance · Polymorphism · Abstract · Static · Final' },
        { k: 'المستوى', v: 'متوسط' },
        { k: 'الوقت المقترح', v: '20 دقيقة' },
        { k: 'الحالة', v: 'نموذج + مفتاح إجابات + PDF' }
      ],
      features: [
        '10 أسئلة بأربعة خيارات مع مقتطفات كود قصيرة',
        'أسئلة تتبّع ناتج الكود: تعدد الأشكال والتمرير بالقيمة',
        'تغطية المُحدِّدات (private/protected/public)، static، final، super، abstract',
        'مفتاح إجابات مع شرح مختصر لكل سؤال',
        'PDF جاهز للطباعة A4 (صفحتان: الأسئلة + مفتاح الإجابات)'
      ],
      gallery: [
        { src: 'assets/img/works/quiz-java.png', alt: 'صفحة كويز Java OOP', caption: 'صفحة الكويز — أسئلة مفاهيم وتتبّع كود' }
      ],
      note: 'شوف النموذج كاملاً أو حمّل الـ PDF الجاهز للطباعة من الأزرار أعلاه.',
      actions: [
        { label: 'تحميل الكويز PDF', href: 'samples/quizzes/java-oop-quiz.pdf', icon: 'download', primary: true, download: true },
        { label: 'فتح النموذج في المتصفح', href: 'samples/quizzes/java-oop-quiz.html', icon: 'external', newTab: true }
      ]
    },

    'handwritten': {
      cat: 'واجب بخط اليد',
      tags: ['تحليل خوارزميات', 'A4', 'PDF / PNG'],
      title: 'واجب بخط اليد — البحث الثنائي',
      lead: 'نموذج حل واجب تحليل خوارزميات على ورقة دفتر بخط عربي مرتّب: شرح الفكرة، الشرط الأساسي، الخطوات، كود Java، تحليل التعقيد O(log n)، ومثال محلول — صفحة واحدة جاهزة للطباعة.',
      cover: 'assets/img/works/homework-cover.png',
      coverAlt: 'غلاف نموذج واجب بخط اليد — البحث الثنائي',
      facts: [
        { k: 'المادة', v: 'تحليل الخوارزميات' },
        { k: 'الصيغة', v: 'A4 — صفحة واحدة' },
        { k: 'التنسيق', v: 'خط عربي مرتّب + كود Java' },
        { k: 'التسليم', v: 'PDF أو صورة PNG' },
        { k: 'الحالة', v: 'نموذج جاهز للطباعة' }
      ],
      features: [
        'تنسيق ورقة دفتر واقعي: خطوط، هامش أحمر، وثقوب تجليد',
        'خط عربي واضح ومرتّب (Aref Ruqaa) وكود Java بخط يد (Caveat)',
        'حل متكامل: الفكرة، الشرط، الخطوات، الكود، التعقيد، ومثال محلول',
        'تظليل النقاط المهمة ونتيجة نهائية واضحة',
        'PDF جاهز للطباعة A4 + صورة PNG عالية الدقة',
        'الاسم والتاريخ والمادة قابلة للتخصيص لكل طالب'
      ],
      gallery: [
        { src: 'samples/handwritten/homework-binary-search.png', alt: 'ورقة واجب البحث الثنائي كاملة بخط اليد', caption: 'الورقة كاملة — صفحة A4 واحدة جاهزة للطباعة', portrait: true }
      ],
      note: 'نفس الأسلوب ينطبق على مختلف المواد: رياضيات، برمجة، فيزياء، إحصاء وغيرها — بخط واضح ومرتّب.',
      actions: [
        { label: 'تحميل الواجب PDF', href: 'samples/handwritten/homework-binary-search.pdf', icon: 'download', primary: true, download: true },
        { label: 'فتح الورقة في المتصفح', href: 'samples/handwritten/homework-binary-search.html', icon: 'external', newTab: true }
      ]
    }
  };

  const modal = $('#workModal');
  const modalContent = $('#modalContent');
  const modalDialog = $('.modal-dialog', modal);
  let lastFocus = null;
  const WORK_PREFIX = '#work-';

  function buildModal(w) {
    const pills = [`<span class="m-pill m-pill-cat">${w.cat}</span>`]
      .concat((w.tags || []).map((t) => `<span class="m-pill">${t}</span>`)).join('');

    const actions = (w.actions || []).length
      ? `<div class="m-actions">${w.actions.map((a) => {
          const cls = a.primary ? 'btn-primary' : 'btn-outline';
          const attrs = [
            `href="${a.href}"`,
            `class="btn ${cls} btn-sm"`,
            a.download ? 'download' : '',
            a.newTab ? 'target="_blank" rel="noopener"' : ''
          ].filter(Boolean).join(' ');
          return `<a ${attrs}>${a.icon ? icon(a.icon) : ''}${a.label}</a>`;
        }).join('')}</div>`
      : '';

    const facts = w.facts.map((f) => `<div><dt>${f.k}</dt><dd>${f.v}</dd></div>`).join('');
    const features = w.features.map((f) => `<li>${icon('check')}<span>${f}</span></li>`).join('');

    const video = w.video
      ? `<section class="m-sec">
           <h3>${icon('zap')} فيديو العرض</h3>
           <div class="m-video">
             <video controls preload="metadata" poster="${w.videoPoster || w.cover}" playsinline>
               <source src="${w.video}" type="video/mp4">
               المتصفح لا يدعم تشغيل الفيديو.
             </video>
           </div>
         </section>`
      : '';

    const galleryItems = w.gallery || [];
    const galleryClass = galleryItems.length <= 1
      ? ' single'
      : (galleryItems.some((g) => g.portrait) ? ' mixed' : '');
    const gallery = galleryItems.map((g) => `
      <figure class="m-fig${g.portrait ? ' portrait' : ''}">
        <a class="m-fig-link" href="${g.src}" target="_blank" rel="noopener" aria-label="فتح الصورة بحجم كامل">
          <img src="${g.src}" alt="${g.alt || ''}">
        </a>
        ${g.caption ? `<figcaption>${g.caption}</figcaption>` : ''}
      </figure>`).join('');

    return `
      <div class="m-cover">
        <img src="${w.cover}" alt="${w.coverAlt || w.title}">
        <div class="m-cover-pills">${pills}</div>
      </div>
      <div class="m-body">
        <h2 id="modalTitle">${w.title}</h2>
        <p class="m-lead">${w.lead}</p>
        ${actions}
        <dl class="m-facts">${facts}</dl>
        ${w.note ? `<div class="m-note">${icon('spark')}<p>${w.note}</p></div>` : ''}
        <section class="m-sec">
          <h3>${icon('check')} أبرز المزايا</h3>
          <ul class="m-list">${features}</ul>
        </section>
        ${video}
        <section class="m-sec">
          <h3>${icon('file')} صور من العمل</h3>
          <div class="m-gallery${galleryClass}">${gallery}</div>
        </section>
        <div class="m-cta">
          <div>
            <b>بدك شغل بنفس المستوى؟</b>
            <small>ابعت تفاصيل واجبك أو مشروعك وخلّينا نبدأ.</small>
          </div>
          <a class="btn btn-primary" href="#contact" data-wa data-wa-msg="مرحباً حلّها 👋 شفت أعمالكم وبدي أطلب شغل مشابه." data-modal-cta>
            ${icon('whatsapp')} اطلب الآن
          </a>
        </div>
      </div>`;
  }

  function openWork(id, opts = {}) {
    const w = WORKS[id];
    if (!w) return;
    lastFocus = document.activeElement;
    modalContent.innerHTML = buildModal(w);
    applyWaLinks(modalContent);

    const cta = $('[data-modal-cta]', modalContent);
    if (cta) {
      cta.addEventListener('click', (e) => {
        if (waBase) {
          setTimeout(() => closeWork({ history: false, restoreFocus: false }), 150);
        } else {
          e.preventDefault();
          closeWork({ history: false, restoreFocus: false });
          history.replaceState(null, '', location.pathname + location.search + '#contact');
          const target = document.getElementById('contact');
          if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          showConfigNotice();
        }
      });
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalContent.scrollTop = 0;

    if (opts.history !== false) {
      history.replaceState(null, '', location.pathname + location.search + WORK_PREFIX + id);
    }
    requestAnimationFrame(() => {
      const btn = $('.modal-close', modal);
      if (btn) btn.focus({ preventScroll: true });
    });
  }

  function closeWork(opts = {}) {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    const video = $('video', modalContent);
    if (video) video.pause();
    const current = modalContent;
    setTimeout(() => {
      if (!modal.classList.contains('open') && modalContent === current) current.innerHTML = '';
    }, 280);
    if (opts.history !== false) {
      history.replaceState(null, '', location.pathname + location.search + '#works');
    }
    if (opts.restoreFocus !== false && lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-work-open]');
    if (opener) {
      e.preventDefault();
      openWork(opener.dataset.workOpen);
      return;
    }
    if (e.target.closest('[data-modal-close]')) {
      closeWork();
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeWork();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal.classList.contains('open')) {
        closeWork();
      } else if (document.body.classList.contains('nav-open')) {
        setMenu(false);
      }
      return;
    }
    if (e.key === 'Tab' && modal.classList.contains('open')) {
      const focusables = $$('button, a[href], video[controls], input, select, textarea, [tabindex]:not([tabindex="-1"])', modalDialog)
        .filter((el) => el.offsetParent !== null && !el.disabled && el.getAttribute('aria-hidden') !== 'true');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !modalDialog.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('hashchange', () => {
    const hash = location.hash;
    if (hash.startsWith(WORK_PREFIX)) {
      const id = hash.slice(WORK_PREFIX.length);
      if (WORKS[id] && !modal.classList.contains('open')) openWork(id, { history: false });
    } else if (modal.classList.contains('open')) {
      closeWork({ history: false });
    }
  });

  const initialWork = location.hash.startsWith(WORK_PREFIX) ? location.hash.slice(WORK_PREFIX.length) : '';
  if (initialWork && WORKS[initialWork]) {
    openWork(initialWork, { history: false });
  }

  /* ============================================================
     MISC
     ============================================================ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
