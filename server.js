'use strict';
const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

// Simple persistent leaderboard
const dataDir = path.join(__dirname, 'data');
const lbPath = path.join(dataDir, 'leaderboard.json');
let leaderboard = [];
try {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(lbPath)) leaderboard = JSON.parse(fs.readFileSync(lbPath, 'utf8'));
} catch (e) { leaderboard = []; }

function saveLeaderboard() {
  try { fs.writeFileSync(lbPath, JSON.stringify(leaderboard.slice(0, 50), null, 2)); } catch (e) {}
}

function updateLeaderboard(p) {
  const name = (p.name || 'Học giả').slice(0, 18);
  const entry = { name, level: Number(p.level) || 1, crystals: Number(p.crystals) || 0, updated: Date.now() };
  const idx = leaderboard.findIndex(r => r.name === name);
  if (idx >= 0) {
    if (entry.level > leaderboard[idx].level || entry.crystals >= leaderboard[idx].crystals) leaderboard[idx] = entry;
  } else {
    leaderboard.push(entry);
  }
  leaderboard.sort((a, b) => (b.crystals - a.crystals) || (b.level - a.level));
  leaderboard = leaderboard.slice(0, 20);
  saveLeaderboard();
}

let nextId = 1;
const players = new Map(); // id -> { ws, id, name, region, x, y, dir, look, level, crystals }

function publicPlayer(p) {
  return { id: p.id, name: p.name, region: p.region, x: p.x, y: p.y, dir: p.dir, look: p.look, level: p.level, crystals: p.crystals };
}

function broadcast(obj, excludeId = null) {
  const data = JSON.stringify(obj);
  for (const [id, p] of players.entries()) {
    if (id !== excludeId && p.ws.readyState === 1) {
      try { p.ws.send(data); } catch (e) {}
    }
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, online: players.size, leaderboard: leaderboard.slice(0, 10) });
});

wss.on('connection', (ws) => {
  const id = String(nextId++);
  const player = { ws, id, name: 'Nhà Thám Hiểm', region: 0, x: 528, y: 464, dir: 'down', look: null, level: 1, crystals: 0 };
  players.set(id, player);

  ws.send(JSON.stringify({
    type: 'welcome',
    id,
    players: Array.from(players.values()).map(publicPlayer),
    leaderboard: leaderboard.slice(0, 10)
  }));

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch (e) { return; }
    if (msg.type === 'join') {
      player.name = String(msg.name || player.name).slice(0, 18);
      player.region = Number(msg.region) || 0;
      player.x = Number(msg.x) || 528;
      player.y = Number(msg.y) || 464;
      player.dir = msg.dir || 'down';
      player.look = msg.look || null;
      player.level = Number(msg.level) || 1;
      player.crystals = Number(msg.crystals) || 0;
      updateLeaderboard(player);
      broadcast({ type: 'player_join', player: publicPlayer(player) }, id);
      broadcast({ type: 'leaderboard', leaderboard: leaderboard.slice(0, 10) });
    } else if (msg.type === 'move') {
      player.region = Number(msg.region) || 0;
      player.x = Number(msg.x) || player.x;
      player.y = Number(msg.y) || player.y;
      player.dir = msg.dir || player.dir;
      player.look = msg.look || player.look;
      if (msg.level !== undefined) player.level = Number(msg.level) || 1;
      if (msg.crystals !== undefined) player.crystals = Number(msg.crystals) || 0;
      updateLeaderboard(player);
      broadcast({ type: 'player_move', player: publicPlayer(player) }, id);
    } else if (msg.type === 'chat') {
      const text = String(msg.text || '').trim().slice(0, 80);
      if (text) broadcast({ type: 'chat', id, text });
    }
  });

  ws.on('close', () => {
    players.delete(id);
    broadcast({ type: 'player_leave', id });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Dreamland server listening on http://localhost:${PORT}`);
});
