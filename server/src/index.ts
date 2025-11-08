import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { randomUUID } from 'crypto';
import { config } from './config';
import { GridService } from './services/GridService';
import { registerApi } from './routes/api';

const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
const httpServer = createServer(app);
// console.log('CONGIG', config.);
const io=new Server(httpServer, { cors: { origin: config.corsOrigin } });
const grid=new GridService(config.gridSize,config.timedRestriction?config.restrictionSeconds:null);
const presence:Map<string,number>=new Map();

function onlinePlayers() {
  return Array.from(presence.keys()).length;
}

function broadcast(){
  io.emit('presence:count', { onlinePlayers: onlinePlayers() });
}

io.on('connection', (socket) => {
  let playerId=String((socket.handshake.auth as any)?.playerId || socket.handshake.query?.playerId || '').trim();
   if (!playerId){
    // console.log('Assigning new playerId');
    playerId = randomUUID();
    socket.emit('player:assign', { playerId });
  }
  socket.data.playerId = playerId;
    presence.set(playerId,(presence.get(playerId) || 0)+1);
      broadcast();

    socket.emit('grid:state',{ size: grid.getSize(), grid: grid.getGrid() });

socket.on('grid:select',(payload:any,ack?:Function) => {
    try {
      const { index,char}=payload || {};
      const update = grid.applyUpdate(playerId, Number(index), String(char));
      io.emit('grid:update', update);
      // console.log(`Player ${playerId} updated index ${index} with char '${char}'`);
      ack && ack({ ok:true, update });
    } catch (err: any) {
      const message=err?.message || 'Update failed';
      const code=err?.code || 'BAD_REQUEST';
      const nextAllowedAt=err?.nextAllowedAt;
      socket.emit('grid:error', { message, code, nextAllowedAt });
      ack && ack({ ok:false, message, code, nextAllowedAt });
    }
  });

  socket.on('history:get', (payload: any, ack?: Function) => {
    const groupSeconds=Number(payload?.groupSeconds || 0);
          if (Number.isFinite(groupSeconds) && groupSeconds>0){
      const grouped=grid.groupHistoryBySeconds(groupSeconds);
      ack?ack({grouped}):socket.emit('history:grouped', { grouped });
    }else{
        const history=grid.getHistory();
      ack?ack({ history}):socket.emit('history:list', { history });
    }
  });

  socket.on('disconnect',()=>{
    const count=presence.get(playerId) || 0;
    if (count<=1)presence.delete(playerId);
    else presence.set(playerId,count-1);
    broadcast();
  });
});

registerApi(app,{grid,onlinePlayers});

httpServer.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
