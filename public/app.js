(() => {
  const LOCAL_STORAGE_KEY = 'our_wishlist_club_data_v1';

  const FALLBACK_DATA = {
    clubName: 'PASS',
    heroTitle: 'OUR WISHLIST ARCADE',
    friends: [
      {
        id: 'ammu',
        name: 'Ammu',
        cardRank: 'A',
        cardLabel: 'ACE OF HEARTS',
        tagline: 'Matcha lover • cozy aesthetics & silver jewelry',
        items: [
          {
            id: 'w-ammu-1',
            title: 'Rhode Peptide Lip Tint',
            url: 'https://www.rhodeskin.com/products/peptide-lip-tint',
            price: '$18',
            tag: 'Need ASAP',
            icon: 'lipgloss',
            note: 'Shade: Espresso or Toast please!',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T10:00:00.000Z',
          },
          {
            id: 'w-ammu-2',
            title: 'Jellycat Bashful Bunny Plush',
            url: 'https://us.jellycat.com/bashful-beige-bunny/',
            price: '$28',
            tag: 'Cute Find',
            icon: 'plush',
            note: 'Medium size in cream or blush',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T10:15:00.000Z',
          },
        ],
      },
      {
        id: 'sejal',
        name: 'Sejal',
        cardRank: 'LUCKY',
        cardLabel: 'LUCKY YOU',
        tagline: 'Film cameras • cherry red bags & café dates',
        items: [
          {
            id: 'w-sejal-1',
            title: 'Kodak Ektar H35 Half Frame Camera',
            url: 'https://www.amazon.com/s?k=kodak+ektar+h35',
            price: '$49',
            tag: 'Dream Item',
            icon: 'camera',
            note: 'Sand or Sage color for our next trip!',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T11:00:00.000Z',
          },
          {
            id: 'w-sejal-2',
            title: 'Glossy Cherry Shoulder Bag',
            url: 'https://www.zara.com/',
            price: '$45',
            tag: 'Birthday',
            icon: 'bag',
            note: 'Deep wine red / patent finish',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T11:20:00.000Z',
          },
        ],
      },
      {
        id: 'seli',
        name: 'Seli',
        cardRank: '8',
        cardLabel: 'EIGHT OF HEARTS',
        tagline: 'Headphones on • skincare, books & scented candles',
        items: [
          {
            id: 'w-seli-1',
            title: 'Sony WH-1000XM5 Headphones',
            url: 'https://electronics.sony.com/audio/headphones/headband/p/wh1000xm5-s',
            price: '$329',
            tag: 'Dream Item',
            icon: 'headphones',
            note: 'Silver / Smoky Pink — saving up for these',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T12:00:00.000Z',
          },
          {
            id: 'w-seli-2',
            title: 'Diptyque Baies Mini Candle',
            url: 'https://www.diptyqueparis.com/',
            price: '$42',
            tag: 'Cute Find',
            icon: 'sparkle',
            note: 'Smells like roses and blackcurrant leaves',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T12:30:00.000Z',
          },
        ],
      },
      {
        id: 'pranjali',
        name: 'Pranjali',
        cardRank: '4',
        cardLabel: 'FOUR OF HEARTS',
        tagline: 'Sneakerhead • iced lattes, stationery & dresses',
        items: [
          {
            id: 'w-pranjali-1',
            title: 'Adidas Samba OG Cream & Red',
            url: 'https://www.adidas.com/us/samba',
            price: '$100',
            tag: 'Need ASAP',
            icon: 'sneakers',
            note: 'UK 5 / US 7 — with the red stripes!',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T13:00:00.000Z',
          },
          {
            id: 'w-pranjali-2',
            title: 'Hobonichi Techo 2027 Planner',
            url: 'https://www.1101.com/store/techo/en/',
            price: '$38',
            tag: 'Birthday',
            icon: 'book',
            note: 'A6 size with a cute gingham cover',
            claimedBy: '',
            fulfilled: false,
            createdAt: '2026-12-01T13:15:00.000Z',
          },
        ],
      },
    ],
  };

  const PIXEL_ICONS = {
    heart: {
      label: 'Heart',
      svg: `<svg viewBox="0 0 12 11" width="22" height="20" shape-rendering="crispEdges"><rect x="2" y="1" width="3" height="1" fill="currentColor"/><rect x="7" y="1" width="3" height="1" fill="currentColor"/><rect x="1" y="2" width="10" height="3" fill="currentColor"/><rect x="2" y="5" width="8" height="2" fill="currentColor"/><rect x="3" y="7" width="6" height="1" fill="currentColor"/><rect x="4" y="8" width="4" height="1" fill="currentColor"/><rect x="5" y="9" width="2" height="1" fill="currentColor"/></svg>`,
    },
    lipgloss: {
      label: 'Lip Gloss',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="1" width="4" height="3" fill="#38181a"/><rect x="5" y="4" width="2" height="2" fill="#d8a29e"/><rect x="4" y="6" width="4" height="5" fill="currentColor"/><rect x="5" y="7" width="1" height="3" fill="#fff8ee"/></svg>`,
    },
    bag: {
      label: 'Handbag',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="2" width="4" height="1" fill="currentColor"/><rect x="3" y="3" width="1" height="2" fill="currentColor"/><rect x="8" y="3" width="1" height="2" fill="currentColor"/><rect x="2" y="5" width="8" height="6" fill="currentColor"/><rect x="5" y="7" width="2" height="1" fill="#fff8ee"/></svg>`,
    },
    dress: {
      label: 'Dress',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="1" width="1" height="2" fill="currentColor"/><rect x="7" y="1" width="1" height="2" fill="currentColor"/><rect x="4" y="3" width="4" height="3" fill="currentColor"/><rect x="3" y="6" width="6" height="2" fill="currentColor"/><rect x="2" y="8" width="8" height="3" fill="currentColor"/></svg>`,
    },
    sneakers: {
      label: 'Sneakers',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="2" y="4" width="4" height="4" fill="currentColor"/><rect x="6" y="6" width="4" height="2" fill="currentColor"/><rect x="1" y="8" width="10" height="2" fill="#38181a"/><rect x="3" y="5" width="2" height="1" fill="#fff8ee"/></svg>`,
    },
    headphones: {
      label: 'Headphones',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="3" y="2" width="6" height="1" fill="currentColor"/><rect x="2" y="3" width="1" height="4" fill="currentColor"/><rect x="9" y="3" width="1" height="4" fill="currentColor"/><rect x="1" y="6" width="3" height="4" fill="currentColor"/><rect x="8" y="6" width="3" height="4" fill="currentColor"/></svg>`,
    },
    camera: {
      label: 'Camera',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="2" width="4" height="1" fill="currentColor"/><rect x="1" y="3" width="10" height="7" fill="currentColor"/><rect x="4" y="5" width="4" height="4" fill="#fff8ee"/><rect x="5" y="6" width="2" height="2" fill="#38181a"/><rect x="9" y="4" width="1" height="1" fill="#fff8ee"/></svg>`,
    },
    book: {
      label: 'Book',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="2" y="2" width="8" height="8" fill="currentColor"/><rect x="3" y="2" width="1" height="8" fill="#38181a"/><rect x="5" y="4" width="4" height="2" fill="#fff8ee"/><rect x="3" y="9" width="7" height="1" fill="#fff8ee"/></svg>`,
    },
    plush: {
      label: 'Plushie',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="3" y="1" width="2" height="3" fill="currentColor"/><rect x="7" y="1" width="2" height="3" fill="currentColor"/><rect x="3" y="4" width="6" height="6" fill="currentColor"/><rect x="4" y="6" width="1" height="1" fill="#fff8ee"/><rect x="7" y="6" width="1" height="1" fill="#fff8ee"/><rect x="5" y="7" width="2" height="1" fill="#ffb3be"/></svg>`,
    },
    coffee: {
      label: 'Matcha / Coffee',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="1" width="1" height="2" fill="currentColor"/><rect x="7" y="1" width="1" height="2" fill="currentColor"/><rect x="2" y="4" width="6" height="6" fill="currentColor"/><rect x="8" y="5" width="2" height="3" fill="currentColor"/><rect x="9" y="6" width="1" height="1" fill="#fff8ee"/></svg>`,
    },
    ring: {
      label: 'Jewelry',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="4" y="2" width="4" height="2" fill="#ff9eab"/><rect x="5" y="1" width="2" height="1" fill="#fff8ee"/><rect x="3" y="4" width="6" height="1" fill="currentColor"/><rect x="2" y="5" width="1" height="4" fill="currentColor"/><rect x="9" y="5" width="1" height="4" fill="currentColor"/><rect x="3" y="9" width="6" height="1" fill="currentColor"/></svg>`,
    },
    sparkle: {
      label: 'Sparkle / Candle',
      svg: `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges"><rect x="5" y="1" width="2" height="10" fill="currentColor"/><rect x="1" y="5" width="10" height="2" fill="currentColor"/><rect x="4" y="4" width="4" height="4" fill="currentColor"/><rect x="5" y="5" width="2" height="2" fill="#fff8ee"/></svg>`,
    },
  };

  const state = {
    data: null,
    selectedFriend: 'all',
    searchQuery: '',
    selectedIcon: 'heart',
    backendAvailable: true,
  };

  // Elements
  const playingCardsRow = document.getElementById('playingCardsRow');
  const boardsContainer = document.getElementById('boardsContainer');
  const totalWishCounter = document.getElementById('totalWishCounter');
  const heroPillAll = document.getElementById('heroPillAll');
  const nextBirthdayChip = document.getElementById('nextBirthdayChip');
  const birthdayBanner = document.getElementById('birthdayBanner');
  const heroParty = document.getElementById('heroParty');
  const heroTitleEl = document.getElementById('heroTitle');

  // Wish Modal Elements
  const wishModal = document.getElementById('wishModal');
  const wishModalTitle = document.getElementById('wishModalTitle');
  const wishForm = document.getElementById('wishForm');
  const editItemId = document.getElementById('editItemId');
  const editOriginalFriendId = document.getElementById('editOriginalFriendId');
  const wishFriend = document.getElementById('wishFriend');
  const wishTag = document.getElementById('wishTag');
  const wishUrl = document.getElementById('wishUrl');
  const wishTitle = document.getElementById('wishTitle');
  const wishPrice = document.getElementById('wishPrice');
  const wishNote = document.getElementById('wishNote');
  const iconPicker = document.getElementById('iconPicker');
  const fetchTitleBtn = document.getElementById('fetchTitleBtn');
  const linkFetchHint = document.getElementById('linkFetchHint');

  // Tagline Modal Elements
  const taglineModal = document.getElementById('taglineModal');
  const taglineForm = document.getElementById('taglineForm');
  const taglineFriendId = document.getElementById('taglineFriendId');
  const taglineInput = document.getElementById('taglineInput');
  const avatarPreview = document.getElementById('avatarPreview');
  const avatarOptions = document.getElementById('avatarOptions');
  const birthdayMonth = document.getElementById('birthdayMonth');
  const birthdayDay = document.getElementById('birthdayDay');
  const profileName = document.getElementById('profileName');
  const profileRank = document.getElementById('profileRank');
  let draftAvatar = null;

  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2600);
  }

  function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return '';
    } catch {
      return '';
    }
  }

  function extractHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'Open Link';
    }
  }

  function saveLocalData(data) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }
  }

  function loadLocalData() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return structuredClone(FALLBACK_DATA);
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.friends)) return parsed;
    } catch {
      // Fallback
    }
    return structuredClone(FALLBACK_DATA);
  }

  async function loadInitialData() {
    try {
      const res = await fetch('/api/wishlists', { cache: 'no-store' });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      state.data = data;
      state.backendAvailable = true;
      saveLocalData(data);
    } catch {
      state.backendAvailable = false;
      state.data = loadLocalData();
    }
    renderAll();
  }

  function tinyHeartSvg(size = 11) {
    return `<svg viewBox="0 0 11 10" width="${size}" height="${Math.round(size * 0.9)}" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="2" y="0" width="2" height="1" fill="currentColor"/>
      <rect x="7" y="0" width="2" height="1" fill="currentColor"/>
      <rect x="1" y="1" width="4" height="1" fill="currentColor"/>
      <rect x="6" y="1" width="4" height="1" fill="currentColor"/>
      <rect x="0" y="2" width="11" height="3" fill="currentColor"/>
      <rect x="1" y="5" width="9" height="1" fill="currentColor"/>
      <rect x="2" y="6" width="7" height="1" fill="currentColor"/>
      <rect x="3" y="7" width="5" height="1" fill="currentColor"/>
      <rect x="4" y="8" width="3" height="1" fill="currentColor"/>
      <rect x="5" y="9" width="1" height="1" fill="currentColor"/>
    </svg>`;
  }


  // ---------------- Pixel Avatars ----------------
  // Every part is drawn on a 16×16 pixel grid. Keep option keys in sync with AVATAR_OPTIONS in server.js.
  // Colour parts map key → hex; the rest map key → label (shown as a tooltip on the picture buttons).
  const AVATAR_PALETTE = {
    skin: {
      porcelain: '#fbe3d6', light: '#f6d3bd', peach: '#f3c6a5', golden: '#e8b48a', tan: '#d9a27a',
      olive: '#c29266', brown: '#a8714f', cocoa: '#8a5a3c', deep: '#6e452f',
    },
    hair: {
      black: '#2a1112', brown: '#5b3524', auburn: '#8e3b22', ginger: '#d4683a', blonde: '#e3b25c',
      platinum: '#f3e6c4', pink: '#ff8fa3', lavender: '#b9a1f0', teal: '#5fb3a8', grey: '#a9a3a1',
    },
    hairStyle: {
      long: 'Long', bob: 'Bob', bun: 'Top bun', curly: 'Curly', wavy: 'Wavy', pigtails: 'Pigtails',
      ponytail: 'Ponytail', spacebuns: 'Space buns', braids: 'Braids', pixie: 'Pixie', afro: 'Afro',
    },
    eyes: { dots: 'Dots', lashes: 'Lashes', sparkly: 'Sparkly', happy: 'Happy', wink: 'Wink', sleepy: 'Sleepy' },
    face: { blush: 'Blush', rosy: 'Rosy', freckles: 'Freckles', mole: 'Beauty mark', none: 'None' },
    mouth: { smile: 'Smile', grin: 'Grin', cat: 'Cute', o: 'Ooh', tongue: 'Tongue out' },
    eyewear: { none: 'None', glasses: 'Glasses', round: 'Round', sunnies: 'Sunnies', hearts: 'Heart shades' },
    accessory: {
      none: 'None', bow: 'Bow', star: 'Star clip', flower: 'Flower', headphones: 'Headphones',
      beanie: 'Beanie', catears: 'Cat ears', crown: 'Crown', halo: 'Halo',
    },
    ears: { none: 'None', studs: 'Studs', hoops: 'Hoops', pearls: 'Pearls', hearts: 'Hearts' },
    top: {
      cream: '#fff8ee', pink: '#ffb3be', red: '#ff5866', yellow: '#ffe08a', green: '#8fb573',
      blue: '#7fa7d9', lavender: '#c9b6ff', brown: '#8a5a44', black: '#38181a',
    },
    outfit: { tee: 'Tee', collar: 'Collar', stripes: 'Stripes', hoodie: 'Hoodie', overalls: 'Overalls', heart: 'Heart print' },
  };
  const COLOR_PARTS = new Set(['skin', 'hair', 'top']);
  // Close-up framing for previews of small face details
  const THUMB_CROPS = { eyes: '3 4 10 8', face: '3 4 10 8', mouth: '3 4 10 8', eyewear: '3 4 10 8', ears: '1 4 14 8' };
  const AVATAR_PART_LABELS = {
    skin: 'Skin', hair: 'Hair', hairStyle: 'Style', eyes: 'Eyes', face: 'Face', mouth: 'Mouth',
    eyewear: 'Glasses', accessory: 'Head', ears: 'Ears', top: 'Top', outfit: 'Outfit',
  };
  // Which part the swatch / picture previews show for each tab
  const AVATAR_TAB_ORDER = ['skin', 'hairStyle', 'hair', 'eyes', 'face', 'mouth', 'eyewear', 'accessory', 'ears', 'outfit', 'top'];

  const AVATAR_BASE = {
    skin: 'tan', hair: 'black', hairStyle: 'long', eyes: 'dots', face: 'blush', mouth: 'smile',
    eyewear: 'none', accessory: 'none', ears: 'none', top: 'cream', outfit: 'tee',
  };
  const DEFAULT_AVATARS = {
    ammu: { ...AVATAR_BASE, hairStyle: 'long', top: 'green', accessory: 'bow' },
    sejal: { ...AVATAR_BASE, hairStyle: 'bob', top: 'pink', accessory: 'star' },
    seli: { ...AVATAR_BASE, hair: 'brown', hairStyle: 'bun', top: 'black', accessory: 'headphones' },
    pranjali: { ...AVATAR_BASE, hairStyle: 'curly', eyewear: 'glasses' },
  };

  function getAvatar(friend) {
    const presets = Object.values(DEFAULT_AVATARS);
    const hash = [...String(friend.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const base = DEFAULT_AVATARS[friend.id] || presets[hash % presets.length];
    const saved = { ...(friend.avatar || {}) };
    // Older avatars kept glasses under "accessory"; they now have their own slot
    if (saved.accessory === 'glasses') {
      saved.accessory = 'none';
      if (!saved.eyewear) saved.eyewear = 'glasses';
    }
    const out = {};
    for (const key of Object.keys(AVATAR_PALETTE)) {
      const value = saved[key];
      out[key] = value in AVATAR_PALETTE[key] ? value : base[key];
    }
    return out;
  }

  function px(x, y, w, h, fill) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  }

  const SHADE = 'rgba(42,17,18,0.28)'; // darker overlay for braids, hoodie folds, etc.
  const SHINE = 'rgba(255,255,255,0.55)';

  function drawHairBack(style, hair, p) {
    switch (style) {
      case 'long':
        p.push(px(3, 3, 10, 10, hair));
        break;
      case 'bob':
        p.push(px(3, 3, 10, 7, hair));
        break;
      case 'bun':
        p.push(px(6, 0, 4, 2, hair), px(4, 2, 8, 3, hair));
        break;
      case 'curly':
        p.push(px(3, 2, 10, 9, hair), px(2, 4, 1, 5, hair), px(13, 4, 1, 5, hair), px(4, 1, 2, 1, hair), px(7, 1, 2, 1, hair), px(10, 1, 2, 1, hair));
        break;
      case 'wavy':
        p.push(px(2, 3, 12, 9, hair), px(2, 12, 2, 1, hair), px(5, 12, 2, 1, hair), px(9, 12, 2, 1, hair), px(12, 12, 2, 1, hair), px(1, 6, 1, 4, hair), px(14, 6, 1, 4, hair));
        break;
      case 'pigtails':
        p.push(px(4, 2, 8, 3, hair), px(1, 4, 3, 6, hair), px(12, 4, 3, 6, hair), px(2, 10, 2, 1, hair), px(12, 10, 2, 1, hair), px(3, 4, 1, 1, '#ff5866'), px(12, 4, 1, 1, '#ff5866'));
        break;
      case 'ponytail':
        p.push(px(4, 2, 8, 3, hair), px(12, 2, 2, 2, hair), px(13, 4, 2, 7, hair), px(12, 2, 1, 1, '#ff5866'));
        break;
      case 'spacebuns':
        p.push(px(4, 2, 8, 3, hair), px(2, 0, 4, 3, hair), px(10, 0, 4, 3, hair), px(3, 0, 1, 1, SHINE), px(11, 0, 1, 1, SHINE));
        break;
      case 'braids':
        p.push(px(4, 2, 8, 3, hair), px(3, 4, 1, 1, hair), px(12, 4, 1, 1, hair));
        break;
      case 'pixie':
        p.push(px(4, 2, 8, 3, hair), px(3, 3, 1, 3, hair), px(12, 3, 1, 3, hair));
        break;
      case 'afro':
        p.push(px(3, 0, 10, 1, hair), px(2, 1, 12, 1, hair), px(1, 2, 14, 8, hair), px(2, 10, 12, 1, hair), px(3, 1, 1, 1, SHINE));
        break;
      default:
        p.push(px(3, 3, 10, 10, hair));
    }
  }

  function drawHairFront(style, hair, p) {
    // Fringe
    p.push(px(4, 3, 8, 1, hair), px(4, 4, 3, 1, hair), px(9, 4, 3, 1, hair), px(4, 5, 1, 2, hair), px(11, 5, 1, 2, hair));
    if (style === 'long') p.push(px(3, 5, 1, 8, hair), px(12, 5, 1, 8, hair));
    if (style === 'wavy') p.push(px(3, 5, 1, 7, hair), px(12, 5, 1, 7, hair));
    if (style === 'braids') {
      for (const x of [3, 12]) {
        p.push(px(x, 5, 1, 9, hair));
        for (let y = 6; y < 14; y += 2) p.push(px(x, y, 1, 1, SHADE));
        p.push(px(x, 13, 1, 1, '#ff5866'));
      }
    }
  }

  function drawOutfit(outfit, top, skin, p) {
    // Shoulders + neck
    p.push(px(3, 13, 10, 3, top), px(2, 14, 12, 2, top), px(7, 11, 2, 2, skin));
    switch (outfit) {
      case 'collar':
        p.push(px(5, 13, 2, 1, '#ffffff'), px(9, 13, 2, 1, '#ffffff'), px(6, 14, 1, 1, '#ffffff'), px(9, 14, 1, 1, '#ffffff'));
        break;
      case 'stripes':
        p.push(px(3, 13, 10, 1, SHINE), px(2, 15, 12, 1, SHINE));
        break;
      case 'hoodie':
        p.push(px(5, 12, 2, 1, top), px(9, 12, 2, 1, top), px(5, 12, 6, 1, SHADE), px(6, 13, 1, 3, '#fff8ee'), px(9, 13, 1, 3, '#fff8ee'));
        break;
      case 'overalls':
        p.push(px(4, 13, 1, 3, '#4f6fa8'), px(11, 13, 1, 3, '#4f6fa8'), px(5, 14, 6, 2, '#4f6fa8'), px(5, 14, 1, 1, '#ffe08a'), px(10, 14, 1, 1, '#ffe08a'));
        break;
      case 'heart':
        p.push(px(6, 13, 1, 1, '#ff5866'), px(9, 13, 1, 1, '#ff5866'), px(6, 14, 4, 1, '#ff5866'), px(7, 15, 2, 1, '#ff5866'));
        break;
      default:
        break; // plain tee
    }
  }

  function drawEyes(eyes, ink, p) {
    switch (eyes) {
      case 'lashes':
        p.push(px(6, 7, 1, 1, ink), px(9, 7, 1, 1, ink), px(5, 6, 1, 1, ink), px(10, 6, 1, 1, ink));
        break;
      case 'sparkly':
        p.push(px(5, 6, 2, 2, ink), px(9, 6, 2, 2, ink), px(5, 6, 1, 1, '#ffffff'), px(9, 6, 1, 1, '#ffffff'));
        break;
      case 'happy':
        p.push(px(5, 7, 1, 1, ink), px(6, 6, 1, 1, ink), px(7, 7, 1, 1, ink), px(8, 7, 1, 1, ink), px(9, 6, 1, 1, ink), px(10, 7, 1, 1, ink));
        break;
      case 'wink':
        p.push(px(6, 7, 1, 1, ink), px(9, 7, 2, 1, ink));
        break;
      case 'sleepy':
        p.push(px(5, 7, 2, 1, ink), px(9, 7, 2, 1, ink));
        break;
      default:
        p.push(px(6, 7, 1, 1, ink), px(9, 7, 1, 1, ink));
    }
  }

  function drawFace(face, p) {
    const blush = '#ff8f9c';
    if (face === 'blush') p.push(px(5, 8, 1, 1, blush), px(10, 8, 1, 1, blush));
    if (face === 'rosy') p.push(px(4, 8, 2, 1, blush), px(10, 8, 2, 1, blush));
    if (face === 'freckles') p.push(px(5, 8, 1, 1, '#b06a4a'), px(6, 9, 1, 1, '#b06a4a'), px(10, 8, 1, 1, '#b06a4a'), px(9, 9, 1, 1, '#b06a4a'));
    if (face === 'mole') p.push(px(5, 8, 1, 1, blush), px(10, 8, 1, 1, blush), px(10, 9, 1, 1, '#2a1112'));
  }

  function drawMouth(mouth, p) {
    const lip = '#c2414c';
    switch (mouth) {
      case 'grin':
        p.push(px(6, 9, 4, 1, lip), px(7, 9, 2, 1, '#ffffff'), px(7, 10, 2, 1, lip));
        break;
      case 'cat':
        p.push(px(6, 9, 1, 1, lip), px(7, 10, 2, 1, lip), px(9, 9, 1, 1, lip));
        break;
      case 'o':
        p.push(px(7, 9, 2, 2, lip), px(7.5, 9.5, 1, 1, '#7a1f28'));
        break;
      case 'tongue':
        p.push(px(6, 9, 4, 1, lip), px(8, 10, 1, 1, '#ff8f9c'));
        break;
      default:
        p.push(px(7, 9, 2, 1, lip));
    }
  }

  function drawEars(ears, p) {
    const gold = '#ffd166';
    if (ears === 'studs') p.push(px(3, 8, 1, 1, gold), px(12, 8, 1, 1, gold));
    if (ears === 'hoops') p.push(px(3, 8, 1, 2, gold), px(2, 9, 1, 1, gold), px(12, 8, 1, 2, gold), px(13, 9, 1, 1, gold));
    if (ears === 'pearls') p.push(px(3, 8, 1, 1, '#ffffff'), px(12, 8, 1, 1, '#ffffff'));
    if (ears === 'hearts') p.push(px(3, 8, 1, 1, '#ff5866'), px(3, 9, 1, 1, '#ff5866'), px(12, 8, 1, 1, '#ff5866'), px(12, 9, 1, 1, '#ff5866'));
  }

  // Glasses are drawn in two passes: lens tint under the eyes, frames over them.
  // Each lens is a 4×3 frame around an eye (eyes sit at x=6 and x=9, row 7); the frames touch to form the bridge.
  const LENS = 'rgba(214, 236, 255, 0.75)';

  function drawEyewearUnder(eyewear, p) {
    if (eyewear === 'glasses' || eyewear === 'round') {
      p.push(px(5, 7, 2, 1, LENS), px(9, 7, 2, 1, LENS));
    }
  }

  function drawEyewearOver(eyewear, ink, p) {
    if (eyewear === 'glasses') {
      const f = '#3a2326';
      p.push(
        px(4, 6, 4, 1, f), px(4, 8, 4, 1, f), px(4, 7, 1, 1, f), px(7, 7, 1, 1, f),
        px(8, 6, 4, 1, f), px(8, 8, 4, 1, f), px(8, 7, 1, 1, f), px(11, 7, 1, 1, f),
        px(3, 7, 1, 1, f), px(12, 7, 1, 1, f),
        px(5, 6, 1, 1, '#6b4a4d'), px(9, 6, 1, 1, '#6b4a4d') // tiny highlight on the frame
      );
    }
    if (eyewear === 'round') {
      const f = '#c58b4a';
      p.push(
        px(5, 6, 2, 1, f), px(5, 8, 2, 1, f), px(4, 7, 1, 1, f), px(7, 7, 1, 1, f),
        px(9, 6, 2, 1, f), px(9, 8, 2, 1, f), px(8, 7, 1, 1, f), px(11, 7, 1, 1, f),
        px(3, 7, 1, 1, f), px(12, 7, 1, 1, f)
      );
    }
    if (eyewear === 'sunnies') {
      p.push(
        px(4, 6, 4, 2, ink), px(8, 6, 4, 2, ink), px(5, 8, 2, 1, ink), px(9, 8, 2, 1, ink),
        px(3, 6, 1, 1, ink), px(12, 6, 1, 1, ink),
        px(5, 6, 1, 1, SHINE), px(9, 6, 1, 1, SHINE)
      );
    }
    if (eyewear === 'hearts') {
      const c = '#ff5866';
      for (const x of [4, 8]) {
        p.push(px(x, 6, 1, 1, c), px(x + 3, 6, 1, 1, c), px(x, 7, 4, 1, c), px(x + 1, 8, 2, 1, c));
      }
      p.push(px(3, 7, 1, 1, c), px(12, 7, 1, 1, c), px(4, 7, 1, 1, SHINE), px(8, 7, 1, 1, SHINE));
    }
  }

  function drawHeadAccessory(accessory, hair, ink, p) {
    switch (accessory) {
      case 'bow':
        p.push(px(10, 1, 2, 2, '#ff5866'), px(13, 1, 2, 2, '#ff5866'), px(12, 2, 1, 1, '#d32b37'));
        break;
      case 'star':
        p.push(px(11, 1, 1, 3, '#ffe08a'), px(10, 2, 3, 1, '#ffe08a'));
        break;
      case 'flower':
        p.push(px(11, 1, 1, 1, '#ffffff'), px(10, 2, 1, 1, '#ffffff'), px(12, 2, 1, 1, '#ffffff'), px(11, 3, 1, 1, '#ffffff'), px(11, 2, 1, 1, '#ffd166'));
        break;
      case 'headphones':
        p.push(px(3, 1, 10, 1, ink), px(2, 2, 1, 4, ink), px(13, 2, 1, 4, ink), px(1, 6, 3, 3, '#ff5866'), px(12, 6, 3, 3, '#ff5866'));
        break;
      case 'beanie':
        p.push(px(7, 0, 2, 1, '#fff8ee'), px(5, 1, 6, 1, '#ff5866'), px(4, 2, 8, 1, '#ff5866'), px(3, 3, 10, 1, '#d32b37'), px(4, 3, 1, 1, SHADE), px(7, 3, 1, 1, SHADE), px(10, 3, 1, 1, SHADE));
        break;
      case 'catears':
        p.push(px(3, 0, 2, 3, hair), px(11, 0, 2, 3, hair), px(4, 1, 1, 1, '#ffb3be'), px(11, 1, 1, 1, '#ffb3be'));
        break;
      case 'crown':
        p.push(px(5, 2, 6, 1, '#ffd166'), px(5, 0, 1, 2, '#ffd166'), px(7, 0, 2, 2, '#ffd166'), px(10, 0, 1, 2, '#ffd166'), px(7, 1, 2, 1, '#ff5866'));
        break;
      case 'halo':
        p.push(px(5, 0, 6, 1, '#ffe08a'), px(4, 1, 1, 1, '#ffe08a'), px(11, 1, 1, 1, '#ffe08a'));
        break;
      default:
        break;
    }
  }

  // crop: optional viewBox to zoom in (used for close-up previews of face details)
  function renderAvatarSvg(avatar, size = 64, { partyHat = false, crop = null } = {}) {
    const skin = AVATAR_PALETTE.skin[avatar.skin];
    const hair = AVATAR_PALETTE.hair[avatar.hair];
    const top = AVATAR_PALETTE.top[avatar.top];
    const ink = '#2a1112';
    const p = [];

    drawHairBack(avatar.hairStyle, hair, p);
    drawOutfit(avatar.outfit, top, skin, p);
    p.push(px(4, 4, 8, 7, skin)); // face
    drawFace(avatar.face, p);
    drawHairFront(avatar.hairStyle, hair, p);
    drawEyewearUnder(avatar.eyewear, p);
    drawEyes(avatar.eyes, ink, p);
    drawMouth(avatar.mouth, p);
    drawEars(avatar.ears, p);
    drawEyewearOver(avatar.eyewear, ink, p);

    // The party hat replaces anything worn on top of the head
    if (partyHat) {
      p.push(
        px(7, -3, 2, 1, '#ffe08a'), px(7, -2, 2, 1, '#ff5866'), px(6, -1, 4, 1, '#7fa7d9'),
        px(6, 0, 4, 1, '#ff5866'), px(5, 1, 6, 1, '#ffe08a'), px(5, 2, 6, 1, '#ff5866')
      );
    } else {
      drawHeadAccessory(avatar.accessory, hair, ink, p);
    }
    const viewBox = crop || (partyHat ? '0 -3 16 19' : '0 0 16 16');
    return `<svg class="pixel-avatar" viewBox="${viewBox}" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${p.join('')}</svg>`;
  }


  // ---------------- Birthdays ----------------
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  }

  // Days from today until the next "MM-DD" (0 = today). Feb 29 counts as Feb 28 in non-leap years.
  function daysUntilBirthday(mmdd, now = new Date()) {
    const m = /^(\d{2})-(\d{2})$/.exec(mmdd || '');
    if (!m) return null;
    const month = Number(m[1]) - 1;
    const day = Number(m[2]);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dateIn = (year) => new Date(year, month, month === 1 && day === 29 && !isLeapYear(year) ? 28 : day);
    let next = dateIn(today.getFullYear());
    if (next < today) next = dateIn(today.getFullYear() + 1);
    return Math.round((next - today) / 86400000);
  }

  function formatBirthday(mmdd) {
    const [mm, dd] = mmdd.split('-').map(Number);
    return `${MONTH_NAMES[mm - 1]} ${dd}`;
  }

  function cakeSvg(size = 22) {
    return `<svg class="pixel-cake" viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
      <rect class="flame" x="5" y="0" width="2" height="2" fill="#ffe08a"/>
      <rect x="5" y="2" width="2" height="2" fill="#7fa7d9"/>
      <rect x="1" y="4" width="10" height="3" fill="#ffb3be"/>
      <rect x="1" y="5" width="10" height="1" fill="#fff8ee"/>
      <rect x="1" y="7" width="10" height="4" fill="#fff8ee"/>
      <rect x="1" y="8" width="10" height="1" fill="#ff5866"/>
      <rect x="0" y="11" width="12" height="1" fill="#f4dfd0"/>
    </svg>`;
  }

  // Milliseconds until the start of the next birthday (0 while it's the birthday)
  function msUntilBirthday(mmdd, now = new Date()) {
    const days = daysUntilBirthday(mmdd, now);
    if (days === null) return null;
    if (days === 0) return 0;
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return Math.max(0, target - now);
  }

  function countdownText(mmdd) {
    const ms = msUntilBirthday(mmdd);
    if (ms === null) return '';
    if (ms === 0) return 'TODAY!';
    const total = Math.floor(ms / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d}D ${pad(h)}H ${pad(m)}M ${pad(sec)}S`;
  }

  function isBirthdayToday(friend) {
    return daysUntilBirthday(friend.birthday) === 0;
  }

  function birthdayChipHtml(friend) {
    if (daysUntilBirthday(friend.birthday) === null) return '';
    const today = isBirthdayToday(friend);
    return `<span class="birthday-chip ${today ? 'is-today' : ''}" title="Birthday: ${formatBirthday(friend.birthday)}">${cakeSvg(20)}<span class="bday-count" data-bday="${escapeHtml(friend.birthday)}">${countdownText(friend.birthday)}</span></span>`;
  }

  function renderNextBirthday() {
    const withBday = state.data.friends
      .map((f) => ({ f, days: daysUntilBirthday(f.birthday) }))
      .filter((x) => x.days !== null);
    const todays = withBday.filter((x) => x.days === 0).map((x) => x.f);

    // Big banner + confetti across the top on the day
    if (todays.length) {
      const names = todays.map((f) => escapeHtml(f.name.toUpperCase()));
      const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}` : names[0];
      birthdayBanner.innerHTML = `
        <div class="bunting" aria-hidden="true">${'<i></i>'.repeat(24)}</div>
        <div class="birthday-banner-text">${cakeSvg(30)}<span>HAPPY BIRTHDAY ${who}!</span>${cakeSvg(30)}</div>`;
      birthdayBanner.classList.remove('hidden');
      heroParty.innerHTML = birthdayPartyHtml(26) + balloonsHtml();
      document.body.classList.add('is-birthday');
    } else {
      birthdayBanner.classList.add('hidden');
      birthdayBanner.innerHTML = '';
      heroParty.innerHTML = '';
      document.body.classList.remove('is-birthday');
    }

    // Small chip under the cards for the next upcoming birthday (within 2 weeks)
    const upcoming = withBday.filter((x) => x.days > 0 && x.days <= 14).sort((a, b) => a.days - b.days)[0];
    if (!upcoming) {
      nextBirthdayChip.classList.add('hidden');
      return;
    }
    const { f } = upcoming;
    nextBirthdayChip.innerHTML = `${cakeSvg(22)}<span>${escapeHtml(f.name.toUpperCase())} · <span class="bday-count" data-bday="${escapeHtml(f.birthday)}">${countdownText(f.birthday)}</span></span>`;
    nextBirthdayChip.classList.remove('hidden');
  }

  function balloonsHtml() {
    const colors = ['#ff5866', '#ffe08a', '#7fa7d9', '#ffb3be', '#8fb573'];
    let html = '<div class="balloons" aria-hidden="true">';
    for (let i = 0; i < 7; i++) {
      const c = colors[i % colors.length];
      html += `<span class="balloon" style="left:${6 + i * 14}%;animation-delay:${-(i * 1.7).toFixed(1)}s;animation-duration:${(9 + (i % 3) * 2)}s">
        <svg viewBox="0 0 8 14" width="30" height="52" shape-rendering="crispEdges">
          <rect x="2" y="0" width="4" height="1" fill="${c}"/><rect x="1" y="1" width="6" height="5" fill="${c}"/>
          <rect x="2" y="6" width="4" height="1" fill="${c}"/><rect x="3" y="7" width="2" height="1" fill="${c}"/>
          <rect x="2" y="2" width="1" height="2" fill="#fff8ee" opacity="0.7"/>
          <rect x="4" y="8" width="1" height="2" fill="#fff8ee"/><rect x="3" y="10" width="1" height="2" fill="#fff8ee"/><rect x="4" y="12" width="1" height="2" fill="#fff8ee"/>
        </svg></span>`;
    }
    return html + '</div>';
  }

  // Tick every countdown once a second; re-render when the date changes (midnight rollover)
  let lastDayKey = new Date().toDateString();
  setInterval(() => {
    const dayKey = new Date().toDateString();
    if (dayKey !== lastDayKey) {
      lastDayKey = dayKey;
      if (state.data) renderAll();
      return;
    }
    document.querySelectorAll('.bday-count[data-bday]').forEach((el) => {
      el.textContent = countdownText(el.dataset.bday);
    });
  }, 1000);

  function birthdayPartyHtml(count = 14) {
    const bits = ['#ffe08a', '#ffb3be', '#fff8ee', '#7fa7d9', '#8fb573'];
    let html = '<div class="birthday-party" aria-hidden="true">';
    for (let i = 0; i < count; i++) {
      html += `<span style="left:${(i * 7.3 + 3) % 100}%;--c:${bits[i % bits.length]};animation-delay:${-(i * 0.47).toFixed(2)}s;animation-duration:${(3.2 + (i % 4) * 0.6).toFixed(1)}s"></span>`;
    }
    return html + '</div>';
  }

  function buildPlayingCardCenter(friend) {
    const avatarSvg = renderAvatarSvg(getAvatar(friend), 72, { partyHat: isBirthdayToday(friend) });
    if (friend.cardRank === 'LUCKY') {
      return `
        <div class="lucky-inner-frame">
          <span class="lucky-word">LUCKY</span>
          ${avatarSvg}
          <span class="lucky-word">YOU</span>
        </div>
      `;
    }
    return avatarSvg;
  }


  function renderPlayingCards() {
    const friends = state.data.friends;
    playingCardsRow.innerHTML = friends
      .map((friend) => {
        const isSelected = state.selectedFriend === friend.id;
        const count = friend.items.length;
        const isLucky = friend.cardRank === 'LUCKY';
        return `
          <button
            type="button"
            class="playing-card-btn ${isSelected ? 'selected' : ''} ${isBirthdayToday(friend) ? 'is-birthday' : ''}"
            data-friend-card="${escapeHtml(friend.id)}"
            aria-pressed="${isSelected}"
          >
            <div class="playing-card-face">
              ${
                isLucky
                  ? ''
                  : `<div class="card-corner"><span>${escapeHtml(friend.cardRank)}</span>${tinyHeartSvg(10)}</div>`
              }
              <div class="card-center">
                ${buildPlayingCardCenter(friend)}
              </div>
              ${
                isLucky
                  ? ''
                  : `<div class="card-corner bottom"><span>${escapeHtml(friend.cardRank)}</span>${tinyHeartSvg(10)}</div>`
              }
            </div>
            <span class="card-friend-caption">${escapeHtml(friend.name)}${count ? ` <b>${count}</b>` : ''}</span>
          </button>
        `;
      })
      .join('');

    playingCardsRow.querySelectorAll('.playing-card-btn[data-friend-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-friend-card');
        selectFriend(state.selectedFriend === id ? 'all' : id);
      });
    });
  }

  function renderHud() {
    const totalCount = state.data.friends.reduce((sum, f) => sum + f.items.length, 0);
    totalWishCounter.textContent = String(totalCount).padStart(8, '0');

    heroPillAll.classList.toggle('hidden', state.selectedFriend === 'all');
    renderNextBirthday();
  }

  function hoppingBunnyHtml() {
    return `
      <div class="hopping-bunny" aria-hidden="true">
        <svg viewBox="0 0 12 14" width="40" height="46" shape-rendering="crispEdges">
          <rect x="3" y="0" width="2" height="5" fill="#fff8ef"/>
          <rect x="7" y="0" width="2" height="5" fill="#fff8ef"/>
          <rect x="4" y="1" width="1" height="3" fill="#ffb3be"/>
          <rect x="8" y="1" width="1" height="3" fill="#ffb3be"/>
          <rect x="2" y="5" width="8" height="5" fill="#fff8ef"/>
          <rect x="4" y="7" width="1" height="1" fill="#2a1112"/>
          <rect x="7" y="7" width="1" height="1" fill="#2a1112"/>
          <rect x="5" y="8" width="2" height="1" fill="#ff8f9c"/>
          <rect x="1" y="10" width="10" height="3" fill="#fff8ef"/>
          <rect x="2" y="13" width="3" height="1" fill="#fff8ef"/>
          <rect x="7" y="13" width="3" height="1" fill="#fff8ef"/>
        </svg>
      </div>
    `;
  }

  function peekingCatsHtml() {
    return `
      <div class="peeking-cats-corner" aria-hidden="true">
        <div class="dither-pillar p1"></div>
        <div class="dither-pillar p2"></div>
        <div class="dither-pillar p3"></div>
        <svg viewBox="0 0 22 14" width="44" height="28" shape-rendering="crispEdges">
          <rect x="2" y="2" width="2" height="2" fill="#2a1112"/>
          <rect x="7" y="2" width="2" height="2" fill="#2a1112"/>
          <rect x="2" y="4" width="7" height="6" fill="#fff8ef"/>
          <rect x="3" y="6" width="1" height="1" fill="#2a1112"/>
          <rect x="6" y="6" width="1" height="1" fill="#2a1112"/>
          <rect x="5" y="1" width="2" height="2" fill="#ff6878"/>
          <rect x="12" y="3" width="2" height="2" fill="#2a1112"/>
          <rect x="17" y="3" width="2" height="2" fill="#2a1112"/>
          <rect x="12" y="5" width="7" height="6" fill="#38181a"/>
          <rect x="13" y="7" width="1" height="1" fill="#fff8ef"/>
          <rect x="16" y="7" width="1" height="1" fill="#fff8ef"/>
        </svg>
      </div>
    `;
  }

  function renderWishItemBox(friend, item) {
    const iconData = PIXEL_ICONS[item.icon] || PIXEL_ICONS.heart;
    const validLink = safeUrl(item.url);
    const hostname = validLink ? extractHost(validLink) : '';

    return `
      <article class="wish-dialogue-box" data-item-id="${escapeHtml(item.id)}">
        <div class="dialogue-dots" aria-hidden="true"><span></span><span></span><span></span></div>

        <div>
          <div class="wish-box-head">
            <div class="wish-title-group">
              <div class="wish-pixel-badge" title="${escapeHtml(iconData.label)}">
                ${iconData.svg}
              </div>
              <div>
                <h3 class="wish-title">${escapeHtml(item.title)}</h3>
                <div class="wish-badges">
                  ${item.tag ? `<span class="wish-tag-pill">${escapeHtml(item.tag)}</span>` : ''}
                  ${item.price ? `<span class="wish-price-pill">${escapeHtml(item.price)}</span>` : ''}
                </div>
              </div>
            </div>
          </div>
          ${item.note ? `<p class="wish-note">${escapeHtml(item.note)}</p>` : ''}
        </div>


        <div class="wish-box-footer">
          <div class="wish-link-group">
            ${
              validLink
                ? `
                  <a class="wish-link-btn" href="${escapeHtml(validLink)}" target="_blank" rel="noopener noreferrer" title="Open ${escapeHtml(hostname)}">
                    ${escapeHtml(hostname)} ↗
                  </a>
                  <button type="button" class="icon-action-btn copy-link-btn" data-url="${escapeHtml(validLink)}" title="Copy link" aria-label="Copy link">⧉</button>
                `
                : ''
            }
          </div>
          <div class="wish-action-btns">
            <button type="button" class="icon-action-btn edit-btn" data-friend="${escapeHtml(friend.id)}" data-id="${escapeHtml(item.id)}" title="Edit" aria-label="Edit wish">✎</button>
            <button type="button" class="icon-action-btn danger delete-btn" data-friend="${escapeHtml(friend.id)}" data-id="${escapeHtml(item.id)}" title="Delete" aria-label="Delete wish">✕</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderBoards() {
    const query = state.searchQuery.trim().toLowerCase();
    const visibleFriends =
      state.selectedFriend === 'all'
        ? state.data.friends
        : state.data.friends.filter((f) => f.id === state.selectedFriend);

    boardsContainer.innerHTML = visibleFriends
      .map((friend) => {
        const filteredItems = friend.items.filter((item) => {
          if (!query) return true;
          const haystack = `${friend.name} ${item.title} ${item.note} ${item.tag} ${item.url} ${item.price}`.toLowerCase();
          return haystack.includes(query);
        });

        const boxesHtml = filteredItems.length
          ? filteredItems.map((item) => renderWishItemBox(friend, item)).join('')
          : `<div class="empty-board-msg">${
              query
                ? `No wishes matching "${escapeHtml(state.searchQuery)}" in ${escapeHtml(friend.name)}'s list.`
                : `No wishes yet ♡`
            }</div>`;

        return `
          <section class="arcade-card friend-board-card ${daysUntilBirthday(friend.birthday) === 0 ? 'birthday-today' : ''}" id="board-${escapeHtml(friend.id)}">
            ${daysUntilBirthday(friend.birthday) === 0 ? birthdayPartyHtml() : ''}
            <div class="pixel-ribbon pixel-ribbon-left" aria-hidden="true"></div>
            <div class="pixel-ribbon pixel-ribbon-right" aria-hidden="true"></div>

            <div class="board-top-bar">
              <div class="board-name-row">
                <button type="button" class="board-avatar" data-edit-tagline="${escapeHtml(friend.id)}" title="Edit ${escapeHtml(friend.name)}'s profile" aria-label="Edit ${escapeHtml(friend.name)}'s profile">
                  ${renderAvatarSvg(getAvatar(friend), 64, { partyHat: isBirthdayToday(friend) })}
                </button>
                <div class="cursive-pill">${escapeHtml(friend.name)}</div>
              </div>
              <div class="board-tagline-row">
                ${birthdayChipHtml(friend)}
                ${friend.tagline ? `<p class="board-tagline">${escapeHtml(friend.tagline)}</p>` : ''}
                <button type="button" class="edit-tagline-btn" data-edit-tagline="${escapeHtml(friend.id)}" title="Edit profile" aria-label="Edit ${escapeHtml(friend.name)}'s profile">✎</button>
              </div>
            </div>

            <div class="wishes-grid">
              ${boxesHtml}
              <button type="button" class="add-wish-slot" data-quick-add="${escapeHtml(friend.id)}" title="Add a wish for ${escapeHtml(friend.name)}" aria-label="Add a wish for ${escapeHtml(friend.name)}">+</button>
            </div>

            ${peekingCatsHtml()}
            ${hoppingBunnyHtml()}
            <div class="dither-bottom" aria-hidden="true"></div>
          </section>
        `;
      })
      .join('');

    // Wire up dynamic board actions
    boardsContainer.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openAddWishModal(btn.getAttribute('data-quick-add'));
      });
    });

    boardsContainer.querySelectorAll('[data-edit-tagline]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openTaglineModal(btn.getAttribute('data-edit-tagline'));
      });
    });

    boardsContainer.querySelectorAll('.copy-link-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = btn.getAttribute('data-url');
        try {
          await navigator.clipboard.writeText(url);
          showToast('Link copied!');
        } catch {
          showToast('Copy failed — use Open Link');
        }
      });
    });

    boardsContainer.querySelectorAll('.edit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openEditWishModal(btn.dataset.friend, btn.dataset.id);
      });
    });

    boardsContainer.querySelectorAll('.delete-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteWishItem(btn.dataset.friend, btn.dataset.id);
      });
    });
  }

  function renderIconPicker() {
    iconPicker.innerHTML = Object.entries(PIXEL_ICONS)
      .map(([key, info]) => {
        const selected = state.selectedIcon === key;
        return `
          <button
            type="button"
            class="icon-choice ${selected ? 'selected' : ''}"
            data-icon="${key}"
            title="${escapeHtml(info.label)}"
            aria-label="${escapeHtml(info.label)}"
          >
            ${info.svg}
          </button>
        `;
      })
      .join('');

    iconPicker.querySelectorAll('.icon-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedIcon = btn.dataset.icon;
        renderIconPicker();
      });
    });
  }

  let introPlayed = false;
  function playIntroOnce() {
    if (introPlayed) return;
    introPlayed = true;
    document.body.classList.add('intro');
    setTimeout(() => document.body.classList.remove('intro'), 1600);
  }

  if (window.PassSound) {
    window.PassSound.mountToggle(document.getElementById('soundToggle'));
  }

  // Lets the mini games (game.js) use everyone's pixel avatars
  window.PassAvatars = {
    list() {
      if (!state.data) return [];
      return state.data.friends.map((friend) => {
        const partyHat = isBirthdayToday(friend);
        const svg = renderAvatarSvg(getAvatar(friend), 16, { partyHat });
        return {
          id: friend.id,
          name: friend.name,
          svg,
          // Standalone copy (xmlns + true pixel size) so it can be drawn on a canvas
          imageSvg: svg
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
            .replace('width="16" height="16"', `width="16" height="${partyHat ? 19 : 16}"`),
          partyHat,
        };
      });
    },
  };

  // Play the birthday jingle once, on the first click of the visit, if someone's birthday is today
  document.addEventListener(
    'pointerdown',
    () => {
      if (!state.data) return;
      if (state.data.friends.some((f) => daysUntilBirthday(f.birthday) === 0) && window.PassSound) {
        setTimeout(() => window.PassSound.play('birthday'), 250);
      }
    },
    { once: true }
  );

  function renderClub() {
    const club = state.data.clubName || 'PASS';
    heroTitleEl.textContent = state.data.heroTitle || 'OUR WISHLIST ARCADE';
    const names = state.data.friends.map((f) => f.name);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}` : names[0] || '';
    document.title = list ? `${club} — ${list}` : club;
  }

  function renderFriendSelects() {
    const keepWish = wishFriend.value;
    wishFriend.innerHTML = state.data.friends
      .map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.name)}</option>`)
      .join('');
    if (state.data.friends.some((f) => f.id === keepWish)) wishFriend.value = keepWish;
  }

  function renderAll() {
    if (!state.data) return;
    if (state.selectedFriend !== 'all' && !state.data.friends.some((f) => f.id === state.selectedFriend)) {
      state.selectedFriend = 'all';
    }
    renderClub();
    renderFriendSelects();
    renderPlayingCards();
    renderHud();
    renderBoards();
    playIntroOnce();
    document.dispatchEvent(new CustomEvent('pass:avatars'));
  }

  function selectFriend(friendId) {
    if (window.PassSound) window.PassSound.play('select');
    state.selectedFriend = friendId;
    renderAll();
  }

  // ---------------- Modals & CRUD ----------------
  function openAddWishModal(defaultFriendId) {
    if (window.PassSound) window.PassSound.play('click');
    wishModalTitle.textContent = 'Add a New Wish';
    editItemId.value = '';
    editOriginalFriendId.value = '';
    wishFriend.value =
      defaultFriendId && defaultFriendId !== 'all'
        ? defaultFriendId
        : state.selectedFriend !== 'all'
          ? state.selectedFriend
          : state.data.friends[0].id;
    wishTag.value = 'Need ASAP';
    wishUrl.value = '';
    wishTitle.value = '';
    wishPrice.value = '';
    wishNote.value = '';
    state.selectedIcon = 'heart';
    linkFetchHint.textContent = 'Paste any shopping, Pinterest, Instagram, or store link.';
    renderIconPicker();
    wishModal.classList.remove('hidden');
    wishTitle.focus();
  }

  function openEditWishModal(friendId, itemId) {
    const friend = state.data.friends.find((f) => f.id === friendId);
    const item = friend && friend.items.find((i) => i.id === itemId);
    if (!item) return;

    wishModalTitle.textContent = `Edit ${friend.name}'s Wish`;
    editItemId.value = item.id;
    editOriginalFriendId.value = friend.id;
    wishFriend.value = friend.id;
    wishTag.value = item.tag || 'Need ASAP';
    wishUrl.value = item.url || '';
    wishTitle.value = item.title || '';
    wishPrice.value = item.price || '';
    wishNote.value = item.note || '';
    state.selectedIcon = item.icon || 'heart';
    linkFetchHint.textContent = 'Update link or details below.';
    renderIconPicker();
    wishModal.classList.remove('hidden');
  }

  function closeWishModal() {
    wishModal.classList.add('hidden');
  }

  function openTaglineModal(friendId) {
    const friend = state.data.friends.find((f) => f.id === friendId);
    if (!friend) return;
    taglineFriendId.value = friendId;
    taglineInput.value = friend.tagline || '';
    profileName.value = friend.name || '';
    profileRank.value = friend.cardRank || 'A';
    document.getElementById('taglineModalTitle').textContent = `${friend.name}'s Profile`;
    draftAvatar = getAvatar(friend);
    activeAvatarTab = 'skin';
    const [mm, dd] = (friend.birthday || '').split('-');
    birthdayMonth.value = mm || '';
    fillBirthdayDays(dd || '');
    renderAvatarBuilder();
    taglineModal.classList.remove('hidden');
  }

  function fillBirthdayDays(selected) {
    const month = Number(birthdayMonth.value);
    const max = month ? [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] : 31;
    const keep = selected !== undefined ? selected : birthdayDay.value;
    let html = '<option value="">Day</option>';
    for (let d = 1; d <= max; d++) {
      const v = String(d).padStart(2, '0');
      html += `<option value="${v}">${d}</option>`;
    }
    birthdayDay.innerHTML = html;
    birthdayDay.value = keep && Number(keep) <= max ? keep : '';
  }

  let activeAvatarTab = 'skin';

  function renderAvatarBuilder() {
    avatarPreview.innerHTML = renderAvatarSvg(draftAvatar, 112);

    const tabs = AVATAR_TAB_ORDER.map((part) => {
      const active = part === activeAvatarTab;
      return `<button type="button" class="avatar-tab ${active ? 'active' : ''}" data-tab="${part}" role="tab" aria-selected="${active}">${AVATAR_PART_LABELS[part]}</button>`;
    }).join('');

    const part = activeAvatarTab;
    const choices = Object.entries(AVATAR_PALETTE[part])
      .map(([key, val]) => {
        const selected = draftAvatar[part] === key;
        const name = COLOR_PARTS.has(part) ? key : val;
        const common = `data-part="${part}" data-value="${key}" title="${escapeHtml(name)}" aria-label="${AVATAR_PART_LABELS[part]}: ${escapeHtml(name)}" aria-pressed="${selected}"`;
        if (COLOR_PARTS.has(part)) {
          return `<button type="button" class="swatch ${selected ? 'selected' : ''}" ${common} style="--swatch:${val}"></button>`;
        }
        // Picture button: the avatar as it would look with this option
        return `<button type="button" class="avatar-thumb ${selected ? 'selected' : ''}" ${common}>${renderAvatarSvg({ ...draftAvatar, [part]: key }, 44, { crop: THUMB_CROPS[part] || null })}</button>`;
      })
      .join('');

    avatarOptions.innerHTML = `
      <div class="avatar-tabs" role="tablist">${tabs}</div>
      <div class="avatar-choices ${COLOR_PARTS.has(part) ? 'is-colors' : 'is-pictures'}">${choices}</div>
      <button type="button" class="mini-pixel-btn avatar-shuffle" data-shuffle title="Random look">🎲 Shuffle</button>`;

    // On phones the tabs are one swipeable row: keep the selected tab in view
    const tabsEl = avatarOptions.querySelector('.avatar-tabs');
    const activeEl = tabsEl.querySelector('.avatar-tab.active');
    if (tabsEl.scrollWidth > tabsEl.clientWidth && activeEl) {
      tabsEl.scrollLeft = activeEl.offsetLeft - (tabsEl.clientWidth - activeEl.offsetWidth) / 2;
    }
  }

  avatarOptions.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      activeAvatarTab = tab.dataset.tab;
      renderAvatarBuilder();
      if (window.PassSound) window.PassSound.play('click');
      return;
    }
    if (e.target.closest('[data-shuffle]')) {
      const pick = (obj) => {
        const keys = Object.keys(obj);
        return keys[Math.floor(Math.random() * keys.length)];
      };
      const next = {};
      for (const key of Object.keys(AVATAR_PALETTE)) next[key] = pick(AVATAR_PALETTE[key]);
      draftAvatar = next;
      renderAvatarBuilder();
      if (window.PassSound) window.PassSound.play('select');
      return;
    }
    const btn = e.target.closest('[data-part]');
    if (!btn) return;
    draftAvatar = { ...draftAvatar, [btn.dataset.part]: btn.dataset.value };
    renderAvatarBuilder();
    if (window.PassSound) window.PassSound.play('click');
  });

  birthdayMonth.addEventListener('change', () => fillBirthdayDays());

  function closeTaglineModal() {
    taglineModal.classList.add('hidden');
  }

  async function saveWishForm(e) {
    e.preventDefault();
    const targetFriendId = wishFriend.value;
    const originalFriendId = editOriginalFriendId.value;
    const itemId = editItemId.value;
    const title = wishTitle.value.trim();
    const rawUrl = wishUrl.value.trim();

    if (!title) {
      showToast('Please enter a wish title');
      return;
    }

    const normalizedUrl = rawUrl ? safeUrl(rawUrl) : '';
    if (rawUrl && !normalizedUrl) {
      showToast('Please enter a valid http/https link');
      return;
    }

    const payload = {
      title,
      url: normalizedUrl,
      price: wishPrice.value.trim(),
      tag: wishTag.value,
      icon: state.selectedIcon,
      note: wishNote.value.trim(),
    };

    if (!itemId) {
      // Create new wish
      if (state.backendAvailable) {
        try {
          const res = await fetch(`/api/wishlists/${targetFriendId}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Could not save wish');
          }
          const created = await res.json();
          const friend = state.data.friends.find((f) => f.id === targetFriendId);
          friend.items.unshift(created);
        } catch (err) {
          showToast(err.message);
          return;
        }
      } else {
        const friend = state.data.friends.find((f) => f.id === targetFriendId);
        friend.items.unshift({
          id: `w-${targetFriendId}-${Date.now()}`,
          ...payload,
          claimedBy: '',
          fulfilled: false,
          createdAt: new Date().toISOString(),
        });
      }
      showToast('Wish added!');
      if (window.PassSound) window.PassSound.play('add');
    } else if (originalFriendId === targetFriendId) {
      // Edit in same friend board
      if (state.backendAvailable) {
        try {
          const res = await fetch(`/api/wishlists/${targetFriendId}/items/${itemId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Could not update wish');
          }
          const updated = await res.json();
          const friend = state.data.friends.find((f) => f.id === targetFriendId);
          const idx = friend.items.findIndex((i) => i.id === itemId);
          if (idx !== -1) friend.items[idx] = updated;
        } catch (err) {
          showToast(err.message);
          return;
        }
      } else {
        const friend = state.data.friends.find((f) => f.id === targetFriendId);
        const item = friend.items.find((i) => i.id === itemId);
        if (item) Object.assign(item, payload);
      }
      showToast('Wish updated!');
      if (window.PassSound) window.PassSound.play('add');
    } else {
      // Moved wish to another friend
      const oldFriend = state.data.friends.find((f) => f.id === originalFriendId);
      const oldItem = oldFriend.items.find((i) => i.id === itemId);
      const movedPayload = {
        ...payload,
        claimedBy: oldItem ? oldItem.claimedBy : '',
        fulfilled: oldItem ? oldItem.fulfilled : false,
      };
      if (state.backendAvailable) {
        await fetch(`/api/wishlists/${originalFriendId}/items/${itemId}`, { method: 'DELETE' });
        const res = await fetch(`/api/wishlists/${targetFriendId}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(movedPayload),
        });
        const created = await res.json();
        oldFriend.items = oldFriend.items.filter((i) => i.id !== itemId);
        state.data.friends.find((f) => f.id === targetFriendId).items.unshift(created);
      } else {
        oldFriend.items = oldFriend.items.filter((i) => i.id !== itemId);
        state.data.friends
          .find((f) => f.id === targetFriendId)
          .items.unshift({
            id: itemId,
            ...movedPayload,
            createdAt: new Date().toISOString(),
          });
      }
      showToast('Wish moved & updated!');
      if (window.PassSound) window.PassSound.play('add');
    }

    saveLocalData(state.data);
    closeWishModal();
    renderAll();
  }

  async function deleteWishItem(friendId, itemId) {
    const friend = state.data.friends.find((f) => f.id === friendId);
    const item = friend && friend.items.find((i) => i.id === itemId);
    if (!item) return;

    if (!window.confirm(`Remove "${item.title}" from ${friend.name}'s wishlist?`)) {
      return;
    }

    if (state.backendAvailable) {
      try {
        const res = await fetch(`/api/wishlists/${friendId}/items/${itemId}`, {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error('Delete failed');
      } catch {
        showToast('Could not delete wish');
        return;
      }
    }

    friend.items = friend.items.filter((i) => i.id !== itemId);
    saveLocalData(state.data);
    renderAll();
    showToast('Wish removed');
    if (window.PassSound) window.PassSound.play('delete');
  }

  async function saveTaglineForm(e) {
    e.preventDefault();
    const friend = state.data.friends.find((f) => f.id === taglineFriendId.value);
    if (!friend) return;
    const name = profileName.value.trim();
    if (!name) {
      showToast('Please enter a name');
      return;
    }
    const profile = {
      name,
      cardRank: profileRank.value,
      tagline: taglineInput.value.trim(),
      birthday: birthdayMonth.value && birthdayDay.value ? `${birthdayMonth.value}-${birthdayDay.value}` : '',
      avatar: { ...draftAvatar },
    };

    if (state.backendAvailable) {
      try {
        const res = await fetch(`/api/friends/${friend.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profile),
        });
        const saved = await res.json();
        if (!res.ok) throw new Error(saved.error || 'Could not save profile');
      } catch (err) {
        showToast(err.message);
        return;
      }
    }

    Object.assign(friend, profile);
    saveLocalData(state.data);
    closeTaglineModal();
    renderAll();
    showToast(`${friend.name}'s profile saved!`);
    if (window.PassSound) window.PassSound.play('add');
  }


  // Quietly pick up changes made by friends when coming back to the tab
  async function refreshFromServer() {
    try {
      const res = await fetch('/api/wishlists', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (JSON.stringify(data) === JSON.stringify(state.data)) return;
      state.data = data;
      saveLocalData(data);
      renderAll();
    } catch {
      // Offline; keep what we have
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.backendAvailable) refreshFromServer();
  });

  async function handleFetchLinkTitle() {
    const raw = wishUrl.value.trim();
    const normalized = safeUrl(raw);
    if (!normalized) {
      linkFetchHint.textContent = 'Enter a valid http:// or https:// URL first.';
      return;
    }
    if (!state.backendAvailable) {
      linkFetchHint.textContent = `Ready to save link (${extractHost(normalized)})`;
      return;
    }
    fetchTitleBtn.disabled = true;
    fetchTitleBtn.textContent = '...';
    linkFetchHint.textContent = 'Reading page title...';
    try {
      const res = await fetch('/api/preview-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Could not preview link');
      wishUrl.value = result.url || normalized;
      if (result.title && !wishTitle.value.trim()) {
        wishTitle.value = result.title;
        linkFetchHint.textContent = `Auto-filled from ${result.hostname}!`;
      } else if (result.title) {
        linkFetchHint.textContent = `Found title: "${result.title}"`;
      } else {
        linkFetchHint.textContent = `Link verified (${result.hostname}), type your title below.`;
      }
    } catch (err) {
      linkFetchHint.textContent = `Could not auto-read (${err.message}). You can still save the link!`;
    } finally {
      fetchTitleBtn.disabled = false;
      fetchTitleBtn.textContent = 'Auto-fill';
    }
  }

  // Event Listeners
  heroPillAll.addEventListener('click', () => {
    selectFriend('all');
  });

  document.getElementById('openAddModalBtn').addEventListener('click', () => openAddWishModal());
  document.getElementById('closeWishModalBtn').addEventListener('click', closeWishModal);
  document.getElementById('cancelWishBtn').addEventListener('click', closeWishModal);
  wishForm.addEventListener('submit', saveWishForm);
  fetchTitleBtn.addEventListener('click', handleFetchLinkTitle);


  document.getElementById('closeTaglineModalBtn').addEventListener('click', closeTaglineModal);
  document.getElementById('cancelTaglineBtn').addEventListener('click', closeTaglineModal);
  taglineForm.addEventListener('submit', saveTaglineForm);

  // Close modals on backdrop click or Escape
  [wishModal, taglineModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add('hidden');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      wishModal.classList.add('hidden');
      taglineModal.classList.add('hidden');
    }
  });

  loadInitialData();
})();
