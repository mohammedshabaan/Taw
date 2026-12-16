(() => {
  'use strict';

  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Native <dialog> Lightbox for Gallery
  const galleryGrid = document.getElementById('gallery-grid');
  const galleryDialog = document.getElementById('gallery-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  if (galleryGrid && galleryDialog && lightboxImg && lightboxCaption) {
    galleryGrid.addEventListener('click', (event) => {
      const trigger = event.target.closest('.gallery-item');
      if (!trigger) return;

      const src = trigger.dataset.full || '';
      const caption = trigger.dataset.caption || '';
      const thumbImg = trigger.querySelector('img');

      lightboxImg.src = src;
      lightboxImg.alt = thumbImg ? thumbImg.alt : caption;
      lightboxCaption.textContent = caption;
      galleryDialog.showModal();
    });

    galleryDialog.addEventListener('close', () => {
      galleryDialog.returnValue = '';
    });

    // Progressive enhancement fallback for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      galleryDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, galleryDialog);
      });
      galleryDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, galleryDialog)) {
          galleryDialog.close();
        }
      });
    }
  }

  // 3. Smart Chatbot Widget ("مساعد تاوي الذكي")
  const chatPanel = document.getElementById('chatbot-panel');
  const chatToggle = document.getElementById('chatbot-toggle');
  const chatClose = document.getElementById('chatbot-close');
  const chatReset = document.getElementById('chatbot-reset');
  const chatMessages = document.getElementById('chatbot-messages');
  const chatForm = document.getElementById('chatbot-form');
  const chatInput = document.getElementById('chatbot-input');
  const headerChatBtn = document.getElementById('header-chat-btn');
  const heroChatBtn = document.getElementById('hero-chat-btn');
  const suggestionChips = document.querySelectorAll('.chatbot-suggestions .chip');

  const WELCOME_MESSAGE =
    'أهلاً بك في مؤسسة تاوي للتعليم والتراث والتنمية!\n' +
    '«الماضي هويتنا... والمستقبل رؤيتنا»\n\n' +
    'يمكنني مساعدتك في التعرف على:\n' +
    '• تعريف المؤسسة، رقم الإشهار، والمقر\n' +
    '• البرامج والتدريبات المنفذة\n' +
    '• المؤسسين ومجلس الأمناء\n' +
    '• مجالات التدريب السبعة وكيفية المشاركة أو التطوع';

  const KNOWLEDGE_BASE = [
    {
      id: 'about',
      keywords: [
        'ما هي', 'عن تاوي', 'تعريف', 'مؤسسه تاوي', 'نبذه', 'رؤيه', 'رساله', 'شعار',
        'tawy', 'about', 'foundation', 'mission', 'vision', 'ركائز'
      ],
      reply:
        'مؤسسة تاوي للتعليم والتراث والتنمية هي مؤسسة أهلية مصرية مقرها القرنة بمحافظة الأقصر (أُعلنت في مايو ٢٠٢٦ ومشهرة برقم ١٠٤ لسنة ٢٠٢٦).\n\n' +
        'شعارها: «الماضي هويتنا... والمستقبل رؤيتنا» و«تاوي.. علم تشاركه، وأثر تصنعه معًا».\n' +
        'تقوم على ثلاث ركائز: التعليم (بناء الإنسان)، التراث (حفظ الهوية)، والتنمية (التمكين والاستدامة).'
    },
    {
      id: 'location_reg',
      keywords: [
        'مقر', 'عنوان', 'فين', 'مكان', 'القرنه', 'الاقصر', 'اشهار', 'رقم', 'تسجيل',
        'تضامن', 'وزاره', 'مايو', 'تاسيس', 'متي', 'location', 'luxor', 'registration'
      ],
      reply:
        '• المقر: القرنة — محافظة الأقصر، جمهورية مصر العربية.\n' +
        '• الإشهار الرسمي: مشهرة برقم ١٠٤ لسنة ٢٠٢٦ (مديرية التضامن الاجتماعي بالأقصر).\n' +
        '• الإعلان الرسمي: مايو ٢٠٢٦.'
    },
    {
      id: 'founders',
      keywords: [
        'مؤسس', 'مؤسسين', 'بريهان', 'صلاح', 'بيومي', 'محمد زين', 'رئيس', 'اداره',
        'مجلس', 'امناء', 'هبه مهران', 'قياده', 'founders', 'who'
      ],
      reply:
        'يقود مؤسسة تاوي نخبة أكاديمية من أبناء الأقصر:\n\n' +
        '1. د. بريهان صلاح بيومي — رئيسة مجلس الأمناء (ماجستير الإرشاد السياحي والمصريات من جامعة الأقصر).\n' +
        '2. د. محمد زين — شريك مؤسس ومنسق البرامج (أستاذ مساعد ووكيل كلية السياحة والفنادق بجامعة الأقصر، ومشرف أكاديمي بكلية السياحة والآثار بجامعة الأقصر الأهلية).'
    },
    {
      id: 'programs',
      keywords: [
        'برامج', 'تدريبات', 'منفذه', 'انشطه', 'ارشاد', 'معبد', 'سيدات الصعيد',
        'القناه الثانيه', 'مكتبه مصر', 'طيبه', 'american corner', 'هي تستطيع',
        'مبادرات', 'شهادات', 'اكتوبر', 'سبتمبر', 'نوفمبر', 'programs'
      ],
      reply:
        'أبرز البرامج التي نفذتها مؤسسة تاوي:\n\n' +
        '1) الإرشاد السياحي وحفظ وإدارة التراث: لطلبة كلية السياحة والآثار بجامعة الأقصر الأهلية، شمل تدريبًا ميدانيًا داخل معبد الأقصر واختُتم في ٣ أكتوبر ٢٠٢٦ بتسليم الشهادات.\n' +
        '2) سيدات الصعيد نحو القيادة والتنمية: بالشراكة مع مكتبة مصر العامة بالأقصر وطيبة الجديدة (انطلق ٢٥ سبتمبر ٢٠٢٦ برعاية محافظ الأقصر)، وتغطى في لقاء على القناة الثانية. شمل القيادة، الذكاء الاصطناعي، التحول الرقمي، التسويق، ريادة الأعمال، وورشة «هي تستطيع».\n' +
        '3) حوار «Women and Youth Leadership Beyond Borders» بالتعاون مع American Corner Luxor.'
    },
    {
      id: 'training_fields',
      keywords: [
        'مجالات', 'مسارات', 'مدربين', 'ذكاء اصطناعي', 'تحول رقمي', 'تسويق',
        'رياده', 'مشروعات', 'تمكين اقتصادي', 'مهارات حياتيه', 'تنميه بشريه', 'training'
      ],
      reply:
        'يقدم «فريق مدربين تاوي» تدريبات تطوعية ومتخصصة في ٧ مجالات رئيسية:\n' +
        '١. التنمية البشرية والقيادة\n' +
        '٢. ريادة الأعمال وإدارة المشروعات\n' +
        '٣. التسويق الإلكتروني والتحول الرقمي\n' +
        '٤. الذكاء الاصطناعي وتطبيقاته\n' +
        '٥. المهارات الحياتية والتطوير المهني\n' +
        '٦. التمكين الاقتصادي وتنمية المجتمع\n' +
        '٧. السياحة والتراث والتنمية المجتمعية'
    },
    {
      id: 'join_volunteer',
      keywords: [
        'تطوع', 'اشارك', 'انضم', 'التحاق', 'اقدم', 'تقديم', 'مدرب', 'متدرب',
        'شراكه', 'تعاون', 'تواصل', 'اسعار', 'رسوم', 'مجاني', 'volunteer', 'join', 'contact'
      ],
      reply:
        'نرحب دائمًا بالمتدربين والمدربين المتطوعين والشركاء في الأقصر والصعيد!\n\n' +
        '• للمشاركة في البرامج التدريبية: تُعلن المواعيد والروابط عبر فعاليات المؤسسة بالتعاون مع مكتبة مصر العامة بالأقصر وجامعة الأقصر الأهلية.\n' +
        '• للانضمام لفريق مدربين تاوي أو عقد شراكات مجتمعية: يمكنك التوجه لمقر المؤسسة بالقرنة – الأقصر أو التواصل مع منسق البرامج خلال الفعاليات الرسمية.'
    },
    {
      id: 'greeting',
      keywords: ['اهلا', 'مرحبا', 'السلام عليكم', 'صباح', 'مساء', 'ازيك', 'هاي', 'hello', 'hi'],
      reply: 'أهلاً ومرحباً بك! يسعدني مساعدتك في أي استفسار حول مؤسسة تاوي للتعليم والتراث والتنمية وبرامجها بالأقصر.'
    },
    {
      id: 'thanks',
      keywords: ['شكرا', 'متشكر', 'تسلم', 'يعطيك العافيه', 'thanks', 'thank you'],
      reply: 'على الرحب والسعة! إذا احتجت أي تفاصيل أخرى عن برامج مؤسسة تاوي أو أنشطتها أنا هنا دائمًا.'
    }
  ];

  function normalizeArabic(text) {
    return text
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '') // Remove tashkeel
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function findBestReply(rawQuery) {
    const normalized = normalizeArabic(rawQuery);
    if (!normalized) {
      return 'من فضلك اكتب سؤالك وسأقوم بالإجابة فورًا.';
    }

    let bestEntry = null;
    let bestScore = 0;

    for (const entry of KNOWLEDGE_BASE) {
      let score = 0;
      for (const kw of entry.keywords) {
        const normKw = normalizeArabic(kw);
        if (normalized.includes(normKw)) {
          score += normKw.split(' ').length + 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry && bestScore > 0) {
      return bestEntry.reply;
    }

    return (
      'شكرًا لسؤالك! حاليًا تشمل معلوماتي المتاحة: نبذة عن مؤسسة تاوي، رقم الإشهار (١٠٤ لسنة ٢٠٢٦)، المقر بالقرنة – الأقصر، المؤسسين، البرامج المنفذة، ومجالات التدريب السبعة.\n\n' +
      'جرّب اختيار أحد الأسئلة السريعة بالأسفل أو اسألني عن أي من هذه الموضوعات.'
    );
  }

  function appendMessage(text, sender) {
    const bubble = document.createElement('div');
    bubble.className = sender === 'user' ? 'msg msg-user' : 'msg msg-bot';
    bubble.textContent = text;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function createTypingIndicator() {
    const wrapper = document.createElement('div');
    wrapper.className = 'msg msg-bot msg-typing';
    wrapper.setAttribute('aria-label', 'جاري كتابة الرد');
    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'typing-dot';
      wrapper.appendChild(dot);
    }
    return wrapper;
  }

  function handleUserQuery(query) {
    const trimmed = query.trim();
    if (!trimmed) return;

    appendMessage(trimmed, 'user');
    const typingEl = createTypingIndicator();
    chatMessages.appendChild(typingEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    window.setTimeout(() => {
      typingEl.remove();
      const reply = findBestReply(trimmed);
      appendMessage(reply, 'bot');
    }, 320);
  }

  function openChat() {
    if (!chatPanel || !chatToggle) return;
    chatPanel.hidden = false;
    chatToggle.setAttribute('aria-expanded', 'true');
    if (chatMessages.children.length === 0) {
      appendMessage(WELCOME_MESSAGE, 'bot');
    }
    chatInput.focus();
  }

  function closeChat() {
    if (!chatPanel || !chatToggle) return;
    chatPanel.hidden = true;
    chatToggle.setAttribute('aria-expanded', 'false');
    chatToggle.focus();
  }

  if (chatToggle && chatPanel) {
    chatToggle.addEventListener('click', () => {
      if (chatPanel.hidden) {
        openChat();
      } else {
        closeChat();
      }
    });
  }

  if (chatClose) {
    chatClose.addEventListener('click', closeChat);
  }

  if (headerChatBtn) {
    headerChatBtn.addEventListener('click', openChat);
  }

  if (heroChatBtn) {
    heroChatBtn.addEventListener('click', openChat);
  }

  if (chatReset && chatMessages) {
    chatReset.addEventListener('click', () => {
      chatMessages.replaceChildren();
      appendMessage(WELCOME_MESSAGE, 'bot');
      chatInput.focus();
    });
  }

  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = chatInput.value;
      chatInput.value = '';
      handleUserQuery(value);
    });
  }

  suggestionChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const query = chip.dataset.query || chip.textContent || '';
      handleUserQuery(query);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && chatPanel && !chatPanel.hidden) {
      closeChat();
    }
  });
})();
