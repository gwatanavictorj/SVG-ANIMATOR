import React from 'react';
import { motion } from 'motion/react';

interface MascotProps {
  mainControls: any;
  wingControls: any;
  tailControls: any;
  feetControls: any;
  showGlasses: boolean;
  showHeadphones: boolean;
  glassesOpacity: number;
  glassStyle: 'techy' | 'sporty' | 'geeky' | 'influencing';
  mood: 'happy' | 'cool' | 'excited';
  bodyColor?: string;
  wingColor?: string;
}

export const Mascot: React.FC<MascotProps> = ({ mainControls, wingControls, tailControls, feetControls, showGlasses, showHeadphones, glassesOpacity, glassStyle, mood, bodyColor = '#58CC02', wingColor = '#46A302' }) => {
  const getGlassColors = () => {
    switch (glassStyle) {
      case 'sporty': return { fill: '#000', stroke: '#00F' };
      case 'geeky': return { fill: '#333', stroke: '#FF0' };
      case 'influencing': return { fill: '#888', stroke: '#F0F' };
      default: return { fill: '#1D1B20', stroke: 'none' };
    }
  };

  const colors = getGlassColors();
  const highlightColor = (bodyColor === '#00A8FF' || bodyColor === '#3DD820') ? '#D7FFB7' : '#D7FFB7';

  return (
    <svg viewBox="0 -150 200 350" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <ellipse cx="100" cy="182" rx="55" ry="10" fill="#21005D" opacity="0.15" />
      
      <motion.g animate={mainControls}>
        <motion.g id="group-tail" animate={tailControls}>
          <path d="M50 130 C20 145, 15 170, 35 175 C55 180, 70 155, 75 140 Z" fill={wingColor} />
          <path d="M40 135 C10 150, 5 175, 25 180 C45 185, 60 160, 65 145 Z" fill="#FF8A80" />
        </motion.g>

        <g id="group-body">
          <ellipse cx="100" cy="115" rx="60" ry="58" fill={bodyColor} />
          <ellipse cx="100" cy="125" rx="42" ry="40" fill={highlightColor} />
        </g>

        <motion.g id="group-wings" animate={wingControls}>
          <path d="M42 105 C25 115, 20 145, 45 150 C58 152, 55 130, 52 110 Z" fill={wingColor} />
          <path d="M158 105 C175 115, 180 145, 155 150 C142 152, 145 130, 148 110 Z" fill={wingColor} />
        </motion.g>

        <g id="group-head">
          <circle cx="100" cy="75" r="48" fill={bodyColor} />
          {/* Cheek Blushes */}
          <circle cx="68" cy="85" r="8" fill="#FF8A80" opacity="0.6" />
          <circle cx="132" cy="85" r="8" fill="#FF8A80" opacity="0.6" />
          
          {/* Beak */}
          <path d="M90 78 C90 70, 110 70, 110 78 C110 98, 100 108, 100 108 C100 108, 90 98, 90 78 Z" fill="#FFD54F" />
          <path d="M96 78 C96 72, 104 72, 104 78 C104 90, 100 98, 100 98 C100 98, 96 90, 96 78 Z" fill="#FBC02D" />
          <g id="eye-left">
             <circle cx="82" cy="65" r={mood === 'excited' ? 9 : 7} fill="white" />
             <circle cx="82" cy="65" r="4" fill="#000000" />
             <circle cx="84" cy="63" r="1.5" fill="white" />
          </g>
          <g id="eye-right">
             <circle cx="118" cy="65" r={mood === 'excited' ? 9 : 7} fill="white" />
             <circle cx="118" cy="65" r="4" fill="#000000" />
             <circle cx="120" cy="63" r="1.5" fill="white" />
          </g>
        </g>

        {showGlasses && (
          <g id="group-glasses" style={{ opacity: glassesOpacity }}>
            <rect x="62" y="58" width="34" height="24" rx="6" fill={colors.fill} stroke={colors.stroke} strokeWidth="2" />
            <rect x="104" y="58" width="34" height="24" rx="6" fill={colors.fill} stroke={colors.stroke} strokeWidth="2" />
            <rect x="94" y="64" width="12" height="4" fill={colors.fill} stroke={colors.stroke} strokeWidth="2" />
            <path d="M66 62 L80 62 L70 76 Z" fill="white" opacity="0.3" />
            <path d="M108 62 L122 62 L112 76 Z" fill="white" opacity="0.3" />
          </g>
        )}

        {showHeadphones && (
          <g id="group-headphones">
            <path d="M52 70 C52 35, 148 35, 148 70" stroke="#6750A4" strokeWidth="8" strokeLinecap="round" fill="none" />
            <rect x="46" y="60" width="12" height="26" rx="6" fill="#6750A4" />
            <rect x="48" y="64" width="8" height="18" rx="4" fill="#E8DEF8" />
            <rect x="142" y="60" width="12" height="26" rx="6" fill="#6750A4" />
            <rect x="144" y="64" width="8" height="18" rx="4" fill="#E8DEF8" />
          </g>
        )}

        <g id="group-badge" transform="translate(100, 128) scale(0.7)">
          <path d="M0 -15 L4 -4 L15 -4 L7 3 L10 14 L0 8 L-10 14 L-7 3 L-15 -4 L-4 -4 Z" fill="#FFD54F" stroke="#FBC02D" strokeWidth="2" />
        </g>
      </motion.g>

      <motion.g id="group-feet" animate={feetControls}>
        <rect x="75" y="150" width="10" height="30" fill="#FBC02D" />
        <rect x="115" y="150" width="10" height="30" fill="#FBC02D" />
        <ellipse cx="80" cy="178" rx="12" ry="6" fill="#FBC02D" />
        <ellipse cx="120" cy="178" rx="12" ry="6" fill="#FBC02D" />
      </motion.g>
    </svg>
  );
};
