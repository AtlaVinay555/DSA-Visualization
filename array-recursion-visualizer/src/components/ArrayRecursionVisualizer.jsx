import React, { useState, useEffect, useMemo, useRef } from 'react';

const CustomStyles = () => (
  <style>{`
    @keyframes springIn {
      0% { transform: scale(0.9) translateY(20px); opacity: 0; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    .animate-spring-in {
      animation: springIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
    .stack-enter {
      animation: springIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
  `}</style>
);

const generateRandomArray = (size) => {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
};

// Core Merge Sort Trace Generator
const generateMergeSortTrace = (initialArray) => {
  let idCounter = 0;
  const nodes = [];
  const edges = [];
  const steps = [];
  
  let currentNodeStates = {};
  let currentNodeArrays = {};
  let currentStack = []; // Track the computer's Call Stack!

  const captureStep = (activeId, statusMsg) => {
    steps.push({
      activeId,
      msg: statusMsg,
      nodeStates: { ...currentNodeStates },
      nodeArrays: JSON.parse(JSON.stringify(currentNodeArrays)),
      stackSnapshot: [...currentStack] // Save a copy of the stack at this exact moment
    });
  };

  function recurse(arr, depth) {
    const id = idCounter++;
    const node = { id, original: [...arr], depth, left: null, right: null, x: 0, y: depth * 110 };
    nodes.push(node);

    currentNodeArrays[id] = [...arr];
    currentNodeStates[id] = 'splitting';
    
    // Add to the Call Stack
    const taskName = `Sort [${arr.join(', ')}]`;
    currentStack.push({ id, taskName, type: 'split' });

    captureStep(id, `Let's split this list of ${arr.length} into two smaller halves!`);

    if (arr.length <= 1) {
      currentNodeStates[id] = 'sorted';
      currentStack.pop(); // Remove from stack when done
      captureStep(id, `Only 1 item left! It's already sorted! Easy!`);
      return { ...node, sorted: [...arr] };
    }

    const mid = Math.floor(arr.length / 2);
    
    // Left branch
    captureStep(id, `Pausing this step to go sort the LEFT half first...`);
    const leftNode = recurse(arr.slice(0, mid), depth + 1);
    edges.push({ source: id, target: leftNode.id });
    node.left = leftNode;

    // Right branch
    captureStep(id, `Left half is sorted! Now let's go sort the RIGHT half...`);
    const rightNode = recurse(arr.slice(mid), depth + 1);
    edges.push({ source: id, target: rightNode.id });
    node.right = rightNode;

    currentNodeStates[id] = 'merging';
    currentStack.push({ id, taskName: `Merge [${leftNode.sorted.join(',')}] & [${rightNode.sorted.join(',')}]`, type: 'merge' });
    captureStep(id, `Both halves are ready! Let's stitch them together in order.`);

    // Merge logic
    let l = 0, r = 0;
    const merged = [];
    while (l < leftNode.sorted.length && r < rightNode.sorted.length) {
      if (leftNode.sorted[l] < rightNode.sorted[r]) {
        merged.push(leftNode.sorted[l++]);
      } else {
        merged.push(rightNode.sorted[r++]);
      }
    }
    while (l < leftNode.sorted.length) merged.push(leftNode.sorted[l++]);
    while (r < rightNode.sorted.length) merged.push(rightNode.sorted[r++]);

    currentNodeArrays[id] = merged;
    currentNodeStates[id] = 'sorted';
    currentStack.pop(); // Pop the merge task
    captureStep(id, `Successfully merged! This piece is done.`);

    // Pop the original sort task (it was removed for merge, but logically it's finished here)
    if (currentStack.length > 0 && currentStack[currentStack.length-1].id === id) {
       currentStack.pop();
    }

    return { ...node, sorted: merged };
  }

  const root = recurse(initialArray, 0);

  // Position nodes (X coordinates) using post-order traversal to prevent overlaps
  let leafX = 0;
  const X_SPACING = 60; 
  
  function assignX(node) {
    if (!node.left && !node.right) {
      node.x = leafX;
      leafX += X_SPACING;
    } else {
      if (node.left) assignX(node.left);
      if (node.right) assignX(node.right);
      node.x = (node.left.x + node.right.x) / 2;
    }
  }
  assignX(root);

  // Center the entire tree mathematically around X = 0
  const minX = Math.min(...nodes.map(n => n.x));
  const maxX = Math.max(...nodes.map(n => n.x));
  const offset = (minX + maxX) / 2;
  nodes.forEach(n => n.x -= offset);

  return { nodes, edges, steps };
};

const ArrayRecursionVisualizer = () => {
  const [arraySize, setArraySize] = useState(7);
  const [initialArray, setInitialArray] = useState(() => generateRandomArray(7));
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // We use this unique key to trigger the CSS spring animation whenever the array changes
  const [animationKey, setAnimationKey] = useState(Date.now());
  const playIntervalRef = useRef(null);

  // Re-run the trace generator only when the initial array changes
  const traceData = useMemo(() => generateMergeSortTrace(initialArray), [initialArray]);
  const maxSteps = traceData.steps.length;

  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setStepIndex((prev) => {
          if (prev >= maxSteps - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000); // 1000ms gives time to read the kid-friendly text and watch the stack
    } else {
      clearInterval(playIntervalRef.current);
    }
    return () => clearInterval(playIntervalRef.current);
  }, [isPlaying, maxSteps]);

  // Handlers
  const handleShuffle = () => {
    setInitialArray(generateRandomArray(arraySize));
    setStepIndex(0);
    setIsPlaying(false);
    setAnimationKey(Date.now());
  };

  const handleSizeChange = (e) => {
    const newSize = parseInt(e.target.value);
    setArraySize(newSize);
    setInitialArray(generateRandomArray(newSize));
    setStepIndex(0);
    setIsPlaying(false);
    setAnimationKey(Date.now());
  };

  const currentStep = traceData.steps[stepIndex] || traceData.steps[0];
  const { activeId, msg, nodeStates, nodeArrays, stackSnapshot } = currentStep;

  // ViewBox calculation to keep the tree perfectly framed
  const svgMinX = Math.min(...traceData.nodes.map(n => n.x)) - 120;
  const svgMaxX = Math.max(...traceData.nodes.map(n => n.x)) + 120;
  const svgMinY = -40;
  const svgMaxY = Math.max(...traceData.nodes.map(n => n.y)) + 80;
  const viewBox = `${svgMinX} ${svgMinY} ${svgMaxX - svgMinX} ${svgMaxY - svgMinY}`;

  const renderArrayBox = (arr, state, isActive) => {
    const boxW = 28;
    const boxH = 34;
    const totalW = arr.length * boxW;
    const startX = -totalW / 2;

    let bgColor = 'fill-slate-800';
    let strokeColor = 'stroke-slate-600';
    let textColor = 'fill-slate-400';

    if (state === 'splitting') {
      bgColor = 'fill-rose-900/80';
      strokeColor = 'stroke-rose-500/80';
      textColor = 'fill-rose-100';
    } else if (state === 'merging') {
      bgColor = 'fill-sky-900/80';
      strokeColor = 'stroke-sky-400/80';
      textColor = 'fill-sky-100';
    } else if (state === 'sorted') {
      bgColor = 'fill-emerald-900/80';
      strokeColor = 'stroke-emerald-500/80';
      textColor = 'fill-emerald-100';
    }

    if (isActive) strokeColor = 'stroke-white';

    return (
      <g transform={`translate(${startX}, ${-boxH / 2})`} className="transition-colors duration-500">
        {/* Glow effect for active array block */}
        {isActive && (
          <rect 
            x={-8} y={-8} width={totalW + 16} height={boxH + 16} rx="10"
            className="fill-white/20 blur-md animate-pulse"
          />
        )}
        
        {arr.map((val, i) => (
          <g key={i} transform={`translate(${i * boxW}, 0)`}>
            <rect 
              width={boxW} height={boxH} 
              className={`transition-colors duration-500 ${bgColor} ${strokeColor} drop-shadow-md`}
              strokeWidth={isActive ? "2" : "1"}
              rx="6"
            />
            {/* Inner highlight for 3D kid-block effect */}
            <rect x="2" y="2" width={boxW-4} height="4" rx="2" className="fill-white/10" />
            <text 
              x={boxW / 2} y={boxH / 2 + 2} 
              textAnchor="middle" dominantBaseline="central"
              className={`font-mono text-[13px] font-extrabold transition-colors duration-500 ${textColor}`}
            >
              {val}
            </text>
          </g>
        ))}
      </g>
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center py-8 px-4 font-sans overflow-x-hidden">
      <CustomStyles />
      
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-purple-400 to-sky-400 drop-shadow-sm mb-3">
          Merge Sort: Divide & Conquer
        </h1>
        <p className="text-slate-400 font-medium text-base max-w-3xl mx-auto">
          Watch how the computer breaks a big problem down into tiny, easy pieces!
        </p>
      </div>

      {/* Control Panel */}
      <div className="flex flex-wrap items-center justify-center gap-5 bg-slate-900 border border-slate-700/60 p-4 rounded-2xl shadow-xl w-full max-w-5xl mb-6">
        <div className="flex items-center gap-3 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
          <label className="font-bold text-slate-300 text-sm tracking-wide">
            Items: <span className="text-sky-400">{arraySize}</span>
          </label>
          <input
            type="range" min="3" max="14" value={arraySize} onChange={handleSizeChange}
            className="w-28 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400"
          />
        </div>

        <button onClick={handleShuffle} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-sm font-bold transition-all shadow-md active:scale-95">
          🔀 New Blocks
        </button>

        <div className="w-px h-8 bg-slate-700 hidden sm:block"></div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setStepIndex(Math.max(0, stepIndex - 1))}
            disabled={stepIndex === 0}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-bold transition-all"
          >
            ◀ Back
          </button>
          
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={stepIndex >= maxSteps - 1}
            className={`px-6 py-2 rounded-lg text-sm font-black transition-all shadow-[0_0_15px_rgba(0,0,0,0.3)] ${
              isPlaying 
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 hover:bg-rose-500/30' 
                : 'bg-sky-500 text-white border border-sky-400 hover:bg-sky-400 hover:scale-105'
            } disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100`}
          >
            {isPlaying ? '⏸ Pause' : '▶ Auto Play'}
          </button>

          <button
            onClick={() => setStepIndex(Math.min(maxSteps - 1, stepIndex + 1))}
            disabled={stepIndex >= maxSteps - 1}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-bold transition-all"
          >
            Next ▶
          </button>
        </div>
      </div>

      {/* Progress & Kid-Friendly Status Message */}
      <div className="w-full max-w-5xl flex flex-col items-center gap-3 mb-6">
        <div className="px-8 py-3 bg-indigo-950/60 border border-indigo-500/30 rounded-2xl shadow-lg transform transition-all duration-300">
          <span className="text-lg md:text-xl text-indigo-100 font-bold tracking-wide flex items-center gap-3">
             🤖 {msg}
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden shadow-inner border border-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-rose-400 via-purple-400 to-sky-400 transition-all duration-500 ease-out"
            style={{ width: `${((stepIndex + 1) / maxSteps) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="w-full max-w-7xl flex flex-col xl:flex-row items-stretch justify-center gap-6" key={animationKey}>
        
        {/* Main SVG Tree Visualization */}
        <div className="flex-1 bg-slate-900 border border-slate-700/60 rounded-3xl overflow-hidden relative min-h-[500px] flex items-center justify-center p-4 shadow-2xl animate-spring-in">
          
          <div className="absolute top-4 left-4 flex flex-col gap-2 text-xs font-bold text-slate-300 bg-slate-950/90 px-4 py-3 rounded-xl border border-slate-700/50 backdrop-blur-md z-10 shadow-lg">
            <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded bg-rose-600 border border-rose-400 shadow-[0_0_8px_rgba(225,29,72,0.6)]"></div> Splitting Apart</div>
            <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded bg-sky-600 border border-sky-400 shadow-[0_0_8px_rgba(2,132,199,0.6)]"></div> Stitching Together</div>
            <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded bg-emerald-600 border border-emerald-400 shadow-[0_0_8px_rgba(5,150,105,0.6)]"></div> Sorted!</div>
          </div>

          <svg className="w-full h-full max-h-[750px] drop-shadow-xl" viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
            {/* Edges Layer */}
            <g>
              {traceData.edges.map(edge => {
                const targetStatus = nodeStates[edge.target] || 'idle';
                const sourceStatus = nodeStates[edge.source] || 'idle';
                
                const isVisible = targetStatus !== 'idle' && targetStatus !== undefined;
                const isMergingUp = sourceStatus === 'merging' && targetStatus === 'sorted';

                const sourceNode = traceData.nodes.find(n => n.id === edge.source);
                const targetNode = traceData.nodes.find(n => n.id === edge.target);

                return (
                  <path
                    key={`${edge.source}-${edge.target}`}
                    d={`M ${sourceNode.x} ${sourceNode.y + 20} C ${sourceNode.x} ${sourceNode.y + 60}, ${targetNode.x} ${targetNode.y - 60}, ${targetNode.x} ${targetNode.y - 20}`}
                    style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 600ms ease, stroke 600ms ease' }}
                    className={`fill-none ${
                      isMergingUp ? 'stroke-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]' : 'stroke-slate-600'
                    }`}
                    strokeWidth={isMergingUp ? "4" : "2"}
                    strokeDasharray={isMergingUp ? "none" : "5 5"}
                  />
                );
              })}
            </g>

            {/* Nodes Layer */}
            <g>
              {traceData.nodes.map(node => {
                const state = nodeStates[node.id] || 'idle';
                const isActive = activeId === node.id;
                const currentArr = nodeArrays[node.id] || node.original;
                
                const isVisible = state !== 'idle';
                const transformStyle = {
                  transition: 'all 600ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  opacity: isVisible ? 1 : 0,
                };

                return (
                  <g key={node.id} style={transformStyle} transform={`translate(${node.x}, ${isVisible ? node.y : node.y - 30}) scale(${isVisible ? 1 : 0.4})`}>
                    {renderArrayBox(currentArr, state, isActive)}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="w-full xl:w-80 bg-slate-900 border border-slate-700/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-spring-in">
          <div className="bg-slate-950 py-4 border-b border-slate-800 text-center shadow-md relative z-10">
            <h2 className="text-sm font-black text-slate-300 uppercase tracking-widest">
              Computer's To-Do List
            </h2>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">(The Call Stack)</p>
          </div>
          
          <div className="flex-1 p-5 flex flex-col justify-end gap-3 min-h-[300px] overflow-hidden relative">
             {stackSnapshot.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 opacity-60">
                   <div className="text-4xl mb-2">🎉</div>
                   <p className="font-bold text-sm uppercase tracking-wider">All Done!</p>
                </div>
             )}

             {stackSnapshot.map((frame, idx) => {
               const isTop = idx === stackSnapshot.length - 1;
               const isMerge = frame.type === 'merge';
               
               // Dynamic coloring based on task type and active status
               let frameClass = "bg-slate-800 border-slate-600 text-slate-400";
               if (isTop) {
                  frameClass = isMerge 
                    ? "bg-sky-500/20 border-sky-400 text-sky-100 shadow-[0_0_15px_rgba(56,189,248,0.3)] scale-105" 
                    : "bg-rose-500/20 border-rose-400 text-rose-100 shadow-[0_0_15px_rgba(225,29,72,0.3)] scale-105";
               }

               return (
                 <div 
                   key={`${frame.id}-${idx}`} 
                   className={`stack-enter border-2 rounded-xl py-3 px-4 transition-all duration-300 ease-out origin-bottom flex items-center justify-center ${frameClass}`}
                   style={{ zIndex: stackSnapshot.length - idx }}
                 >
                   <span className="font-mono text-xs md:text-sm font-bold text-center">
                     {frame.taskName}
                   </span>
                 </div>
               );
             })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ArrayRecursionVisualizer;