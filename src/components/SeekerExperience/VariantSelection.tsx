import { VariantType } from '../../App';
import { motion } from 'framer-motion';
import { Droplet, Zap, Flame } from 'lucide-react';

interface VariantSelectionProps {
  activeVariant: VariantType;
  onSelect: (variant: VariantType) => void;
}

const variants = [
  {
    id: 'blood',
    number: '01',
    name: 'RIVERS OF BLOOD',
    jp: '血の川',
    color: '#ff2200',
    icon: <Flame size={16} color="#ff2200" />,
    features: 'BLOOD FLAME • LIFE DRAIN • CORRUPTION'
  },
  {
    id: 'water',
    number: '02',
    name: 'TSUNAMI OF WATER',
    jp: '水の津波',
    color: '#00e5ff',
    icon: <Droplet size={16} color="#00e5ff" />,
    features: 'WATER FLOW • WAVE STRIKE • IMMERSION'
  },
  {
    id: 'lightning',
    number: '03',
    name: 'STORM OF LIGHTNING',
    jp: '雷の嵐',
    color: '#b100ff',
    icon: <Zap size={16} color="#b100ff" />,
    features: 'THUNDER BOLT • LIGHTNING STRIKE • PARALYSIS'
  }
];

export default function VariantSelection({ activeVariant, onSelect }: VariantSelectionProps) {
  return (
    <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', width: '100%', maxWidth: '1400px', padding: '0 2rem' }}>
      
      {/* Decorative Top Line connecting cards */}
      <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: '150px', height: '1px', background: 'rgba(255,255,255,0.2)' }} />
        <span style={{ fontSize: '0.6rem', color: '#ff2200', letterSpacing: '0.2em' }}>CHOOSE YOUR PATH</span>
        <div style={{ width: '150px', height: '1px', background: 'rgba(255,255,255,0.2)' }} />
      </div>

      {variants.map((variant) => {
        const isActive = activeVariant === variant.id;
        
        return (
          <motion.div
            key={variant.id}
            className={`variant-frame-card ui-element ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(variant.id as VariantType)}
            whileHover={{ y: -5 }}
            style={{
              flex: '1',
              maxWidth: '400px',
              padding: '2rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              textAlign: 'left',
              gap: '0.5rem',
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            {/* Outline SVG */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <rect 
                x="5" y="5" 
                width="calc(100% - 10px)" height="calc(100% - 10px)" 
                fill="rgba(10,5,5,0.4)" 
                stroke={isActive ? variant.color : 'rgba(255,255,255,0.1)'} 
                strokeWidth="1" 
                rx="4" ry="4" 
                strokeDasharray="40 10 100 10" 
              />
              {/* Corner accents */}
              <path d="M 5 15 L 5 5 L 15 5" fill="none" stroke={isActive ? variant.color : 'rgba(255,255,255,0.3)'} strokeWidth="2" />
              <path d="M calc(100% - 15px) 5 L calc(100% - 5px) 5 L calc(100% - 5px) 15" fill="none" stroke={isActive ? variant.color : 'rgba(255,255,255,0.3)'} strokeWidth="2" />
              <path d="M 5 calc(100% - 15px) L 5 calc(100% - 5px) L 15 calc(100% - 5px)" fill="none" stroke={isActive ? variant.color : 'rgba(255,255,255,0.3)'} strokeWidth="2" />
              <path d="M calc(100% - 15px) calc(100% - 5px) L calc(100% - 5px) calc(100% - 5px) L calc(100% - 5px) calc(100% - 15px)" fill="none" stroke={isActive ? variant.color : 'rgba(255,255,255,0.3)'} strokeWidth="2" />
            </svg>

            {/* Inner Content */}
            <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>
              <div style={{ 
                fontSize: '0.8rem', 
                color: isActive ? variant.color : 'rgba(255,255,255,0.4)', 
                marginBottom: '0.5rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {variant.number}
              </div>
              
              <h3 style={{ 
                fontSize: '1.2rem', 
                color: isActive ? variant.color : 'rgba(255,255,255,0.7)',
                fontFamily: 'Cinzel, serif',
                letterSpacing: '0.1em',
                marginBottom: '0.2rem',
                textShadow: isActive ? `0 0 10px ${variant.color}` : 'none'
              }}>
                {variant.name}
              </h3>
              
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', letterSpacing: '0.2em', marginBottom: '1.5rem' }}>
                {variant.jp}
              </div>

              <div style={{ 
                color: 'rgba(255,255,255,0.4)', 
                fontSize: '0.65rem', 
                letterSpacing: '0.1em' 
              }}>
                {variant.features}
              </div>
            </div>

            {/* Bottom Icon */}
            <div style={{
              position: 'absolute',
              bottom: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '24px',
              height: '24px',
              background: '#050505',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              border: isActive ? `1px solid ${variant.color}` : '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%',
              boxShadow: isActive ? `0 0 10px ${variant.color}` : 'none',
              zIndex: 3
            }}>
              {variant.icon}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
