import React, { useState, useMemo } from 'react';

const Pattern22Visualizer = () => {
  const [n, setN] = useState(5);
  const [hoveredCell, setHoveredCell] = useState(null);

  // Derived calculations
  const size = 2 * n - 1;

  const getCellData = (i, j) => {
    const top = i;
    const left = j;
    const bottom = (2 * n - 2) - i;
    const right = (2 * n - 2) - j;
    const minDist = Math.min(top, left, bottom, right);
    const value = n - minDist;
    return { top, left, bottom, right, minDist, value };
  };

  // Generate grid data
  const grid = useMemo(() => {
    const newGrid = [];
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        row.push({ i, j, ...getCellData(i, j) });
      }
      newGrid.push(row);
    }
    return newGrid;
  }, [n]);

  // Colors mapping
  const colors = {
    top: '#fb7185',    // rose-400
    bottom: '#60a5fa', // blue-400
    left: '#4ade80',   // green-400
    right: '#fbbf24',  // amber-400
    minArrow: '#ffffff'
  };

  const renderArrows = () => {
    if (!hoveredCell) return null;

    const { i, j, top, left, bottom, right, minDist } = hoveredCell;
    const cellPctW = 100 / size;
    const cellPctH = 100 / size;
    
    const cx = (j + 0.5) * cellPctW;
    const cy = (i + 0.5) * cellPctH;
    const offset = 4;

    const createArrow = (type, dist, isMin, endX, endY) => {
      if (dist === 0) return null;
      const color = isMin ? colors.minArrow : colors[type];
      const strokeWidth = isMin ? 3 : 1.5;
      const dash = isMin ? "6, 6" : "none";
      const markerId = `arrow-${isMin ? 'min' : type}`;

      let startX = cx;
      let startY = cy;

      if (type === 'top') startY -= offset;
      if (type === 'bottom') startY += offset;
      if (type === 'left') startX -= offset;
      if (type === 'right') startX += offset;

      return (
        <line
          key={type}
          x1={`${startX}%`}
          y1={`${startY}%`}
          x2={`${endX}%`}
          y2={`${endY}%`}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          markerEnd={`url(#${markerId})`}
          className="transition-all duration-300 ease-in-out"
        />
      );
    };

    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
        <defs>
          {[
            { id: 'arrow-min', color: colors.minArrow },
            { id: 'arrow-top', color: colors.top },
            { id: 'arrow-bottom', color: colors.bottom },
            { id: 'arrow-left', color: colors.left },
            { id: 'arrow-right', color: colors.right },
          ].map(m => (
            <marker
              key={m.id}
              id={m.id}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={m.color} />
            </marker>
          ))}
        </defs>
        {createArrow('top', top, top === minDist, cx, 0)}
        {createArrow('bottom', bottom, bottom === minDist, cx, 100)}
        {createArrow('left', left, left === minDist, 0, cy)}
        {createArrow('right', right, right === minDist, 100, cy)}
      </svg>
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#0a0f1c] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.1),rgba(255,255,255,0))] text-slate-100 flex flex-col items-center py-12 px-4 font-sans selection:bg-sky-500/30">
      
      {/* Title Section */}
      <div className="text-center mb-10 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-emerald-400 drop-shadow-sm">
          Pattern 22 Visualizer
        </h1>
        <p className="text-lg text-slate-400 font-medium">
          Interactive matrix distance calculator
        </p>
      </div>

      {/* Control Panel */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-10 bg-white/5 border border-white/10 backdrop-blur-xl px-8 py-5 rounded-3xl shadow-2xl">
        <label htmlFor="n-slider" className="font-semibold text-slate-300 tracking-wide uppercase text-sm">
          Matrix Size (N)
        </label>
        <input
          type="range"
          id="n-slider"
          min="2"
          max="8"
          value={n}
          onChange={(e) => {
            setN(parseInt(e.target.value));
            setHoveredCell(null);
          }}
          className="w-48 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400 hover:accent-sky-300 transition-all"
        />
        <div className="flex items-center justify-center bg-sky-500/20 border border-sky-400/30 text-sky-400 font-bold text-xl rounded-xl w-12 h-12 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
          {n}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-col lg:flex-row items-start justify-center gap-10 w-full max-w-6xl">
        
        {/* Grid Display */}
        <div className="relative w-full max-w-[500px] aspect-square mx-auto rounded-2xl bg-white/[0.02] backdrop-blur-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] p-4 md:p-6 overflow-hidden group">
          <div 
            className="w-full h-full grid gap-1 relative z-10"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {grid.map((row, i) => 
              row.map((cell, j) => {
                const isHovered = hoveredCell?.i === i && hoveredCell?.j === j;
                return (
                  <div
                    key={`${i}-${j}`}
                    onMouseEnter={() => setHoveredCell(cell)}
                    className={`
                      relative flex items-center justify-center rounded-md md:rounded-lg text-sm md:text-lg font-bold cursor-crosshair
                      transition-all duration-200 ease-out select-none
                      ${isHovered 
                        ? 'bg-sky-500/30 text-white scale-110 z-30 shadow-[0_0_20px_rgba(56,189,248,0.4)] border border-sky-400/50' 
                        : 'bg-slate-800/40 text-slate-500 hover:bg-slate-700/50 border border-transparent'
                      }
                    `}
                  >
                    {cell.value}
                  </div>
                );
              })
            )}
          </div>
          {renderArrows()}
        </div>

        {/* HUD Statistics */}
        <div className="w-full max-w-[450px] mx-auto lg:mx-0 flex flex-col gap-6">
          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-sky-500/10 blur-[50px] rounded-full pointer-events-none"></div>

            <div className="flex justify-between items-end mb-6 border-b border-slate-700/50 pb-4">
              <div>
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Target Cell</h3>
                <span className="font-mono text-lg text-slate-200">
                  {hoveredCell ? `[ i: ${hoveredCell.i}, j: ${hoveredCell.j} ]` : 'Hover the grid'}
                </span>
              </div>
              <div className="text-right">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Cell Value</h3>
                <span className={`text-4xl font-black ${hoveredCell ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]' : 'text-slate-600'}`}>
                  {hoveredCell ? hoveredCell.value : '-'}
                </span>
              </div>
            </div>
            
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Distances to Edges</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50 flex justify-between items-center">
                <span className="text-[#fb7185] font-semibold text-sm">Top (i)</span> 
                <span className="font-mono text-lg font-bold text-white">{hoveredCell ? hoveredCell.top : '-'}</span>
              </div>
              <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50 flex justify-between items-center">
                <span className="text-[#60a5fa] font-semibold text-sm">Bottom</span> 
                <span className="font-mono text-lg font-bold text-white">{hoveredCell ? hoveredCell.bottom : '-'}</span>
              </div>
              <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50 flex justify-between items-center">
                <span className="text-[#4ade80] font-semibold text-sm">Left (j)</span> 
                <span className="font-mono text-lg font-bold text-white">{hoveredCell ? hoveredCell.left : '-'}</span>
              </div>
              <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50 flex justify-between items-center">
                <span className="text-[#fbbf24] font-semibold text-sm">Right</span> 
                <span className="font-mono text-lg font-bold text-white">{hoveredCell ? hoveredCell.right : '-'}</span>
              </div>
            </div>

            <div className="bg-slate-950/40 rounded-2xl p-5 border border-slate-700/50 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none"></div>
              
              <div className="mb-4">
                <p className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-2">1. Find Minimum Distance</p>
                <div className="font-mono text-slate-300 text-sm md:text-base flex items-center gap-2">
                  <span>min(</span>
                  <span className="text-[#fb7185]">{hoveredCell ? hoveredCell.top : '-'}</span>,
                  <span className="text-[#4ade80]">{hoveredCell ? hoveredCell.left : '-'}</span>,
                  <span className="text-[#60a5fa]">{hoveredCell ? hoveredCell.bottom : '-'}</span>,
                  <span className="text-[#fbbf24]">{hoveredCell ? hoveredCell.right : '-'}</span>
                  <span>) =</span>
                  <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded">{hoveredCell ? hoveredCell.minDist : '-'}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700/50">
                <p className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-2">2. Calculate Final Value</p>
                <div className="font-mono text-emerald-400 font-bold text-base md:text-lg">
                  N ({n}) - minDist ({hoveredCell ? hoveredCell.minDist : '-'}) = <span className="text-white text-xl bg-emerald-500/20 px-2 py-1 rounded">{hoveredCell ? hoveredCell.value : '-'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Pattern22Visualizer;