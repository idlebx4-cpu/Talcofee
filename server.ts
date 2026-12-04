import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.tal-data');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

interface StoredAdminRecord {
  username: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface AdminSessionPayload {
  sub: string;
  role: 'admin';
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function getEnvAdminCreds(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username, password };
}

function readClaimedAdmin(): StoredAdminRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminRecord;
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed file
  }
  return null;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a, 'utf8').digest();
  const bHash = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function verifyScryptPassword(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(username: string): string {
  const payload: AdminSessionPayload = {
    sub: username,
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): AdminSessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as AdminSessionPayload;
    if (
      payload &&
      payload.role === 'admin' &&
      typeof payload.sub === 'string' &&
      typeof payload.exp === 'number' &&
      payload.exp > Date.now()
    ) {
      return payload;
    }
  } catch {
    return null;
  }
  return null;
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.adminUser = verified.sub;
  next();
}

// Simple in-memory per-IP attempt rate limiter for auth routes
const attemptLog = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attemptLog.get(ip);
  if (!entry || entry.resetAt <= now) {
    attemptLog.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) return false;
  entry.count += 1;
  return true;
}

function isSafeImageSrc(src: unknown): string {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^\/assets\/[A-Za-z0-9_./-]+$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return trimmed;
  } catch {
    return '';
  }
  return '';
}

function sanitizeStorePayload(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  if (!raw.set || typeof raw.set !== 'object' || !Array.isArray(raw.prods)) {
    return null;
  }

  const rawSet = { ...(raw.set as Record<string, unknown>) };
  delete rawSet.pass;

  const cleanProds = (raw.prods as Array<Record<string, unknown>>)
    .filter((p) => p && typeof p === 'object' && typeof p.id === 'string' && typeof p.n === 'string')
    .map((p) => ({
      id: String(p.id).slice(0, 80),
      n: String(p.n).slice(0, 120),
      d: typeof p.d === 'string' ? p.d.slice(0, 320) : '',
      p: typeof p.p === 'number' || typeof p.p === 'string' ? p.p : 0,
      c: typeof p.c === 'string' ? p.c.slice(0, 80) : '',
      e: typeof p.e === 'string' ? p.e.slice(0, 16) : '☕',
      col: typeof p.col === 'string' ? p.col.slice(0, 32) : '#1f3b28',
      b: typeof p.b === 'string' ? p.b.slice(0, 48) : '',
      on: Boolean(p.on),
      img: isSafeImageSrc(p.img),
    }));

  const cleanCats = Array.isArray(raw.cats)
    ? raw.cats.filter((c): c is string => typeof c === 'string').map((c) => c.slice(0, 80))
    : [];

  const cleanAds = Array.isArray(raw.ads)
    ? raw.ads.filter((a) => a && typeof a === 'object')
    : [];

  const cleanZones = Array.isArray(raw.zones)
    ? raw.zones.filter((z) => z && typeof z === 'object')
    : [];

  return {
    set: rawSet,
    cats: cleanCats,
    prods: cleanProds,
    ads: cleanAds,
    zones: cleanZones,
  };
}

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectProjectExportFiles(rootDir: string): Array<{ relPath: string; data: Buffer }> {
  const entries: Array<{ relPath: string; data: Buffer }> = [];
  const rootFiles = [
    'index.html',
    'package.json',
    'server.ts',
    'tsconfig.json',
    'vite.config.ts',
    'metadata.json',
    '.env.example',
    '.gitignore',
  ];

  for (const name of rootFiles) {
    const abs = path.resolve(rootDir, name);
    if (abs.startsWith(rootDir + path.sep) && fs.existsSync(abs)) {
      const st = fs.lstatSync(abs);
      if (st.isFile()) {
        entries.push({ relPath: name, data: fs.readFileSync(abs) });
      }
    }
  }

  const walk = (dirRel: string, filterFn?: (relPath: string) => boolean) => {
    const baseAbs = path.resolve(rootDir, dirRel);
    if (!baseAbs.startsWith(rootDir + path.sep) || !fs.existsSync(baseAbs)) return;
    const stack = [baseAbs];
    while (stack.length) {
      const cur = stack.pop()!;
      for (const dirent of fs.readdirSync(cur, { withFileTypes: true })) {
        if (dirent.isSymbolicLink()) continue;
        const abs = path.join(cur, dirent.name);
        if (!abs.startsWith(rootDir + path.sep)) continue;
        if (dirent.isDirectory()) {
          stack.push(abs);
        } else if (dirent.isFile()) {
          const relPath = path.relative(rootDir, abs).split(path.sep).join('/');
          if (!filterFn || filterFn(relPath)) {
            entries.push({ relPath, data: fs.readFileSync(abs) });
          }
        }
      }
    }
  };

  walk('src');
  walk('public', (rel) => /\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(rel));
  walk('dist', (rel) => !/\/assets\/aistudio\/.*\.(html|js|css|json)$/i.test(rel));

  return entries;
}

function buildZipBuffer(files: Array<{ relPath: string; data: Buffer }>): Buffer {
  const localChunks: Buffer[] = [];
  const centralChunks: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.relPath, 'utf8');
    const crc = crc32(file.data);
    const alreadyCompressed = /\.(png|jpe?g|webp|woff2)$/i.test(file.relPath);
    const compressed = alreadyCompressed ? file.data : zlib.deflateRawSync(file.data);
    const method = alreadyCompressed ? 0 : 8;

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0x5421, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compressed.length, 18);
    lfh.writeUInt32LE(file.data.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localChunks.push(lfh, nameBuf, compressed);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0x5421, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compressed.length, 20);
    cdh.writeUInt32LE(file.data.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralChunks.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralBuf, eocd]);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envCreds = getEnvAdminCreds();
    const claimed = readClaimedAdmin();
    res.json({
      configured: Boolean(envCreds || claimed),
      envManaged: Boolean(envCreds),
    });
  });

  app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
    const envCreds = getEnvAdminCreds();
    if (envCreds || readClaimedAdmin()) {
      res.status(409).json({ error: 'حساب الإدارة مفعّل بالفعل' });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length < 2 || username.length > 64) {
      res.status(400).json({ error: 'اسم المستخدم يجب أن يكون بين ٢ و٦٤ حرفاً' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'كلمة المرور يجب أن تكون ٤ أحرف على الأقل' });
      return;
    }

    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const record: StoredAdminRecord = {
      username,
      salt,
      passwordHash: hashPassword(password, salt),
      updatedAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      });
    } catch {
      res.status(409).json({ error: 'حساب الإدارة مفعّل بالفعل' });
      return;
    }

    const token = signAdminToken(username);
    res.status(201).json({ role: 'admin', username, token });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'محاولات دخول كثيرة، يرجى المحاولة بعد قليل' });
      return;
    }

    const identifier =
      typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' });
      return;
    }

    const envCreds = getEnvAdminCreds();
    if (envCreds) {
      if (safeEqualStrings(identifier.toLowerCase(), envCreds.username.toLowerCase())) {
        if (safeEqualStrings(password, envCreds.password)) {
          res.json({
            role: 'admin',
            username: envCreds.username,
            token: signAdminToken(envCreds.username),
          });
          return;
        }
        res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
        return;
      }
      res.json({ role: 'customer' });
      return;
    }

    const claimed = readClaimedAdmin();
    if (claimed && safeEqualStrings(identifier.toLowerCase(), claimed.username.toLowerCase())) {
      if (verifyScryptPassword(password, claimed.salt, claimed.passwordHash)) {
        res.json({
          role: 'admin',
          username: claimed.username,
          token: signAdminToken(claimed.username),
        });
        return;
      }
      res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
      return;
    }

    res.json({ role: 'customer' });
  });

  app.get('/api/auth/verify', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ valid: false });
      return;
    }
    const verified = verifyAdminToken(token);
    if (!verified) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json({ valid: true, username: verified.sub });
  });

  app.post('/api/admin/change-credentials', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    if (getEnvAdminCreds()) {
      res.status(400).json({ error: 'بيانات الإدارة تُدار عبر إعدادات الأسرار في المنصة' });
      return;
    }

    const claimed = readClaimedAdmin();
    if (!claimed) {
      res.status(404).json({ error: 'حساب الإدارة غير مهيأ' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername =
      typeof req.body?.newUsername === 'string' && req.body.newUsername.trim()
        ? req.body.newUsername.trim()
        : claimed.username;
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyScryptPassword(currentPassword, claimed.salt, claimed.passwordHash)) {
      res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' });
      return;
    }
    if (newUsername.length < 2 || newUsername.length > 64) {
      res.status(400).json({ error: 'اسم المستخدم غير صالح' });
      return;
    }
    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون ٤ أحرف على الأقل' });
      return;
    }

    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const updated: StoredAdminRecord = {
      username: newUsername,
      salt,
      passwordHash: hashPassword(newPassword, salt),
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(updated, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });

    res.json({
      ok: true,
      username: newUsername,
      token: signAdminToken(newUsername),
    });
  });

  app.get('/api/store', (_req: Request, res: Response) => {
    try {
      if (!fs.existsSync(STORE_FILE)) {
        res.json({ store: null });
        return;
      }
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
      const clean = sanitizeStorePayload(parsed);
      res.json({ store: clean });
    } catch {
      res.json({ store: null });
    }
  });

  app.put('/api/store', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const clean = sanitizeStorePayload(req.body?.store);
    if (!clean) {
      res.status(400).json({ error: 'بيانات المتجر غير صالحة' });
      return;
    }
    ensureDataDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(clean), { encoding: 'utf8', mode: 0o600 });
    res.json({ ok: true, store: clean });
  });

  app.get('/api/admin/export-zip', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
    const files = collectProjectExportFiles(__dirname);
    const zipBuf = buildZipBuffer(files);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="tal-cafe-site.zip"');
    res.setHeader('Content-Length', String(zipBuf.length));
    res.send(zipBuf);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
