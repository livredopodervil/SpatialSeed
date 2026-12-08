// Single policy for geometric music editing and project validation.
export const HARP_LIMITS=Object.freeze({strings:128,trajectories:32,minLength:2.933333333333333,minHz:20,maxHz:12000,minDuration:.005,maxDuration:60,minPeriod:.05,maxPeriod:600});
export function harpDurationValid(v){return Number.isFinite(v)&&v>=HARP_LIMITS.minDuration&&v<=HARP_LIMITS.maxDuration;}
export function harpPeriodValid(v){return Number.isFinite(v)&&v>=HARP_LIMITS.minPeriod&&v<=HARP_LIMITS.maxPeriod;}
export function harpLengthValid(v){return Number.isFinite(v)&&v>=HARP_LIMITS.minLength;}
