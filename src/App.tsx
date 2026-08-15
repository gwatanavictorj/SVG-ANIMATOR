/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, useAnimation, useMotionValue } from 'motion/react';
import { Mascot } from './components/Mascot';
import { toPng, toSvg, toJpeg } from 'html-to-image';
import { Undo2, Redo2, Zap, Sliders, Frame, Palette, Download, Plus, X, Hand } from 'lucide-react';
import { ProjectData } from './types';

export default function App() {
  const mascotGreen = '#3DD820';
  const mascotWingGreen = '#2DA810';

  const createDefaultProject = (name: string = 'Untitled Project'): ProjectData => ({
    projectName: name,
    bodyColor: mascotGreen,
    wingColor: mascotWingGreen,
    canvasZoom: 1,
    canvasPan: { x: 0, y: 0 },
    mascotZoom: 1,
    mascotPan: { x: 0, y: 0 },
    rotation: 0,
    showGlasses: true,
    showHeadphones: true,
    glassesOpacity: 1,
    glassStyle: 'techy',
    mood: 'happy',
    aspectRatio: 'aspect-square',
    backgroundColor: 'bg-neutral-100',
    isFrameVisible: true,
  });

  const [projects, setProjects] = useState<ProjectData[]>([createDefaultProject()]);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [canvasPan, setCanvasPan] = useState({ x: 0, y: 0 });
  const [isPanningEnabled, setIsPanningEnabled] = useState(false);

  const activeProject = projects[activeProjectIndex];
  
  const updateActiveProject = (updates: Partial<ProjectData>) => {
    setProjects(prev => prev.map((p, i) => i === activeProjectIndex ? { ...p, ...updates } : p));
  };
  
  const [isExportTransparent, setIsExportTransparent] = useState(false);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [activeSidebar, setActiveSidebar] = useState<'none' | 'tools' | 'customize' | 'export' | 'frame' | 'actions'>('none');
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [showProperties, setShowProperties] = useState(false);
  
  const frameRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addProject = () => {
    const newProject = createDefaultProject(`Project ${projects.length + 1}`);
    const nextProjects = [...projects, newProject];
    setProjects(nextProjects);
    setActiveProjectIndex(nextProjects.length - 1);
  };

  const removeProject = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (projects.length === 1) return;
    setProjects(prev => prev.filter((_, i) => i !== index));
    if (activeProjectIndex >= projects.length - 1) setActiveProjectIndex(projects.length - 2);
    else if (activeProjectIndex > index) setActiveProjectIndex(activeProjectIndex - 1);
  };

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
        updateActiveProject({ mascotZoom: Math.max(0.1, Math.min(activeProject.mascotZoom * factor, 5)) });
    } else {
        updateActiveProject({ canvasZoom: Math.max(0.1, Math.min(activeProject.canvasZoom * factor, 5)) });
    }
  };

  const resetToDefault = () => {
    updateActiveProject(createDefaultProject(activeProject.projectName));
  };
  
  const presets = [
    { name: 'Original', glasses: true, headphones: true, style: 'techy' as const, body: mascotGreen, wing: mascotWingGreen },
    { name: 'Casual', glasses: true, headphones: true, style: 'techy' as const, body: mascotGreen, wing: mascotWingGreen },
    { name: 'Sporty', glasses: false, headphones: false, style: 'sporty' as const, body: '#00A8FF', wing: '#007BFF' },
    { name: 'Party', glasses: true, headphones: false, style: 'influencing' as const, body: mascotGreen, wing: mascotWingGreen },
  ];

  const palettes = [
    { name: 'Original', body: mascotGreen, wing: mascotWingGreen, frame: 'bg-neutral-100' },
    { name: 'Ocean', body: '#00A8FF', wing: '#007BFF', frame: 'bg-blue-100' },
    { name: 'Sun', body: '#FFD54F', wing: '#FFB300', frame: 'bg-yellow-50' },
    { name: 'Berry', body: '#E91E63', wing: '#C2185B', frame: 'bg-pink-50' },
    { name: 'Purple', body: '#9C27B0', wing: '#7B1FA2', frame: 'bg-purple-100' },
    { name: 'Orange', body: '#FF9800', wing: '#F57C00', frame: 'bg-orange-50' },
    { name: 'Teal', body: '#009688', wing: '#00796B', frame: 'bg-teal-100' },
  ];

  const [presetIndex, setPresetIndex] = useState(0);

  const applyPalette = (palette: typeof palettes[0]) => {
      updateActiveProject({ bodyColor: palette.body, wingColor: palette.wing, backgroundColor: palette.frame });
  };

  const cyclePreset = () => {
    const nextIndex = (presetIndex + 1) % presets.length;
    setPresetIndex(nextIndex);
    updateActiveProject({ 
        showGlasses: presets[nextIndex].glasses,
        showHeadphones: presets[nextIndex].headphones,
        glassStyle: presets[nextIndex].style,
        bodyColor: presets[nextIndex].body,
        wingColor: presets[nextIndex].wing
    });
  };
  
  const saveProject = () => {
    const data = JSON.stringify(activeProject);
    const blob = new Blob([data], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeProject.projectName}.json`;
    link.click();
    setIsFileMenuOpen(false);
  };

  const loadProject = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = JSON.parse(e.target?.result as string) as ProjectData;
      updateActiveProject(data);
    };
    reader.readAsText(file);
    setIsFileMenuOpen(false);
  };

  const isCanvasDragging = useRef(false);
  const isMascotDragging = useRef(false);
  const canvasX = useMotionValue(activeProject.canvasPan.x);
  const canvasY = useMotionValue(activeProject.canvasPan.y);
  const mascotX = useMotionValue(activeProject.mascotPan.x);
  const mascotY = useMotionValue(activeProject.mascotPan.y);

  const mainControls = useAnimation();
  const wingControls = useAnimation();
  const tailControls = useAnimation();
  const feetControls = useAnimation();

  React.useEffect(() => {
    if (!isCanvasDragging.current) {
        canvasX.set(activeProject.canvasPan.x);
        canvasY.set(activeProject.canvasPan.y);
    }
    if (!isMascotDragging.current) {
        console.log("Setting mascotX/Y from state:", activeProject.mascotPan.x, activeProject.mascotPan.y);
        mascotX.set(activeProject.mascotPan.x);
        mascotY.set(activeProject.mascotPan.y);
    }
  }, [activeProject.canvasPan.x, activeProject.canvasPan.y, activeProject.mascotPan.x, activeProject.mascotPan.y, canvasX, canvasY, mascotX, mascotY]);

  const playAnimation = async (type: string) => {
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
          wingControls.start({ rotate: [0, 20, -20, 0], transition: { duration: 0.5, repeat: 2 } }),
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
    <div className="flex h-screen flex-col bg-[#1E1E1E] overflow-hidden text-neutral-300">

        {/* Top Toolbar */}
        <div className="h-12 flex-none bg-[#2C2C2C] border-b border-[#3E3E3E] flex items-center justify-between px-2">
          <div className="flex gap-2 items-center h-full">
            {/* File Menu (Separate) */}
            <div className="relative">
              <button onClick={() => setIsFileMenuOpen(!isFileMenuOpen)} className="p-2 text-neutral-300 hover:bg-[#3E3E3E] rounded">
                <div className="w-5 h-5 bg-purple-600 rounded-full" />
              </button>
              {isFileMenuOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#2C2C2C] border border-[#3E3E3E] rounded shadow-lg z-50 text-neutral-300">
                    <button className="block w-full text-left px-4 py-2 text-xs hover:bg-[#3E3E3E]" onClick={() => { setIsFileMenuOpen(false); resetToDefault(); }}>New Project</button>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={(e) => {
                      if (e.target.files?.[0]) loadProject(e.target.files[0]);
                    }} />
                    <button className="block w-full text-left px-4 py-2 text-xs hover:bg-[#3E3E3E]" onClick={() => fileInputRef.current?.click()}>Upload Project</button>
                    <button className="block w-full text-left px-4 py-2 text-xs hover:bg-[#3E3E3E]" onClick={saveProject}>Save Project</button>
                    <button className="block w-full text-left px-4 py-2 text-xs hover:bg-[#3E3E3E]" onClick={() => { setIsFileMenuOpen(false); setShowProperties(true); }}>View Project Properties</button>
                </div>
              )}
            </div>

            {/* Tabs */}
            {projects.map((project, index) => (
              <div 
                key={index}
                onClick={() => setActiveProjectIndex(index)}
                className={`flex items-center gap-2 rounded-t-lg px-3 h-full items-center border-t border-l border-r border-[#3E3E3E] cursor-pointer ${activeProjectIndex === index ? 'bg-[#3E3E3E]' : 'bg-[#2C2C2C]'}`}
              >
                <input 
                  type="text" 
                  value={project.projectName} 
                  onChange={(e) => {
                      const newProjects = [...projects];
                      newProjects[index].projectName = e.target.value;
                      setProjects(newProjects);
                  }}
                  className="font-medium text-sm text-white bg-transparent border-none focus:outline-none w-24" 
                />
                <button title="Close Tab" onClick={(e) => removeProject(index, e)} className="text-neutral-400 hover:text-white">
                  <X size={14} />
                </button>
              </div>
            ))}
            {/* Add Tab Button */}
            <button title="New Project" onClick={addProject} className="p-1.5 text-neutral-400 hover:text-white hover:bg-[#3E3E3E] rounded-md">
                <Plus size={16} />
            </button>
          </div>

          <div className="flex items-center">
         </div>
       </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Workspace */}
        <div className="flex-1 flex flex-col bg-[#121212]">
            {/* Canvas Area */}
          <div className="flex-1 overflow-auto">
                <motion.div 
                key={activeProjectIndex}
                style={{ x: canvasX, y: canvasY }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, scale: activeProject.canvasZoom }}
                transition={{ opacity: { duration: 0.3 }, scale: { duration: 0.3 } }}
                ref={canvasRef}
                onWheel={(e) => handleWheel(e, false)}
                drag={isPanningEnabled}
                onDragStart={() => isCanvasDragging.current = true}
                onDragEnd={(e, info) => {
                    isCanvasDragging.current = false;
                    updateActiveProject({ canvasPan: { x: canvasX.get(), y: canvasY.get() } });
                }}
                className={`flex items-center justify-center p-8 ${isPanningEnabled ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <div className={`w-full max-w-sm ${activeProject.isFrameVisible ? `${activeProject.aspectRatio} ${activeProject.backgroundColor} shadow-2xl rounded-sm overflow-hidden` : ''} flex items-center justify-center transition-all duration-300 relative`}
                    onWheel={(e) => {
                      e.stopPropagation();
                      handleWheel(e, true);
                    }}
                    ref={frameRef}
                >
                  <motion.div 
                    drag={true}
                    dragPropagation={false}
                    dragMomentum={false}
                    dragElastic={0}
                    onDragStart={() => isMascotDragging.current = true}
                    style={{ x: mascotX, y: mascotY }}
                    animate={{ rotate: activeProject.rotation, scale: activeProject.mascotZoom }}
                    transition={{ rotate: { duration: 0.3 }, scale: { duration: 0.3 } }}
                    onDragEnd={(e, info) => {
                        isMascotDragging.current = false;
                        updateActiveProject({ mascotPan: { x: mascotX.get(), y: mascotY.get() } });
                    }}
                    className="flex items-center justify-center"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                    >
                      <Mascot 
                        mainControls={mainControls} 
                        wingControls={wingControls} 
                        tailControls={tailControls} 
                        feetControls={feetControls} 
                        showGlasses={activeProject.showGlasses} 
                        showHeadphones={activeProject.showHeadphones} 
                        glassesOpacity={activeProject.glassesOpacity} 
                        glassStyle={activeProject.glassStyle} 
                        mood={activeProject.mood} 
                        bodyColor={activeProject.bodyColor}
                        wingColor={activeProject.wingColor}
                      />
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
          </div>
        </div>

        {/* Floating Bottom Toolbar */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#2C2C2C] border border-[#3E3E3E] rounded-full p-1 shadow-lg z-50">
            <button className="p-2 text-neutral-400 hover:text-white"><Undo2 size={18} /></button>
            <button className="p-2 text-neutral-400 hover:text-white"><Redo2 size={18} /></button>
            <div className="w-px h-6 bg-[#3E3E3E] mx-1" />
            <button title="Pan" onClick={() => setIsPanningEnabled(!isPanningEnabled)} className={`p-2 rounded-full ${isPanningEnabled ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Hand size={18} /></button>
            <div className="w-px h-6 bg-[#3E3E3E] mx-1" />
            <label className="flex items-center gap-1 px-2">
                <span className="text-[10px] text-neutral-400">Zoom</span>
                <input type="range" min="0.1" max="5" step="0.1" value={activeProject.canvasZoom} onChange={(e) => updateActiveProject({ canvasZoom: parseFloat(e.target.value) })} className="w-16" />
            </label>
            <div className="w-px h-6 bg-[#3E3E3E] mx-1" />
            <button title="Actions" onClick={() => setActiveSidebar(activeSidebar === 'actions' ? 'none' : 'actions')} className={`p-2 rounded-full ${activeSidebar === 'actions' ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Zap size={18} /></button>
            <button title="Properties" onClick={() => setActiveSidebar(activeSidebar === 'tools' ? 'none' : 'tools')} className={`p-2 rounded-full ${activeSidebar === 'tools' ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Sliders size={18} /></button>
            <button title="Frame" onClick={() => setActiveSidebar(activeSidebar === 'frame' ? 'none' : 'frame')} className={`p-2 rounded-full ${activeSidebar === 'frame' ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Frame size={18} /></button>
            <button title="Customize" onClick={() => setActiveSidebar(activeSidebar === 'customize' ? 'none' : 'customize')} className={`p-2 rounded-full ${activeSidebar === 'customize' ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Palette size={18} /></button>
            <div className="w-px h-6 bg-[#3E3E3E] mx-1" />
            <button title="Export" onClick={() => setActiveSidebar(activeSidebar === 'export' ? 'none' : 'export')} className={`p-2 rounded-full ${activeSidebar === 'export' ? 'bg-[#3E3E3E] text-white' : 'text-neutral-400'} hover:text-white`}><Download size={18} /></button>
        </div>



        {/* Unified Sidebar */}
        {activeSidebar !== 'none' && (
          <div className="w-64 bg-[#2C2C2C] border-l border-[#3E3E3E] flex flex-col p-4 gap-4 overflow-y-auto text-neutral-300">
            {/* Sidebar content remains mostly same but update colors */}
             {activeSidebar === 'tools' ? (
              <>
                <h2 className="text-xs font-bold text-neutral-500 uppercase">Properties</h2>
                <div className="mb-4">
                  <label className="text-[10px] text-neutral-500 block mb-1">Project Name</label>
                  <input 
                    type="text" 
                    value={activeProject.projectName} 
                    onChange={(e) => updateActiveProject({ projectName: e.target.value })}
                    className="w-full text-sm p-2 bg-[#1E1E1E] border border-[#3E3E3E] rounded text-white"
                  />
                </div>
              </>
            ) : activeSidebar === 'frame' ? (
              <>
                <h2 className="text-xs font-bold text-neutral-500 uppercase">Frame Settings</h2>
                <button onClick={() => updateActiveProject({ isFrameVisible: !activeProject.isFrameVisible })} className="w-full text-xs px-2 py-1.5 bg-[#3E3E3E] hover:bg-[#505050] rounded transition-colors">
                   {activeProject.isFrameVisible ? 'Hide Frame' : 'Show Frame'}
                </button>
                
                <div className="pt-4 border-t border-[#3E3E3E] space-y-4">
                  <label className="block">
                    <span className="text-[10px] font-semibold text-neutral-500 block mb-1">Frame Size</span>
                    <select value={activeProject.aspectRatio} onChange={(e) => {
                      updateActiveProject({ aspectRatio: e.target.value });
                    }} className="w-full text-xs bg-[#1E1E1E] border border-[#3E3E3E] rounded p-1.5 text-white">
                      <option value="aspect-square">1:1</option>
                      <option value="aspect-[3/4]">3:4</option>
                      <option value="aspect-[4/5]">4:5</option>
                      <option value="aspect-[9/16]">9:16</option>
                      <option value="aspect-[16/9]">16:9</option>
                      <option value="aspect-[21/9]">21:9</option>
                    </select>
                  </label>
                  {activeProject.isFrameVisible && (
                    <label className="block">
                      <span className="text-[10px] font-semibold text-neutral-500 block mb-1">Mascot Zoom</span>
                      <input type="range" min="0.1" max="5" step="0.1" value={activeProject.mascotZoom} onChange={(e) => updateActiveProject({ mascotZoom: parseFloat(e.target.value) })} className="w-full" />
                    </label>
                  )}
                  <label className="block">
                    <span className="text-[10px] font-semibold text-neutral-500 block mb-1">Rotate</span>
                    <input type="range" min="-180" max="180" value={activeProject.rotation} onChange={(e) => updateActiveProject({ rotation: parseInt(e.target.value) })} className="w-full" />
                  </label>
                  <button onClick={() => updateActiveProject({ rotation: 0 })} className="w-full text-xs px-2 py-1.5 bg-[#3E3E3E] hover:bg-[#505050] rounded">Reset Rotation</button>
                </div>
              </>
            ) : activeSidebar === 'export' ? (
              <>
                <h2 className="text-xs font-bold text-neutral-500 uppercase">Export</h2>
                <div className="space-y-4">
                  <label className="flex items-center gap-2 p-2 bg-[#1E1E1E] rounded hover:bg-[#3E3E3E] transition-colors">
                     <input type="checkbox" checked={isExportTransparent} onChange={(e) => setIsExportTransparent(e.target.checked)} />
                     <span className="text-xs">Transparent Background</span>
                  </label>
                  
                  {isExporting && (
                    <div className="w-full bg-[#1E1E1E] rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full transition-all duration-300" style={{ width: `${exportProgress}%` }}></div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <h3 className="text-[10px] font-semibold text-neutral-500">Select Actions</h3>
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

                  <button onClick={() => handleExport('png')} className="w-full text-xs px-2 py-2 bg-[#3E3E3E] hover:bg-[#505050] rounded transition-colors">Export PNG</button>
                  <button onClick={() => handleExport('svg')} className="w-full text-xs px-2 py-2 bg-[#3E3E3E] hover:bg-[#505050] rounded transition-colors">Export SVG</button>
                  <button onClick={() => handleExport('jpg')} className="w-full text-xs px-2 py-2 bg-[#3E3E3E] hover:bg-[#505050] rounded transition-colors">Export JPG</button>
                  <button onClick={() => handleExport('video')} className="w-full text-xs px-2 py-2 bg-blue-700 text-white hover:bg-blue-800 rounded transition-colors">Export Video</button>
                  <button onClick={() => handleExport('gif')} className="w-full text-xs px-2 py-2 bg-purple-700 text-white hover:bg-purple-800 rounded transition-colors">Export GIF</button>
               </div>
              </>
            ) : activeSidebar === 'actions' ? (
                <>
                  <h2 className="text-xs font-bold text-neutral-500 uppercase">Actions</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {['jump', 'wave', 'fly', 'dance'].map(action => (
                      <motion.button 
                        key={action} 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }} 
                        onClick={() => playAnimation(action)} 
                        className="px-3 py-2 bg-[#3E3E3E] text-white text-xs rounded-md capitalize hover:bg-[#505050] shadow"
                      >
                        {action}
                      </motion.button>
                    ))}
                  </div>
                </>
            ) : (
              <>
                {/* Customization Section - update colors */}
                 <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold text-neutral-500 uppercase">Customization</h2>
                  <button onClick={resetToDefault} className="text-[10px] px-2 py-1 bg-[#3E3E3E] text-white rounded hover:bg-[#505050] transition-colors">Reset</button>
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xs font-bold text-neutral-500 uppercase">Presets</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {palettes.map(palette => (
                      <button key={palette.name} onClick={() => applyPalette(palette)} className="p-2 border border-[#3E3E3E] rounded hover:bg-[#3E3E3E] text-xs text-left">
                        {palette.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-bold text-neutral-500 uppercase">Manual Colors</h2>
                  <div>
                    <p className="text-[10px] text-neutral-500 mb-1">Body</p>
                    <div className="flex gap-1 flex-wrap">
                      {['#58CC02', '#00A8FF', '#FFD54F', '#E91E63', '#9C27B0', '#FF9800', '#009688'].map(color => (
                        <motion.button key={color} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => updateActiveProject({ bodyColor: color })} className={`w-6 h-6 rounded-full border-2 ${activeProject.bodyColor === color ? 'border-white' : 'border-[#3E3E3E]'}`} style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-neutral-500 mb-1">Wings</p>
                    <div className="flex gap-1 flex-wrap">
                      {['#46A302', '#007BFF', '#FFB300', '#C2185B', '#7B1FA2', '#F57C00', '#00796B'].map(color => (
                        <motion.button key={color} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => updateActiveProject({ wingColor: color })} className={`w-6 h-6 rounded-full border-2 ${activeProject.wingColor === color ? 'border-white' : 'border-[#3E3E3E]'}`} style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#3E3E3E] space-y-2">
                  <label className="text-[10px] font-semibold text-neutral-500">Frame Background</label>
                  <div className="flex gap-2 flex-wrap">
                      {['bg-neutral-100', 'bg-blue-100', 'bg-yellow-50', 'bg-pink-50', 'bg-purple-100', 'bg-orange-50', 'bg-teal-100', 'bg-[#58CC02]', 'bg-[#00A8FF]', 'bg-[#FFD54F]', 'bg-[#E91E63]', 'bg-[#9C27B0]', 'bg-[#FF9800]', 'bg-[#009688]'].map(color => (
                      <motion.button key={color} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => updateActiveProject({ backgroundColor: color })} className={`w-6 h-6 rounded-full border-2 ${activeProject.backgroundColor === color ? 'border-white' : 'border-[#3E3E3E]'} ${color}`} />
                      ))}
                  </div>
                </div>
      
                <div className="space-y-2 pt-2 border-t border-[#3E3E3E]">
                  <button onClick={() => updateActiveProject({ showGlasses: !activeProject.showGlasses })} className="w-full text-xs px-2 py-1.5 bg-[#3E3E3E] hover:bg-[#505050] rounded text-left transition-colors">{activeProject.showGlasses ? 'Hide Glasses' : 'Show Glasses'}</button>
                  <button onClick={() => updateActiveProject({ showHeadphones: !activeProject.showHeadphones })} className="w-full text-xs px-2 py-1.5 bg-[#3E3E3E] hover:bg-[#505050] rounded text-left transition-colors">{activeProject.showHeadphones ? 'Hide Headphones' : 'Show Headphones'}</button>
                  <div className="text-xs pt-1">
                     <label className="block mb-1">Opacity: {activeProject.glassesOpacity.toFixed(1)}</label>
                     <input type="range" min="0" max="1" step="0.1" value={activeProject.glassesOpacity} onChange={(e) => updateActiveProject({ glassesOpacity: parseFloat(e.target.value) })} className="w-full"/>
                  </div>
                  <select onChange={(e) => updateActiveProject({ glassStyle: e.target.value as any })} value={activeProject.glassStyle} className="w-full text-xs bg-[#1E1E1E] border border-[#3E3E3E] rounded p-1.5 text-white">
                    <option value="techy">Techy</option>
                    <option value="sporty">Sporty</option>
                    <option value="geeky">Geeky</option>
                    <option value="influencing">Influencing</option>
                  </select>
                  <select onChange={(e) => updateActiveProject({ mood: e.target.value as any })} value={activeProject.mood} className="w-full text-xs bg-[#1E1E1E] border border-[#3E3E3E] rounded p-1.5 text-white">
                    <option value="happy">Happy</option>
                    <option value="cool">Cool</option>
                    <option value="excited">Excited</option>
                  </select>
                </div>
      
                <div className="pt-4 border-t border-[#3E3E3E] space-y-2">
                    <h2 className="text-xs font-bold text-neutral-500 uppercase">Presets</h2>
                    <button onClick={cyclePreset} className="w-full text-left px-3 py-2 bg-[#3E3E3E] hover:bg-[#505050] text-white text-xs rounded-md border border-[#3E3E3E] transition-colors">
                      Load: {presets[presetIndex].name}
                    </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
       {showProperties && (
         <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center">
            <div className="bg-[#2C2C2C] p-6 rounded-lg w-80 shadow-xl text-neutral-300">
               <h3 className="font-bold mb-4">Project Properties</h3>
               <p className="text-sm mb-2">Body Color: {activeProject.bodyColor}</p>
               <p className="text-sm mb-2">Wing Color: {activeProject.wingColor}</p>
               <p className="text-sm mb-2">Zoom: {activeProject.canvasZoom.toFixed(1)}</p>
               <button onClick={() => setShowProperties(false)} className="mt-4 px-4 py-2 bg-[#3E3E3E] text-white rounded text-xs">Close</button>
            </div>
         </div>
       )}
    </div>
  );
}

