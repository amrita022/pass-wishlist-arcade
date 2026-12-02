const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dns = require('node:dns').promises;
const net = require('node:net');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'wishlists.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const DEFAULT_DATA = {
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

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf8');
  }
}

function readData() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.friends)) {
      return structuredClone(DEFAULT_DATA);
    }
    return parsed;
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

function writeData(data) {
  ensureDataFile();
  const tmpFile = path.join(DATA_DIR, `wishlists.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req, maxBytes = 512 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  return (
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80') ||
    lower.startsWith('::ffff:127.') ||
    lower.startsWith('::ffff:10.') ||
    lower.startsWith('::ffff:192.168.')
  );
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchLinkTitle(rawUrl) {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) {
    throw new Error('Please enter a valid http/https link.');
  }
  const parsed = new URL(normalized);
  if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.local')) {
    throw new Error('Local addresses cannot be previewed.');
  }
  const resolved = await dns.lookup(parsed.hostname, { all: true });
  if (!resolved.length || resolved.some((entry) => isPrivateIp(entry.address))) {
    throw new Error('Private network addresses cannot be previewed.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(normalized, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'WishlistClubLinkPreview/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const html = (await response.text()).slice(0, 120000);
    const ogMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const rawTitle = (ogMatch && ogMatch[1]) || (titleMatch && titleMatch[1]) || '';
    const title = decodeHtmlEntities(rawTitle).slice(0, 120);
    return { url: normalized, hostname: parsed.hostname.replace(/^www\./, ''), title };
  } finally {
    clearTimeout(timer);
  }
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const VALID_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'LUCKY'];
const MAX_FRIENDS = 12;

function makeFriendId(name) {
  const slug = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20);
  return `${slug || 'friend'}-${crypto.randomBytes(3).toString('hex')}`;
}

// ---------------- Live updates (Server-Sent Events) ----------------
const sseClients = new Set();
let dataVersion = Date.now();

function broadcastUpdate() {
  dataVersion = Date.now();
  const payload = `event: update\ndata: ${JSON.stringify({ version: dataVersion })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Watch the data file too, so changes written by another server process (or by hand) also go live.
let watchDebounce = null;
function watchDataFile() {
  fs.watchFile(DATA_FILE, { interval: 500 }, (curr, prev) => {
    if (curr.mtimeMs === prev.mtimeMs) return;
    clearTimeout(watchDebounce);
    watchDebounce = setTimeout(broadcastUpdate, 80);
  });
}

function isValidBirthday(value) {
  const m = /^(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const month = Number(m[1]);
  const day = Number(m[2]);
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return day <= daysInMonth;
}

// Allowed avatar options; keep in sync with AVATAR_OPTIONS in public/app.js
const AVATAR_OPTIONS = {
  skin: ['porcelain', 'peach', 'tan', 'brown', 'deep'],
  hair: ['black', 'brown', 'auburn', 'blonde', 'pink'],
  hairStyle: ['long', 'bob', 'bun', 'curly'],
  top: ['cream', 'pink', 'black', 'green', 'blue'],
  accessory: ['none', 'bow', 'glasses', 'headphones', 'star'],
};

function sanitizeAvatar(input) {
  const out = {};
  for (const [key, allowed] of Object.entries(AVATAR_OPTIONS)) {
    out[key] = allowed.includes(input[key]) ? input[key] : allowed[0];
  }
  return out;
}

const VALID_ICONS = new Set([
  'heart',
  'lipgloss',
  'bag',
  'dress',
  'sneakers',
  'headphones',
  'camera',
  'book',
  'plush',
  'coffee',
  'ring',
  'sparkle',
]);

async function handleApi(req, res, pathname) {
  // GET /api/wishlists
  if (req.method === 'GET' && pathname === '/api/wishlists') {
    const data = readData();
    return sendJson(res, 200, data);
  }

  // POST /api/preview-link
  if (req.method === 'POST' && pathname === '/api/preview-link') {
    try {
      const body = await readBody(req);
      const preview = await fetchLinkTitle(body.url);
      return sendJson(res, 200, preview);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Could not fetch link title.' });
    }
  }

  // GET /api/export
  if (req.method === 'GET' && pathname === '/api/export') {
    const data = readData();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="our-wishlist-club.json"',
    });
    return res.end(JSON.stringify(data, null, 2));
  }

  // POST /api/import
  if (req.method === 'POST' && pathname === '/api/import') {
    try {
      const body = await readBody(req, 1024 * 1024);
      if (!body || !Array.isArray(body.friends) || body.friends.length < 1 || body.friends.length > MAX_FRIENDS) {
        return sendJson(res, 400, { error: 'Invalid wishlist backup format.' });
      }
      const seen = new Set();
      for (const f of body.friends) {
        if (!f || typeof f.id !== 'string' || !/^[a-z0-9-]+$/.test(f.id) || seen.has(f.id) || !Array.isArray(f.items)) {
          return sendJson(res, 400, { error: 'Invalid friend entry in backup.' });
        }
        seen.add(f.id);
      }
      writeData(body);
      return sendJson(res, 200, body);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Failed to import backup.' });
    }
  }

  // GET /api/events  (live updates)
  if (req.method === 'GET' && pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
    });
    res.write(`event: hello\ndata: ${JSON.stringify({ version: dataVersion })}\n\n`);
    sseClients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(ping);
      sseClients.delete(res);
    });
    return undefined;
  }

  // PATCH /api/club  (group name + hero title)
  if (req.method === 'PATCH' && pathname === '/api/club') {
    try {
      const body = await readBody(req);
      const data = readData();
      if (typeof body.clubName === 'string') data.clubName = sanitizeText(body.clubName, 40) || 'PASS';
      if (typeof body.heroTitle === 'string') data.heroTitle = sanitizeText(body.heroTitle, 48) || 'OUR WISHLIST ARCADE';
      writeData(data);
      return sendJson(res, 200, { clubName: data.clubName, heroTitle: data.heroTitle });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/friends  (add a friend)
  if (req.method === 'POST' && pathname === '/api/friends') {
    try {
      const body = await readBody(req);
      const name = sanitizeText(body.name, 24);
      if (!name) return sendJson(res, 400, { error: 'Name is required' });
      const data = readData();
      if (data.friends.length >= MAX_FRIENDS) {
        return sendJson(res, 400, { error: `You can have up to ${MAX_FRIENDS} friends` });
      }
      const friend = {
        id: makeFriendId(name),
        name,
        cardRank: VALID_RANKS.includes(body.cardRank) ? body.cardRank : 'A',
        tagline: '',
        birthday: '',
        avatar: body.avatar && typeof body.avatar === 'object' ? sanitizeAvatar(body.avatar) : undefined,
        items: [],
      };
      if (!friend.avatar) delete friend.avatar;
      data.friends.push(friend);
      writeData(data);
      return sendJson(res, 201, friend);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // DELETE /api/friends/:friendId
  const friendDeleteMatch = pathname.match(/^\/api\/friends\/([a-z0-9-]+)$/);
  if (req.method === 'DELETE' && friendDeleteMatch) {
    const data = readData();
    const idx = data.friends.findIndex((f) => f.id === friendDeleteMatch[1]);
    if (idx === -1) return sendJson(res, 404, { error: 'Friend not found' });
    if (data.friends.length <= 1) return sendJson(res, 400, { error: 'Keep at least one friend' });
    data.friends.splice(idx, 1);
    writeData(data);
    return sendJson(res, 200, { ok: true });
  }

  // PATCH /api/friends/:friendId
  const friendMatch = pathname.match(/^\/api\/friends\/([a-z0-9-]+)$/);
  if (req.method === 'PATCH' && friendMatch) {
    try {
      const friendId = friendMatch[1];
      const body = await readBody(req);
      const data = readData();
      const friend = data.friends.find((f) => f.id === friendId);
      if (!friend) return sendJson(res, 404, { error: 'Friend not found' });

      if (typeof body.name === 'string') {
        const name = sanitizeText(body.name, 24);
        if (!name) return sendJson(res, 400, { error: 'Name is required' });
        friend.name = name;
      }
      if (typeof body.cardRank === 'string' && VALID_RANKS.includes(body.cardRank)) {
        friend.cardRank = body.cardRank;
      }
      if (typeof body.tagline === 'string') {
        friend.tagline = sanitizeText(body.tagline, 120);
      }
      if (typeof body.birthday === 'string') {
        const bday = body.birthday.trim();
        if (bday === '') {
          friend.birthday = '';
        } else if (isValidBirthday(bday)) {
          friend.birthday = bday;
        } else {
          return sendJson(res, 400, { error: 'Birthday must be MM-DD' });
        }
      }
      if (body.avatar && typeof body.avatar === 'object') {
        friend.avatar = sanitizeAvatar(body.avatar);
      }
      writeData(data);
      return sendJson(res, 200, friend);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/wishlists/:friendId/items
  const itemsCollectionMatch = pathname.match(/^\/api\/wishlists\/([a-z0-9-]+)\/items$/);
  if (req.method === 'POST' && itemsCollectionMatch) {
    try {
      const friendId = itemsCollectionMatch[1];
      const body = await readBody(req);
      const data = readData();
      const friend = data.friends.find((f) => f.id === friendId);
      if (!friend) return sendJson(res, 404, { error: 'Friend not found' });

      const title = sanitizeText(body.title, 120);
      if (!title) {
        return sendJson(res, 400, { error: 'Wish title is required.' });
      }

      const normalizedUrl = normalizeUrl(body.url || '');
      if (normalizedUrl === null) {
        return sendJson(res, 400, { error: 'Link must start with http:// or https://.' });
      }

      const icon = VALID_ICONS.has(body.icon) ? body.icon : 'heart';
      const newItem = {
        id: `w-${friendId}-${crypto.randomUUID().slice(0, 8)}`,
        title,
        url: normalizedUrl,
        price: sanitizeText(body.price, 24),
        tag: sanitizeText(body.tag, 28) || 'Wish',
        icon,
        note: sanitizeText(body.note, 220),
        claimedBy: sanitizeText(body.claimedBy, 32),
        fulfilled: Boolean(body.fulfilled),
        createdAt: new Date().toISOString(),
      };

      friend.items.unshift(newItem);
      writeData(data);
      return sendJson(res, 201, newItem);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // PATCH / DELETE /api/wishlists/:friendId/items/:itemId
  const itemMatch = pathname.match(/^\/api\/wishlists\/([a-z0-9-]+)\/items\/([a-zA-Z0-9_-]+)$/);
  if (itemMatch && (req.method === 'PATCH' || req.method === 'DELETE')) {
    const [, friendId, itemId] = itemMatch;
    const data = readData();
    const friend = data.friends.find((f) => f.id === friendId);
    if (!friend) return sendJson(res, 404, { error: 'Friend not found' });

    const index = friend.items.findIndex((item) => item.id === itemId);
    if (index === -1) return sendJson(res, 404, { error: 'Wish item not found' });

    if (req.method === 'DELETE') {
      const [removed] = friend.items.splice(index, 1);
      writeData(data);
      return sendJson(res, 200, { deleted: removed.id });
    }

    try {
      const body = await readBody(req);
      const item = friend.items[index];

      if (typeof body.title === 'string') {
        const title = sanitizeText(body.title, 120);
        if (!title) return sendJson(res, 400, { error: 'Wish title cannot be empty.' });
        item.title = title;
      }
      if (typeof body.url === 'string') {
        const normalizedUrl = normalizeUrl(body.url);
        if (normalizedUrl === null) {
          return sendJson(res, 400, { error: 'Link must start with http:// or https://.' });
        }
        item.url = normalizedUrl;
      }
      if (typeof body.price === 'string') item.price = sanitizeText(body.price, 24);
      if (typeof body.tag === 'string') item.tag = sanitizeText(body.tag, 28) || 'Wish';
      if (typeof body.icon === 'string' && VALID_ICONS.has(body.icon)) item.icon = body.icon;
      if (typeof body.note === 'string') item.note = sanitizeText(body.note, 220);
      if (typeof body.claimedBy === 'string') item.claimedBy = sanitizeText(body.claimedBy, 32);
      if (typeof body.fulfilled === 'boolean') item.fulfilled = body.fulfilled;

      writeData(data);
      return sendJson(res, 200, item);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

function serveStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.resolve(PUBLIC_DIR, `.${safePath}`);
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  if (pathname.startsWith('/api/')) {
    return handleApi(req, res, pathname);
  }
  return serveStatic(res, pathname);
});

ensureDataFile();
watchDataFile();
server.listen(PORT, () => {
  console.log(`PASS running at http://localhost:${PORT}`);
});
