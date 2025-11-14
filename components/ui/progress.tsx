import React from 'react';
export function Progress({value}:{value:number}){const v=Math.max(0,Math.min(100,value));return <div className="h-2 w-full bg-envana-gray rounded-full overflow-hidden"><div className="h-full bg-envana-ink" style={{width:`${v}%`}}/></div>}
