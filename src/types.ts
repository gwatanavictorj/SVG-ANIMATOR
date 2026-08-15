export interface ProjectData {
  projectName: string;
  bodyColor: string;
  wingColor: string;
  canvasZoom: number;
  canvasPan: { x: number; y: number };
  mascotZoom: number;
  mascotPan: { x: number; y: number };
  rotation: number;
  showGlasses: boolean;
  showHeadphones: boolean;
  glassesOpacity: number;
  glassStyle: 'techy' | 'sporty' | 'geeky' | 'influencing';
  mood: 'happy' | 'cool' | 'excited';
  aspectRatio: string;
  backgroundColor: string;
  isFrameVisible: boolean;
}
