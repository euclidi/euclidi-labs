/* Independent C rules, no libc. */
static unsigned rng; static int body[357],len,dir,want,food,score,phase,tick;
static int occupied(int p,int n){for(int i=0;i<n;i++)if(body[i]==p)return 1;return 0;}
static void spawn(void){int free=0;for(int y=1;y<18;y++)for(int x=1;x<22;x++)if(!occupied(y*23+x,len))free++;if(!free){food=-1;phase=3;return;}rng=rng*1664525u+1013904223u;int pick=(int)(((unsigned long long)rng*free)>>32);for(int y=1;y<18;y++)for(int x=1;x<22;x++)if(!occupied(y*23+x,len)&&pick--==0){food=y*23+x;return;}}
void reset(unsigned seed){rng=seed;len=4;dir=want=score=phase=tick=0;for(int i=0;i<4;i++)body[i]=9*23+11-i;spawn();}
void input(int d){if(d<0||d>3)return;if(phase>=2)reset(123456);if(!phase)phase=1;if(d!=(dir+2)%4)want=d;}
void step(void){if(phase!=1)return;tick++;dir=want;int p=body[0],x=p%23,y=p/23;x+=(dir==0)-(dir==2);y+=(dir==1)-(dir==3);p=y*23+x;int eat=p==food;if(x<1||x>21||y<1||y>17||occupied(p,len-!eat)){phase=2;return;}if(eat){len++;score+=10;}for(int i=len-1;i>0;i--)body[i]=body[i-1];body[0]=p;if(eat)spawn();}
int get(int k){switch(k){case 0:return len;case 1:return dir;case 2:return want;case 3:return food;case 4:return score;case 5:return phase;case 6:return tick;default:return -1;}}
int segment(int i){return i>=0&&i<len?body[i]:-1;}
