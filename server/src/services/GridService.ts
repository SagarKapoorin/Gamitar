import { CellUpdate } from '../types';

export class GridService{
  private size:number;
  private grid:(string | null)[];
  private history:CellUpdate[]=[];
  private submissions:Map<string, number>=new Map();
  private stopTime:number | null;

    constructor(size: number,stopTime: number | null) {
    if (size<=0)throw new Error('Grid size must be > 0');
    this.size=size;
    this.grid=Array.from({ length:size*size},()=>null);
    this.stopTime=stopTime;
  }

  getSize(){
    // console.log('Grid size requested:', this.size);
    return this.size;
  }

  getGrid():string[]{
    // console.log('Grid requested');
    return this.grid.map((c)=>(c== null?'':c));
  }

  getHistory():CellUpdate[]{
    return [...this.history];
  }

  canSubmit(playerId:string,now=Date.now()):{allowed:boolean;nextTime?: number}{
    const last=this.submissions.get(playerId);
    if (last==null)return {allowed:true };
    if (this.stopTime==null){
      return { allowed:false};
    }
    // console.log(playerId,' ',new Date(last).toISOString());
    const nextTime = last + this.stopTime * 1000;
    if (now >= nextTime) return { allowed: true };
    return { allowed: false, nextTime };
  }
   normalizeChar(char:string):string{
          const trimmed=(char??'').trim();
    if (!trimmed)throw new Error('Character is required');
    const codepoints=[...trimmed];
    if (codepoints.length!==1){
      throw new Error('Please submit exactly one character');
    }
    return codepoints[0];
  }

  applyUpdate(playerId:string,index: number,char:string,now=Date.now()):CellUpdate{
    if (!playerId) throw new Error('Missing playerId');
    if (!Number.isInteger(index)) throw new Error('Invalid index');
    if (index < 0 || index >= this.grid.length) throw new Error('Index out of bounds');
    // console.log(`Player ${playerId} submitting char '${char}' at index ${index} at ${new Date(now).toISOString()}`);
    const { allowed, nextTime } = this.canSubmit(playerId, now);
    if (!allowed){
      const err:any=new Error('Submission not allowed');
      err.code='RATE_LIMIT';
      if (nextTime)err.nextTime=nextTime;
      throw err;
    }
    const normalized=this.normalizeChar(char);
         this.grid[index]=normalized;
    const update:CellUpdate={index,char:normalized,playerId,timestamp:now};
      this.history.push(update);
    this.submissions.set(playerId, now);
    return update;
  }

  groupHistoryBySeconds(bucketSeconds=1):{ bucketStart:number;updates:CellUpdate[]}[]{
    const buckets=new Map<number,CellUpdate[]>();
    for(const u of this.history) {
      const sec=Math.floor(u.timestamp / 1000);
      const bucketsec=Math.floor(sec / bucketSeconds) * bucketSeconds;
          const key=bucketsec*1000;
      const list=buckets.get(key)||[];
      // console.log('Grouping update at', new Date(u.timestamp).toISOString(), 'into bucket starting at', new Date(key).toISOString());
      list.push(u);
      buckets.set(key, list);
    }
    return Array.from(buckets.entries())
      .sort((a,b)=>a[0]-b[0])
      .map(([bucketStart, updates])=>({ bucketStart,updates}));
  }
}

