import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(root, 'data');
const dbFile = path.join(dataDir, 'db.json');
const port = Number(process.env.PORT || 4173);

const seed = {
  salon: { name: 'Studio Charm', tagline: 'Beleza que combina com você', phone: '(11) 99999-0000', address: 'Rua das Flores, 120 · São Paulo, SP' },
  services: [
    { id: 's1', name: 'Corte feminino', category: 'Cabelo', duration: 60, price: 95, color: '#b77e70', active: true },
    { id: 's2', name: 'Escova', category: 'Cabelo', duration: 45, price: 70, color: '#d19b8c', active: true },
    { id: 's3', name: 'Coloração', category: 'Cabelo', duration: 150, price: 280, color: '#917b9a', active: true },
    { id: 's4', name: 'Manicure', category: 'Unhas', duration: 45, price: 55, color: '#dc9eae', active: true },
    { id: 's5', name: 'Pedicure', category: 'Unhas', duration: 60, price: 65, color: '#c88791', active: true },
    { id: 's6', name: 'Design de sobrancelhas', category: 'Estética', duration: 30, price: 45, color: '#a18e79', active: true },
    { id: 's7', name: 'Hidratação', category: 'Cabelo', duration: 60, price: 120, color: '#a58c6d', active: true }
  ],
  professionals: [
    { id: 'p1', name: 'Mariana Costa', role: 'Cabeleireira', phone: '(11) 98888-1001', commission: 40, color: '#c47e70', active: true },
    { id: 'p2', name: 'Camila Oliveira', role: 'Manicure', phone: '(11) 98888-1002', commission: 45, color: '#aa7590', active: true },
    { id: 'p3', name: 'Juliana Santos', role: 'Colorista', phone: '(11) 98888-1003', commission: 40, color: '#7d8795', active: true },
    { id: 'p4', name: 'Beatriz Lima', role: 'Esteticista', phone: '(11) 98888-1004', commission: 50, color: '#927d65', active: true }
  ],
  clients: [
    { id: 'c1', name: 'Ana Clara Mendes', phone: '(11) 99741-2368', email: 'ana.clara@email.com', birthday: '1992-07-14', notes: 'Prefere tonalidades naturais.', visits: 18, spent: 1840, createdAt: '2025-01-12' },
    { id: 'c2', name: 'Fernanda Almeida', phone: '(11) 99812-5421', email: 'fernanda.a@email.com', birthday: '1988-11-03', notes: '', visits: 9, spent: 920, createdAt: '2025-04-08' },
    { id: 'c3', name: 'Larissa Rodrigues', phone: '(11) 99678-1290', email: 'lari.rodrigues@email.com', birthday: '1995-02-21', notes: 'Alergia a esmalte com tolueno.', visits: 24, spent: 2670, createdAt: '2024-10-22' },
    { id: 'c4', name: 'Patrícia Ferreira', phone: '(11) 99122-6745', email: 'patriciaf@email.com', birthday: '1990-09-08', notes: '', visits: 6, spent: 540, createdAt: '2025-08-16' },
    { id: 'c5', name: 'Isabela Nunes', phone: '(11) 99563-4018', email: 'isa.nunes@email.com', birthday: '2000-04-17', notes: '', visits: 12, spent: 1130, createdAt: '2025-02-03' },
    { id: 'c6', name: 'Camila Duarte', phone: '(11) 99401-8892', email: 'camila.d@email.com', birthday: '1986-12-29', notes: 'Cabelos sensíveis.', visits: 3, spent: 390, createdAt: '2025-09-12' },
    { id: 'c7', name: 'Sofia Carvalho', phone: '(11) 99221-7052', email: 'sofia.c@email.com', birthday: '1997-05-09', notes: '', visits: 15, spent: 1490, createdAt: '2024-12-09' }
  ],
  appointments: [],
  transactions: [
    { id: 't1', description: 'Serviços realizados · ontem', type: 'income', category: 'Serviços', amount: 1260, date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), method: 'Pix' },
    { id: 't2', description: 'Compra de produtos', type: 'expense', category: 'Produtos', amount: 285, date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), method: 'Cartão' },
    { id: 't3', description: 'Serviços realizados · hoje', type: 'income', category: 'Serviços', amount: 840, date: new Date().toISOString().slice(0, 10), method: 'Cartão' }
  ]
};

await mkdir(dataDir, { recursive: true });
if (!existsSync(dbFile)) await writeFile(dbFile, JSON.stringify(seed, null, 2), 'utf8');
let db = JSON.parse(await readFile(dbFile, 'utf8'));
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const json = (res, status, value) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(value)); };
const save = async () => writeFile(dbFile, JSON.stringify(db, null, 2), 'utf8');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    if (req.method === 'GET' && url.pathname === '/api/data') return json(res, 200, db);
    if (req.method === 'PATCH' && url.pathname === '/api/salon') {
      let raw=''; for await (const chunk of req) raw += chunk;
      try { db.salon = { ...db.salon, ...JSON.parse(raw) }; await save(); return json(res, 200, db.salon); }
      catch { return json(res, 400, { error: 'Dados inválidos.' }); }
    }
    if (req.method === 'DELETE' && url.pathname === '/api/reset') {
      db = structuredClone(seed); await save(); return json(res, 200, db);
    }
    const match = url.pathname.match(/^\/api\/(clients|appointments|transactions|professionals|services)(?:\/([^/]+))?$/);
    if (match && ['GET','POST','PATCH','DELETE'].includes(req.method)) {
      const [, collection, itemId] = match;
      let body = '';
      if (req.method === 'POST' || req.method === 'PATCH') for await (const chunk of req) body += chunk;
      let parsed = {};
      try { if (body) parsed = JSON.parse(body); } catch { return json(res, 400, { error: 'JSON inválido.' }); }
      if (req.method === 'GET') return json(res, 200, db[collection]);
      if (!Array.isArray(db[collection])) return json(res, 404, { error: 'Coleção não encontrada.' });
      if (req.method === 'POST') {
        const item = { id: `${collection[0]}${Date.now().toString(36)}`, createdAt: new Date().toISOString().slice(0,10), ...parsed };
        db[collection].unshift(item); await save(); return json(res, 201, item);
      }
      const index = db[collection].findIndex(item => item.id === itemId);
      if (index < 0) return json(res, 404, { error: 'Registro não encontrado.' });
      if (req.method === 'DELETE') { const [removed] = db[collection].splice(index,1); await save(); return json(res, 200, removed); }
      db[collection][index] = { ...db[collection][index], ...parsed, id: itemId }; await save(); return json(res, 200, db[collection][index]);
    }
    return json(res, 404, { error: 'Rota não encontrada.' });
  }
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';
  const target = path.resolve(root, `.${pathname}`);
  if (!target.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  try { const content = await readFile(target); res.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream' }); res.end(content); }
  catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Arquivo não encontrado.'); }
});

server.listen(port, '127.0.0.1', () => console.log(`Sistema Charm disponível em http://localhost:${port}`));
