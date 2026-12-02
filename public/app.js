(() => {
  const LOCAL_STORAGE_KEY = 'our_wishlist_club_data_v1';

  const FALLBACK_DATA = {
    clubName: 'PASS',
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
  const storageStatus = document.getElementById('storageStatus');
  const heroPillAll = document.getElementById('heroPillAll');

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

  // Claim Modal Elements
  const claimModal = document.getElementById('claimModal');
  const claimForm = document.getElementById('claimForm');
  const claimFriendId = document.getElementById('claimFriendId');
  const claimItemId = document.getElementById('claimItemId');
  const claimItemPreview = document.getElementById('claimItemPreview');
  const claimedBySelect = document.getElementById('claimedBySelect');
  const fulfilledCheckbox = document.getElementById('fulfilledCheckbox');

  // Tagline Modal Elements
  const taglineModal = document.getElementById('taglineModal');
  const taglineForm = document.getElementById('taglineForm');
  const taglineFriendId = document.getElementById('taglineFriendId');
  const taglineInput = document.getElementById('taglineInput');

  const exportBtn = document.getElementById('exportBtn');
  const importInput = document.getElementById('importInput');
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
      storageStatus.textContent = 'Synced to server (data/wishlists.json)';
    } catch {
      state.backendAvailable = false;
      state.data = loadLocalData();
      storageStatus.textContent = 'Offline browser mode (saved in localStorage)';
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

  function buildPlayingCardCenter(friend) {
    if (friend.id === 'ammu') {
      return tinyHeartSvg(30);
    }
    if (friend.id === 'sejal') {
      return `
        <div class="lucky-inner-frame">
          <span class="lucky-word">LUCKY</span>
          ${tinyHeartSvg(24)}
          <span class="lucky-word">YOU</span>
        </div>
      `;
    }
    if (friend.id === 'seli') {
      return `<div class="pips-grid-8">${Array(8).fill(tinyHeartSvg(12)).join('')}</div>`;
    }
    return `<div class="pips-grid-4">${Array(4).fill(tinyHeartSvg(15)).join('')}</div>`;
  }

  function renderPlayingCards() {
    const friends = state.data.friends;
    playingCardsRow.innerHTML = friends
      .map((friend) => {
        const isSelected = state.selectedFriend === friend.id;
        const count = friend.items.length;
        const isLucky = friend.id === 'sejal';
        return `
          <button
            type="button"
            class="playing-card-btn ${isSelected ? 'selected' : ''}"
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

    playingCardsRow.querySelectorAll('.playing-card-btn').forEach((btn) => {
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
    const claimText = item.fulfilled
      ? `Gifted${item.claimedBy ? ` by ${item.claimedBy}` : ''}!`
      : item.claimedBy
        ? `Claimed by ${item.claimedBy}`
        : '';

    return `
      <article class="wish-dialogue-box ${item.fulfilled ? 'fulfilled' : ''}" data-item-id="${escapeHtml(item.id)}">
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

        ${claimText ? `<div class="wish-claim-banner">♥ ${escapeHtml(claimText)}</div>` : ''}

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
            <button type="button" class="icon-action-btn claim-btn" data-friend="${escapeHtml(friend.id)}" data-id="${escapeHtml(item.id)}" title="Claim or mark gifted" aria-label="Claim or mark gifted">${item.claimedBy || item.fulfilled ? '♥' : '♡'}</button>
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
          <section class="arcade-card friend-board-card" id="board-${escapeHtml(friend.id)}">
            <div class="pixel-ribbon pixel-ribbon-left" aria-hidden="true"></div>
            <div class="pixel-ribbon pixel-ribbon-right" aria-hidden="true"></div>

            <div class="board-top-bar">
              <div class="cursive-pill">${escapeHtml(friend.name)}</div>
              <div class="board-tagline-row">
                ${friend.tagline ? `<p class="board-tagline">${escapeHtml(friend.tagline)}</p>` : ''}
                <button type="button" class="edit-tagline-btn" data-edit-tagline="${escapeHtml(friend.id)}" title="Edit note" aria-label="Edit ${escapeHtml(friend.name)}'s note">✎</button>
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

    boardsContainer.querySelectorAll('.claim-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openClaimModal(btn.dataset.friend, btn.dataset.id);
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

  function renderAll() {
    if (!state.data) return;
    renderPlayingCards();
    renderHud();
    renderBoards();
    playIntroOnce();
  }

  function selectFriend(friendId) {
    state.selectedFriend = friendId;
    renderAll();
  }

  // ---------------- Modals & CRUD ----------------
  function openAddWishModal(defaultFriendId) {
    wishModalTitle.textContent = 'Add a New Wish';
    editItemId.value = '';
    editOriginalFriendId.value = '';
    wishFriend.value =
      defaultFriendId && defaultFriendId !== 'all'
        ? defaultFriendId
        : state.selectedFriend !== 'all'
          ? state.selectedFriend
          : 'ammu';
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

  function openClaimModal(friendId, itemId) {
    const friend = state.data.friends.find((f) => f.id === friendId);
    const item = friend && friend.items.find((i) => i.id === itemId);
    if (!item) return;

    claimFriendId.value = friendId;
    claimItemId.value = itemId;
    claimItemPreview.textContent = `${friend.name}: ${item.title}`;
    claimedBySelect.value = item.claimedBy || '';
    fulfilledCheckbox.checked = Boolean(item.fulfilled);
    claimModal.classList.remove('hidden');
  }

  function closeClaimModal() {
    claimModal.classList.add('hidden');
  }

  function openTaglineModal(friendId) {
    const friend = state.data.friends.find((f) => f.id === friendId);
    if (!friend) return;
    taglineFriendId.value = friendId;
    taglineInput.value = friend.tagline || '';
    taglineModal.classList.remove('hidden');
    taglineInput.focus();
  }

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
  }

  async function saveClaimForm(e) {
    e.preventDefault();
    const friendId = claimFriendId.value;
    const itemId = claimItemId.value;
    const claimedBy = claimedBySelect.value;
    const fulfilled = fulfilledCheckbox.checked;

    const friend = state.data.friends.find((f) => f.id === friendId);
    const item = friend && friend.items.find((i) => i.id === itemId);
    if (!item) return;

    if (state.backendAvailable) {
      try {
        const res = await fetch(`/api/wishlists/${friendId}/items/${itemId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ claimedBy, fulfilled }),
        });
        if (!res.ok) throw new Error('Could not update gift status');
        const updated = await res.json();
        Object.assign(item, updated);
      } catch (err) {
        showToast(err.message);
        return;
      }
    } else {
      item.claimedBy = claimedBy;
      item.fulfilled = fulfilled;
    }

    saveLocalData(state.data);
    closeClaimModal();
    renderAll();
    showToast('Gift status updated!');
  }

  async function saveTaglineForm(e) {
    e.preventDefault();
    const friendId = taglineFriendId.value;
    const tagline = taglineInput.value.trim();
    const friend = state.data.friends.find((f) => f.id === friendId);
    if (!friend) return;

    if (state.backendAvailable) {
      try {
        const res = await fetch(`/api/friends/${friendId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tagline }),
        });
        if (!res.ok) throw new Error('Could not update note');
      } catch (err) {
        showToast(err.message);
        return;
      }
    }

    friend.tagline = tagline;
    saveLocalData(state.data);
    closeTaglineModal();
    renderAll();
    showToast(`${friend.name}'s note saved!`);
  }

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

  document.getElementById('closeClaimModalBtn').addEventListener('click', closeClaimModal);
  document.getElementById('cancelClaimBtn').addEventListener('click', closeClaimModal);
  claimForm.addEventListener('submit', saveClaimForm);

  document.getElementById('closeTaglineModalBtn').addEventListener('click', closeTaglineModal);
  document.getElementById('cancelTaglineBtn').addEventListener('click', closeTaglineModal);
  taglineForm.addEventListener('submit', saveTaglineForm);

  // Close modals on backdrop click or Escape
  [wishModal, claimModal, taglineModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add('hidden');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      wishModal.classList.add('hidden');
      claimModal.classList.add('hidden');
      taglineModal.classList.add('hidden');
    }
  });

  // Export & Import JSON backups
  exportBtn.addEventListener('click', () => {
    if (state.backendAvailable) {
      window.location.href = '/api/export';
      return;
    }
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'our-wishlist-club.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  importInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (state.backendAvailable) {
        const res = await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Invalid backup file');
        }
        state.data = await res.json();
      } else {
        if (!parsed || !Array.isArray(parsed.friends)) throw new Error('Invalid backup file');
        state.data = parsed;
      }
      saveLocalData(state.data);
      renderAll();
      showToast('Wishlists restored!');
    } catch (err) {
      showToast(err.message || 'Could not import JSON');
    } finally {
      importInput.value = '';
    }
  });

  loadInitialData();
})();
