import { useState, createContext } from 'react';
import { Canvas } from '@react-three/fiber';
import Experience from './components/Experience';
import UI from './components/UI';
import SeekerExperience from './components/SeekerExperience/SeekerExperience';
import Abilities from './components/Chambers/Abilities';
import Lore from './components/Chambers/Lore';
import Gallery from './components/Chambers/Gallery';
import Header from './components/SeekerExperience/Header';

export type ChamberType = 'overview' | 'seeker' | 'abilities' | 'lore' | 'gallery';
export type AppState = ChamberType | 'transitioning';
export type VariantType = 'blood' | 'water' | 'lightning';

interface AppContextType {
  appState: AppState;
  setAppState: (state: AppState) => void;
  targetChamber: ChamberType | null;
  setTargetChamber: (chamber: ChamberType | null) => void;
  isHoveringButton: boolean;
  setIsHoveringButton: (hovering: boolean) => void;
  activeVariant: VariantType;
  setActiveVariant: (variant: VariantType) => void;
}

export const AppContext = createContext<AppContextType>({
  appState: 'overview',
  setAppState: () => {},
  targetChamber: null,
  setTargetChamber: () => {},
  isHoveringButton: false,
  setIsHoveringButton: () => {},
  activeVariant: 'blood',
  setActiveVariant: () => {}
});

function App() {
  const [appState, setAppState] = useState<AppState>('overview');
  const [targetChamber, setTargetChamber] = useState<ChamberType | null>(null);
  const [isHoveringButton, setIsHoveringButton] = useState(false);
  const [activeVariant, setActiveVariant] = useState<VariantType>('blood');

  return (
    <AppContext.Provider value={{ appState, setAppState, targetChamber, setTargetChamber, isHoveringButton, setIsHoveringButton, activeVariant, setActiveVariant }}>
      
      {/* 3D Overview Scene (Replaces Hero) */}
      {/* We keep the 3D scene mounted during 'transitioning' if the transition was initiated from 'overview' */}
      {(appState === 'overview' || (appState === 'transitioning' && targetChamber === 'seeker')) && (
        <>
          <div className="canvas-container" style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
            <Canvas
              camera={{ position: [0, 0, 5], fov: 35 }}
              gl={{ powerPreference: 'high-performance', antialias: false }}
              dpr={[1, 2]}
            >
              <color attach="background" args={['#000000']} />
              <Experience />
            </Canvas>
          </div>
          <UI />
        </>
      )}

      {/* Global Header Navigation for all chambers except Overview */}
      {appState !== 'overview' && appState !== 'transitioning' && <Header />}

      {/* Chambers */}
      {appState === 'seeker' && <SeekerExperience />}
      {appState === 'abilities' && <Abilities />}
      {appState === 'lore' && <Lore />}
      {appState === 'gallery' && <Gallery />}
      
    </AppContext.Provider>
  );
}

export default App;
