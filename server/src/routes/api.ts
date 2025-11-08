import { Express } from 'express';
import { GridService } from '../services/GridService';

export function registerApi(app:Express,deps:{ grid: GridService;onlinePlayers:()=>number }){
  const { grid, onlinePlayers }=deps;
  app.get('/', (_req, res) => {
    res.json({ ok: true, message: 'Gamitar Grid Server running' });
  });
  app.get('/api/grid', (_req, res) => {
    res.json({ size: grid.getSize(), grid: grid.getGrid() });
  });
  app.get('/api/presence', (_req, res) => {
    res.json({ onlinePlayers: onlinePlayers() });
  });
  app.get('/api/history',(req,res)=>{
    const group = Number(req.query.group||0);
    if (Number.isFinite(group)&&group>0) {
      res.json({ grouped: grid.groupHistoryBySeconds(group) });
    } else {
      res.json({ history: grid.getHistory() });
    }
  });
}

