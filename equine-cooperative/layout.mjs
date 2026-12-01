export const PLAN={
  "radius": 0.28,
  "bounds": [
    -6.65,
    6.65,
    -5.6,
    8.7
  ],
  "spawn": [
    0,
    8
  ],
  "stations": {
    "entrance": [
      0,
      3
    ],
    "reception": [
      -1.65,
      -0.65
    ],
    "water": [
      -2.85,
      0.65
    ],
    "reference": [
      2.05,
      1.15
    ],
    "stock": [
      1.85,
      -2.4
    ],
    "bench": [
      -3.15,
      4.85
    ],
    "basin": [
      1.35,
      5.65
    ]
  },
  "fixtures": {
    "sales": {
      "x": -1.75,
      "z": -1.55,
      "w": 3.94,
      "d": 0.94
    },
    "water": {
      "x": -3.7,
      "z": 0.65,
      "w": 0.84,
      "d": 1.75
    },
    "reference": {
      "x": 3.35,
      "z": 1.15,
      "w": 1.75,
      "d": 0.85
    },
    "cold": {
      "x": 3.35,
      "z": -3.42,
      "w": 1.25,
      "d": 0.68
    },
    "basin": {
      "x": 3.25,
      "z": 5.65,
      "w": 2.4,
      "d": 1.5
    },
    "bench": {
      "x": -3.15,
      "z": 5.55,
      "w": 2,
      "d": 0.48
    },
    "partition": {
      "x": 3.35,
      "z": -1.3,
      "w": 2.3,
      "d": 0.14
    }
  }
};
export function rect(x,z,w,d){return [x-w/2,x+w/2,z-d/2,z+d/2]}

export function walkable(x,z,boxes,bounds=PLAN.bounds,r=PLAN.radius){return x>=bounds[0]+r&&x<=bounds[1]-r&&z>=bounds[2]+r&&z<=bounds[3]-r&&!boxes.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);}

export function routeAudit(boxes,plan=PLAN,step=.1){const [xmin,xmax,zmin,zmax]=plan.bounds,nx=Math.floor((xmax-xmin)/step)+1,nz=Math.floor((zmax-zmin)/step)+1,seen=new Uint8Array(nx*nz),q=[];const ix=x=>Math.round((x-xmin)/step),iz=z=>Math.round((z-zmin)/step);const world=(a,b)=>[xmin+a*step,zmin+b*step];const sx=ix(plan.spawn[0]),sz=iz(plan.spawn[1]);if(!walkable(...world(sx,sz),boxes,plan.bounds,plan.radius))return {ok:false,reached:{},visited:0};q.push([sx,sz]);seen[sz*nx+sx]=1;for(let k=0;k<q.length;k++){const [x,z]=q[k];for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){if(a<0||a>=nx||b<0||b>=nz||seen[b*nx+a])continue;if(!walkable(...world(a,b),boxes,plan.bounds,plan.radius))continue;seen[b*nx+a]=1;q.push([a,b]);}}const reached={};for(const [name,[x,z]] of Object.entries(plan.stations)){reached[name]=walkable(x,z,boxes,plan.bounds,plan.radius)&&!!seen[iz(z)*nx+ix(x)];}return {ok:Object.values(reached).every(Boolean),reached,visited:q.length};}
