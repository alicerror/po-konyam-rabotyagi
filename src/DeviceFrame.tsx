import type { ReactNode } from 'react';
import './device-frame.css';
import { PrototypeStage } from './PrototypeStage';

/** Figma 318:31831: 402 × 874 display inside the original 450 × 920 bezel. */
export function DeviceFrame({ children }: { children: ReactNode }) {
  return <PrototypeStage><div className="device-frame">
    {children}
    <img className="device-bezel" src={`${import.meta.env.BASE_URL}assets/iphone-18-pro-silver.png`} width="450" height="920" alt="" aria-hidden="true" draggable="false" />
  </div></PrototypeStage>;
}
