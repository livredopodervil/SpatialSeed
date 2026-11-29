// Local coordinates encoded as integer centimetres, independent of room origin.
export function filenamePosition(name){const m=/@(-?\d+),(-?\d+),(-?\d+)(?=\.)/.exec(name);if(!m)return null;const v=m.slice(1).map(x=>Number(x)/100);return v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000)?v:null}
