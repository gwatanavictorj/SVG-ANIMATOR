/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Mascot } from './components/Mascot';
import { toPng, toSvg, toJpeg } from 'html-to-image';
import { Undo2, Redo2 } from 'lucide-react';

export default function App() {
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [canvasPan, setCanvasPan] = useState({ x: 0, y: 0 });
  const [mascotZoom, setMascotZoom] = useState(1);
  const [mascotPan, setMascotPan] = useState({ x: 0, y: 0 });
  
  const frameRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const [isExportTransparent, setIsExportTransparent] = useState(false);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  
  const handleExport = async (format: 'png' | 'svg' | 'jpg' | 'video' | 'gif') => {
    if (!frameRef.current) return;
    
    setIsExporting(true);
    setExportProgress(10);

    // If video/gif, play sequence first
    if (format === 'video' || format === 'gif') {
      try {
        const response = await fetch('/api/render', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ format, actions: selectedActions }),
        });
        
        if (!response.ok) throw new Error('Rendering failed');
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mascot-export.${format === 'video' ? 'mp4' : 'gif'}`;
        link.click();
        
        setExportProgress(100);
      } catch (error) {
        console.error('Rendering error:', error);
        setIsExporting(false);
        setExportProgress(0);
        return;
      }
    } else {
        // Existing image export logic...
        setExportProgress(20);
        
        const options = {
            backgroundColor: isExportTransparent ? 'transparent' : 'white',
        };

        setExportProgress(50);

        let dataUrl;
        if (format === 'png') {
            dataUrl = await toPng(frameRef.current, options);
        } else if (format === 'jpg') {
            dataUrl = await toJpeg(frameRef.current, options);
        } else {
            dataUrl = await toSvg(frameRef.current, options);
        }
        
        setExportProgress(80);

        const link = document.createElement('a');
        link.download = `mascot-export.${format}`;
        link.href = dataUrl;
        link.click();
        
        setExportProgress(100);
    }
    
    setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
    }, 500);
  };

  const handleWheel = (e: React.WheelEvent, isFrame: boolean) => {
    e.preventDefault();
    const zoomIntensity = 0.001;
    const delta = -e.deltaY * zoomIntensity;
    const factor = Math.exp(delta);

    if (isFrame) {
        setMascotZoom(prev => Math.max(0.1, Math.min(prev * factor, 5)));
    } else {
        setCanvasZoom(prev => Math.max(0.1, Math.min(prev * factor, 5)));
    }
  };

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const resetToDefault = () => {
    setCanvasZoom(1);
    setCanvasPan({ x: 0, y: 0 });
    setMascotZoom(1);
    setMascotPan({ x: 0, y: 0 });
    setRotation(0);
    setShowGlasses(true);
    setShowHeadphones(true);
    setGlassesOpacity(1);
    setGlassStyle('techy');
    setMood('happy');
    setPresetIndex(0);
    setAspectRatio('aspect-square');
    setBackgroundColor('bg-neutral-100');
    setBodyColor('#58CC02');
    setWingColor('#46A302');
  };
  
  const [showGlasses, setShowGlasses] = useState(true);
  const [showHeadphones, setShowHeadphones] = useState(true);
  const [glassesOpacity, setGlassesOpacity] = useState(1);
  const [glassStyle, setGlassStyle] = useState<'techy' | 'sporty' | 'geeky' | 'influencing'>('techy');
  const [mood, setMood] = useState<'happy' | 'cool' | 'excited'>('happy');
  const [presetIndex, setPresetIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState('aspect-square');
  const [backgroundColor, setBackgroundColor] = useState('bg-neutral-100');
  const [isFrameVisible, setIsFrameVisible] = useState(true);
  const [activeSidebar, setActiveSidebar] = useState<'none' | 'tools' | 'customize' | 'export'>('none');
  const [bodyColor, setBodyColor] = useState('#58CC02');
  const [wingColor, setWingColor] = useState('#46A302');

  const presets = [
    { name: 'Original', glasses: true, headphones: true, style: 'techy' as const, body: '#58CC02', wing: '#46A302' },
    { name: 'Casual', glasses: true, headphones: true, style: 'techy' as const, body: '#58CC02', wing: '#46A302' },
    { name: 'Sporty', glasses: false, headphones: false, style: 'sporty' as const, body: '#00A8FF', wing: '#007BFF' },
    { name: 'Party', glasses: true, headphones: false, style: 'influencing' as const, body: '#58CC02', wing: '#46A302' },
  ];

  const cyclePreset = () => {
    const nextIndex = (presetIndex + 1) % presets.length;
    setPresetIndex(nextIndex);
    setShowGlasses(presets[nextIndex].glasses);
    setShowHeadphones(presets[nextIndex].headphones);
    setGlassStyle(presets[nextIndex].style);
    setBodyColor(presets[nextIndex].body);
    setWingColor(presets[nextIndex].wing);
  };
  
  const playSound = (type: string) => {
    console.log(`Playing sound for: ${type}`);
  };

  const mainControls = useAnimation();
  const wingControls = useAnimation();
  const tailControls = useAnimation();
  const feetControls = useAnimation();

  const playAnimation = async (type: string) => {
    playSound(type);
    switch (type) {
      case 'jump':
        await Promise.all([
          mainControls.start({ y: [0, -50, 0], transition: { duration: 0.5 } }),
          feetControls.start({ y: [0, -50, 0], transition: { duration: 0.5 } }),
        ]);
        break;
      case 'fly':
        const flyY = { y: [0, -150, 0], transition: { duration: 0.8 } };
        await Promise.all([
          mainControls.start(flyY),
          feetControls.start(flyY),
          wingControls.start({ rotate: [0, 45, -45, 0], transition: { duration: 0.2, repeat: 8 } }),
          tailControls.start({ rotate: [0, 10, -10, 0], transition: { duration: 0.2, repeat: 8 } }),
        ]);
        break;
      case 'wave':
        await wingControls.start({ rotate: [0, 20, -20, 0], transition: { duration: 0.5, repeat: 2 } });
        break;
      case 'dance':
        await Promise.all([
          mainControls.start({ y: [0, -20, 0], rotate: [0, 5, -5, 0], transition: { duration: 0.4, repeat: 4 } }),
        ]);
        break;
    }
  };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 0.1;
      const panStep = 20;
      if (e.key === '+') setCanvasZoom(prev => Math.min(prev + step, 5));
      if (e.key === '-') setCanvasZoom(prev => Math.max(prev - step, 0.1));
      if (e.key === 'ArrowUp') setCanvasPan(prev => ({...prev, y: prev.y - panStep}));
      if (e.key === 'ArrowDown') setCanvasPan(prev => ({...prev, y: prev.y + panStep}));
      if (e.key === 'ArrowLeft') setCanvasPan(prev => ({...prev, x: prev.x - panStep}));
      if (e.key === 'ArrowRight') setCanvasPan(prev => ({...prev, x: prev.x + panStep}));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen flex-col bg-neutral-100 overflow-hidden text-neutral-900">

      {/* Top Toolbar */}
      <div className="h-16 flex-none bg-white border-b border-neutral-200 flex items-center justify-between px-6">
        <div className="flex gap-2">
           <button onClick={() => setActiveSidebar(activeSidebar === 'tools' ? 'none' : 'tools')} className={`px-3 py-1.5 text-xs rounded font-medium ${activeSidebar === 'tools' ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-800'} hover:bg-neutral-700`}>
             {activeSidebar === 'tools' ? 'Hide Properties' : 'Properties'}
           </button>
           <button onClick={() => setActiveSidebar(activeSidebar === 'customize' ? 'none' : 'customize')} className={`px-3 py-1.5 text-xs rounded font-medium ${activeSidebar === 'customize' ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-800'} hover:bg-neutral-700`}>
             {activeSidebar === 'customize' ? 'Hide Customize' : 'Customize'}
           </button>
           <button onClick={() => setActiveSidebar(activeSidebar === 'export' ? 'none' : 'export')} className={`px-3 py-1.5 text-xs rounded font-medium ${activeSidebar === 'export' ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-800'} hover:bg-neutral-700`}>
             {activeSidebar === 'export' ? 'Hide Export' : 'Export'}
           </button>
        </div>
        <div className="flex gap-3 items-center">
           <button className="p-1.5 bg-neutral-100 hover:bg-neutral-200 rounded"><Undo2 size={16} /></button>
           <button className="p-1.5 bg-neutral-100 hover:bg-neutral-200 rounded"><Redo2 size={16} /></button>
           <label className="flex items-center gap-2">
             <span className="text-xs font-medium">Canvas Zoom</span>
             <input type="range" min="0.1" max="5" step="0.1" value={canvasZoom} onChange={(e) => setCanvasZoom(parseFloat(e.target.value))} className="w-20" />
           </label>
           <button onClick={() => setCanvasZoom(1)} className="text-xs px-2 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded">Reset</button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Workspace */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Area */}
          <div className="flex-1 overflow-auto bg-neutral-100">
            <div 
              ref={canvasRef}
              onWheel={(e) => handleWheel(e, false)}
              style={{ 
                transform: `scale(${canvasZoom}) translate(${canvasPan.x}px, ${canvasPan.y}px)`,
                transformOrigin: 'center center',
                minHeight: '100%',
                minWidth: '100%'
              }}
              className="flex items-center justify-center p-8"
            >
              <div className={`w-96 ${isFrameVisible ? `${aspectRatio} ${backgroundColor} shadow-2xl rounded-lg overflow-hidden` : ''} flex items-center justify-center transition-all duration-300`}
                   onWheel={(e) => {
                     e.stopPropagation();
                     handleWheel(e, true);
                   }}
                   ref={frameRef}
              >
                <motion.div 
                  drag
                  dragConstraints={isFrameVisible ? { left: -100, right: 100, top: -100, bottom: 100 } : { left: -500, right: 500, top: -500, bottom: 500 }}
                  animate={{ rotate: rotation, scale: mascotZoom, x: mascotPan.x, y: mascotPan.y }}
                  className="w-64 h-64"
                >
                  <Mascot 
                    mainControls={mainControls} 
                    wingControls={wingControls} 
                    tailControls={tailControls} 
                    feetControls={feetControls} 
                    showGlasses={showGlasses} 
                    showHeadphones={showHeadphones} 
                    glassesOpacity={glassesOpacity} 
                    glassStyle={glassStyle} 
                    mood={mood} 
                    bodyColor={bodyColor}
                    wingColor={wingColor}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Unified Sidebar */}
        {activeSidebar !== 'none' && (
          <div className="w-64 bg-white border-l border-neutral-200 flex flex-col p-4 gap-4 overflow-y-auto">
            {activeSidebar === 'tools' ? (
              <>
                <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Properties</h2>
                <button onClick={() => setIsFrameVisible(!isFrameVisible)} className="w-full text-xs px-2 py-1.5 bg-neutral-800 text-white hover:bg-neutral-700 rounded transition-colors">
                   {isFrameVisible ? 'Hide Frame' : 'Show Frame'}
                </button>
                
                <div className="pt-4 border-t space-y-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-600 block mb-1">Frame Size</span>
                    <select value={aspectRatio} onChange={(e) => {
                      setAspectRatio(e.target.value);
                      if (e.target.value === 'aspect-square') setZoom(1);
                      else if (e.target.value === 'aspect-[3/4]') setZoom(0.85);
                      else if (e.target.value === 'aspect-[4/5]') setZoom(0.85);
                      else if (e.target.value === 'aspect-[9/16]') setZoom(0.7);
                      else if (e.target.value === 'aspect-[16/9]') setZoom(0.8);
                      else if (e.target.value === 'aspect-[21/9]') setZoom(0.6);
                    }} className="w-full text-xs border border-neutral-200 rounded p-1.5">
                      <option value="aspect-square">1:1</option>
                      <option value="aspect-[3/4]">3:4</option>
                      <option value="aspect-[4/5]">4:5</option>
                      <option value="aspect-[9/16]">9:16</option>
                      <option value="aspect-[16/9]">16:9</option>
                      <option value="aspect-[21/9]">21:9</option>
                    </select>
                  </label>
                  {isFrameVisible && (
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-600 block mb-1">Mascot Zoom</span>
                      <input type="range" min="0.1" max="5" step="0.1" value={mascotZoom} onChange={(e) => setMascotZoom(parseFloat(e.target.value))} className="w-full" />
                    </label>
                  )}
                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-600 block mb-1">Rotate</span>
                    <input type="range" min="-180" max="180" value={rotation} onChange={(e) => setRotation(parseInt(e.target.value))} className="w-full" />
                  </label>
                  <button onClick={() => setRotation(0)} className="w-full text-xs px-2 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded">Reset Rotation</button>
                </div>
                
                <div className="pt-4 border-t space-y-2">
                  <label className="text-xs font-semibold text-neutral-600">Frame Background</label>
                  <div className="flex gap-2">
                      {['bg-neutral-100', 'bg-blue-200', 'bg-green-200', 'bg-pink-200'].map(color => (
                      <button key={color} onClick={() => setBackgroundColor(color)} className={`w-8 h-8 rounded-full border-2 ${backgroundColor === color ? 'border-neutral-900' : 'border-neutral-200'} ${color}`} />
                      ))}
                  </div>
                </div>
              </>
            ) : activeSidebar === 'export' ? (
              <>
                <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Export</h2>
                <div className="space-y-4">
                  <label className="flex items-center gap-2 p-2 bg-neutral-100 rounded hover:bg-neutral-200 transition-colors">
                     <input type="checkbox" checked={isExportTransparent} onChange={(e) => setIsExportTransparent(e.target.checked)} />
                     <span className="text-xs">Transparent Background</span>
                  </label>
                  
                  {isExporting && (
                    <div className="w-full bg-neutral-200 rounded-full h-2">
                        <div className="bg-neutral-900 h-2 rounded-full transition-all duration-300" style={{ width: `${exportProgress}%` }}></div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-neutral-600">Select Actions</h3>
                    {['jump', 'wave', 'fly', 'dance'].map(action => (
                       <label key={action} className="flex items-center gap-2 text-xs">
                         <input 
                           type="checkbox" 
                           checked={selectedActions.includes(action)}
                           onChange={(e) => {
                             if (e.target.checked) setSelectedActions([...selectedActions, action]);
                             else setSelectedActions(selectedActions.filter(a => a !== action));
                           }}
                         />
                         {action.charAt(0).toUpperCase() + action.slice(1)}
                       </label>
                    ))}
                  </div>

                  <button onClick={() => handleExport('png')} className="w-full text-xs px-2 py-2 bg-neutral-900 text-white hover:bg-neutral-800 rounded transition-colors">Export PNG</button>
                  <button onClick={() => handleExport('svg')} className="w-full text-xs px-2 py-2 bg-neutral-900 text-white hover:bg-neutral-800 rounded transition-colors">Export SVG</button>
                  <button onClick={() => handleExport('jpg')} className="w-full text-xs px-2 py-2 bg-neutral-900 text-white hover:bg-neutral-800 rounded transition-colors">Export JPG</button>
                  <button onClick={() => handleExport('video')} className="w-full text-xs px-2 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors">Export Video</button>
                  <button onClick={() => handleExport('gif')} className="w-full text-xs px-2 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded transition-colors">Export GIF</button>
               </div>
              </>
            ) : (
              <>
                {/* Customization Section */}
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Customization</h2>
                  <button onClick={resetToDefault} className="text-[10px] px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors">Reset</button>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-neutral-600">Character Colors</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[10px] text-neutral-400 mb-1">Body</p>
                      <div className="flex gap-1 flex-wrap">
                        {['#58CC02', '#00A8FF', '#FFD54F'].map(color => (
                          <button key={color} onClick={() => setBodyColor(color)} className={`w-6 h-6 rounded-full border-2 ${bodyColor === color ? 'border-neutral-900' : 'border-neutral-200'}`} style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-400 mb-1">Wings</p>
                      <div className="flex gap-1 flex-wrap">
                        {['#46A302', '#007BFF', '#FBC02D'].map(color => (
                          <button key={color} onClick={() => setWingColor(color)} className={`w-6 h-6 rounded-full border-2 ${wingColor === color ? 'border-neutral-900' : 'border-neutral-200'}`} style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
      
                <div className="space-y-2 pt-2 border-t">
                  <button onClick={() => setShowGlasses(!showGlasses)} className="w-full text-xs px-2 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded text-left transition-colors">{showGlasses ? 'Hide Glasses' : 'Show Glasses'}</button>
                  <button onClick={() => setShowHeadphones(!showHeadphones)} className="w-full text-xs px-2 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded text-left transition-colors">{showHeadphones ? 'Hide Headphones' : 'Show Headphones'}</button>
                  <div className="text-xs pt-1">
                     <label className="block mb-1">Opacity: {glassesOpacity.toFixed(1)}</label>
                     <input type="range" min="0" max="1" step="0.1" value={glassesOpacity} onChange={(e) => setGlassesOpacity(parseFloat(e.target.value))} className="w-full"/>
                  </div>
                  <select onChange={(e) => setGlassStyle(e.target.value as any)} value={glassStyle} className="w-full text-xs border border-neutral-200 rounded p-1.5">
                    <option value="techy">Techy</option>
                    <option value="sporty">Sporty</option>
                    <option value="geeky">Geeky</option>
                    <option value="influencing">Influencing</option>
                  </select>
                  <select onChange={(e) => setMood(e.target.value as any)} value={mood} className="w-full text-xs border border-neutral-200 rounded p-1.5">
                    <option value="happy">Happy</option>
                    <option value="cool">Cool</option>
                    <option value="excited">Excited</option>
                  </select>
                </div>
      
                {/* Actions Section */}
                <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider pt-4 border-t">Actions</h2>
                <div className="grid grid-cols-2 gap-2">
                  {['jump', 'wave', 'fly', 'dance'].map(action => (
                    <button key={action} onClick={() => playAnimation(action)} className="px-3 py-2 bg-neutral-900 text-white text-xs rounded-lg capitalize hover:bg-neutral-800 shadow">
                      {action}
                    </button>
                  ))}
                </div>
                
                <div className="pt-4 border-t space-y-2">
                    <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Presets</h2>
                    <button onClick={cyclePreset} className="w-full text-left px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs rounded-lg border border-neutral-300 transition-colors">
                      Load: {presets[presetIndex].name}
                    </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

