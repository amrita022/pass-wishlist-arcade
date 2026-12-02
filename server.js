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

// ---------------- Storage ----------------
// With MONGODB_URI set (Vercel, or locally via .env) data lives in MongoDB:
//   friends  collection: one document per friend, _id = friend id, wishes in `items`
//   settings collection: { _id: 'club', clubName, heroTitle }
// Without it, data lives in data/wishlists.json (local development only; Vercel's disk is read-only).
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
  // No .env file: rely on real environment variables
}

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'pass';
const IS_READ_ONLY_HOST = Boolean(process.env.VERCEL) && !MONGODB_URI;

function validData(parsed) {
  return parsed && Array.isArray(parsed.friends) ? parsed : null;
}

// The data file bundled with the code (also the starting data for a fresh database)
function readBundledFile() {
  try {
    return validData(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
  } catch {
    return null;
  }
}

// ---- File storage (local only) ----
function writeFileData(data) {
  if (IS_READ_ONLY_HOST) {
    throw new Error("Saving isn't set up on this host yet: add MONGODB_URI in Vercel → Settings → Environment Variables");
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = path.join(DATA_DIR, `wishlists.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

const fileStore = {
  async getAll() {
    return readBundledFile() || structuredClone(DEFAULT_DATA);
  },
  async updateFriend(friendId, fields) {
    const data = await this.getAll();
    const friend = data.friends.find((f) => f.id === friendId);
    if (!friend) return null;
    Object.assign(friend, fields);
    writeFileData(data);
    return friend;
  },
  async addItem(friendId, item) {
    const data = await this.getAll();
    const friend = data.friends.find((f) => f.id === friendId);
    if (!friend) return false;
    friend.items.unshift(item);
    writeFileData(data);
    return true;
  },
  async updateItem(friendId, itemId, fields) {
    const data = await this.getAll();
    const friend = data.friends.find((f) => f.id === friendId);
    const item = friend && friend.items.find((i) => i.id === itemId);
    if (!item) return null;
    Object.assign(item, fields);
    writeFileData(data);
    return item;
  },
  async deleteItem(friendId, itemId) {
    const data = await this.getAll();
    const friend = data.friends.find((f) => f.id === friendId);
    const index = friend ? friend.items.findIndex((i) => i.id === itemId) : -1;
    if (index === -1) return false;
    friend.items.splice(index, 1);
    writeFileData(data);
    return true;
  },
  async replaceAll(data) {
    writeFileData(data);
  },
};

// ---- MongoDB storage ----
let mongoDbPromise = null; // reused across requests (and warm serverless invocations)

function getMongoDb() {
  if (!mongoDbPromise) {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
    mongoDbPromise = client
      .connect()
      .then(async (connected) => {
        const db = connected.db(MONGODB_DB);
        await seedIfEmpty(db);
        return db;
      })
      .catch((err) => {
        mongoDbPromise = null; // let the next request try again
        throw new Error(`Could not reach the database: ${err.message}`);
      });
  }
  return mongoDbPromise;
}

function toFriendDoc(friend, order) {
  const { id, ...rest } = friend;
  return { _id: id, ...rest, items: Array.isArray(friend.items) ? friend.items : [], order };
}

function fromFriendDoc(doc) {
  const { _id, order, ...rest } = doc;
  return { id: _id, ...rest };
}

// First run against an empty database: copy in the bundled data file
async function seedIfEmpty(db) {
  if ((await db.collection('friends').estimatedDocumentCount()) > 0) return;
  const seed = readBundledFile() || structuredClone(DEFAULT_DATA);
  const ops = seed.friends.map((f, i) => ({
    updateOne: { filter: { _id: f.id }, update: { $setOnInsert: toFriendDoc(f, i) }, upsert: true },
  }));
  if (ops.length) await db.collection('friends').bulkWrite(ops, { ordered: false });
  await db.collection('settings').updateOne(
    { _id: 'club' },
    { $setOnInsert: { clubName: seed.clubName || 'PASS', heroTitle: seed.heroTitle || 'OUR WISHLIST ARCADE' } },
    { upsert: true }
  );
}

const mongoStore = {
  async getAll() {
    const db = await getMongoDb();
    const [docs, club] = await Promise.all([
      db.collection('friends').find().sort({ order: 1, _id: 1 }).toArray(),
      db.collection('settings').findOne({ _id: 'club' }),
    ]);
    return {
      clubName: (club && club.clubName) || 'PASS',
      heroTitle: (club && club.heroTitle) || 'OUR WISHLIST ARCADE',
      friends: docs.map(fromFriendDoc),
    };
  },
  async updateFriend(friendId, fields) {
    const db = await getMongoDb();
    const doc = Object.keys(fields).length
      ? await db.collection('friends').findOneAndUpdate({ _id: friendId }, { $set: fields }, { returnDocument: 'after' })
      : await db.collection('friends').findOne({ _id: friendId });
    return doc ? fromFriendDoc(doc) : null;
  },
  async addItem(friendId, item) {
    const db = await getMongoDb();
    const result = await db
      .collection('friends')
      .updateOne({ _id: friendId }, { $push: { items: { $each: [item], $position: 0 } } });
    return result.matchedCount === 1;
  },
  async updateItem(friendId, itemId, fields) {
    const db = await getMongoDb();
    const set = { 'items.$.id': itemId }; // never empty, so $set is always valid
    for (const [key, value] of Object.entries(fields)) set[`items.$.${key}`] = value;
    const doc = await db
      .collection('friends')
      .findOneAndUpdate(
        { _id: friendId, 'items.id': itemId },
        { $set: set },
        { returnDocument: 'after', projection: { items: { $elemMatch: { id: itemId } } } }
      );
    return doc && doc.items && doc.items[0] ? doc.items[0] : null;
  },
  async deleteItem(friendId, itemId) {
    const db = await getMongoDb();
    const result = await db
      .collection('friends')
      .updateOne({ _id: friendId, 'items.id': itemId }, { $pull: { items: { id: itemId } } });
    return result.modifiedCount === 1;
  },
  async replaceAll(data) {
    const db = await getMongoDb();
    const friends = db.collection('friends');
    const docs = data.friends.map((f, i) => toFriendDoc(f, i));
    await friends.bulkWrite(
      docs.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } }))
    );
    await friends.deleteMany({ _id: { $nin: docs.map((d) => d._id) } });
    await db.collection('settings').updateOne(
      { _id: 'club' },
      { $set: { clubName: data.clubName || 'PASS', heroTitle: data.heroTitle || 'OUR WISHLIST ARCADE' } },
      { upsert: true }
    );
  },
};

const store = MONGODB_URI ? mongoStore : fileStore;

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
    const data = await store.getAll();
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
    const data = await store.getAll();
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
      await store.replaceAll(body);
      return sendJson(res, 200, await store.getAll());
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Failed to import backup.' });
    }
  }

  // PATCH /api/friends/:friendId
  const friendMatch = pathname.match(/^\/api\/friends\/([a-z0-9-]+)$/);
  if (req.method === 'PATCH' && friendMatch) {
    try {
      const friendId = friendMatch[1];
      const body = await readBody(req);
      const fields = {};

      if (typeof body.name === 'string') {
        const name = sanitizeText(body.name, 24);
        if (!name) return sendJson(res, 400, { error: 'Name is required' });
        fields.name = name;
      }
      if (typeof body.cardRank === 'string' && VALID_RANKS.includes(body.cardRank)) {
        fields.cardRank = body.cardRank;
      }
      if (typeof body.tagline === 'string') {
        fields.tagline = sanitizeText(body.tagline, 120);
      }
      if (typeof body.birthday === 'string') {
        const bday = body.birthday.trim();
        if (bday !== '' && !isValidBirthday(bday)) {
          return sendJson(res, 400, { error: 'Birthday must be MM-DD' });
        }
        fields.birthday = bday;
      }
      if (body.avatar && typeof body.avatar === 'object') {
        fields.avatar = sanitizeAvatar(body.avatar);
      }

      const friend = await store.updateFriend(friendId, fields);
      if (!friend) return sendJson(res, 404, { error: 'Friend not found' });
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

      const added = await store.addItem(friendId, newItem);
      if (!added) return sendJson(res, 404, { error: 'Friend not found' });
      return sendJson(res, 201, newItem);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // PATCH / DELETE /api/wishlists/:friendId/items/:itemId
  const itemMatch = pathname.match(/^\/api\/wishlists\/([a-z0-9-]+)\/items\/([a-zA-Z0-9_-]+)$/);
  if (itemMatch && (req.method === 'PATCH' || req.method === 'DELETE')) {
    const [, friendId, itemId] = itemMatch;

    if (req.method === 'DELETE') {
      const deleted = await store.deleteItem(friendId, itemId);
      if (!deleted) return sendJson(res, 404, { error: 'Wish item not found' });
      return sendJson(res, 200, { deleted: itemId });
    }

    try {
      const body = await readBody(req);
      const fields = {};

      if (typeof body.title === 'string') {
        const title = sanitizeText(body.title, 120);
        if (!title) return sendJson(res, 400, { error: 'Wish title cannot be empty.' });
        fields.title = title;
      }
      if (typeof body.url === 'string') {
        const normalizedUrl = normalizeUrl(body.url);
        if (normalizedUrl === null) {
          return sendJson(res, 400, { error: 'Link must start with http:// or https://.' });
        }
        fields.url = normalizedUrl;
      }
      if (typeof body.price === 'string') fields.price = sanitizeText(body.price, 24);
      if (typeof body.tag === 'string') fields.tag = sanitizeText(body.tag, 28) || 'Wish';
      if (typeof body.icon === 'string' && VALID_ICONS.has(body.icon)) fields.icon = body.icon;
      if (typeof body.note === 'string') fields.note = sanitizeText(body.note, 220);
      if (typeof body.claimedBy === 'string') fields.claimedBy = sanitizeText(body.claimedBy, 32);
      if (typeof body.fulfilled === 'boolean') fields.fulfilled = body.fulfilled;

      const item = await store.updateItem(friendId, itemId, fields);
      if (!item) return sendJson(res, 404, { error: 'Wish item not found' });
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
    try {
      return await handleApi(req, res, pathname);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) return sendJson(res, 500, { error: err.message || 'Server error' });
      return res.end();
    }
  }
  return serveStatic(res, pathname);
});

server.listen(PORT, () => {
  console.log(`PASS running at http://localhost:${PORT}`);
});
