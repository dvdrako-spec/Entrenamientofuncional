import{R,THI,SHI}from'../anatomia.js';
// Plancha: apoyo en las puntas, cuerpo recto y hombros a la altura y
export const plank=(y,z0=-.70,hip=0)=>{const ay=.145,az=z0+.035,L=THI+SHI+.47,s=(y-ay)/L,c=Math.sqrt(1-s*s);return{p:[0,ay+.85*s+hip,az+.85*c],r:[90-Math.asin(s)/R,0,0],s:[hip*60,0,0],h:[-22,0]}};
export const PL={...plank(.585),f:[.10,.02,-.70,79,0,1,0],w:[.205,.024,.555],m:1,a:[8,85,.5]};
