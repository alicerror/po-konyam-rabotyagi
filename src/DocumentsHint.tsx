import { useId } from 'react';

/** Figma 298:31784: Slower, one-shot chip bounce and delayed hand-drawn outline. */
export function DocumentsHint({ onOpen, onDismiss }: { onOpen: () => void; onDismiss: () => void }) {
  return <button className="documents-hint" onClick={onOpen} aria-label="Документы в поездку. Открыть документы" onAnimationEnd={event => { if (event.animationName === 'documents-hint-dismiss') onDismiss(); }}>
    <span className="documents-hint-copy">Документы в поездку</span>
    <HintOutline file="hint-documents-draw.svg" />
  </button>;
}

export function StepChip({ step }: { step: 1 | 2 }) {
  return <span className="flow-step-chip">
    <span className="flow-step-copy"><img src={`${import.meta.env.BASE_URL}assets/documents/hint-route.svg`} width="12" height="12" alt="" />{step === 1 ? 'Шаг первый' : 'Шаг второй'}</span>
    <HintOutline />
  </span>;
}

function HintOutline({ file = 'hint-draw.svg' }: { file?: string }) {
  const mask = useId().replace(/:/g, '');
  const base = `${import.meta.env.BASE_URL}assets/documents/`;
  return <svg className="documents-hint-draw" viewBox="0 0 138.207 35.3199" preserveAspectRatio="none" aria-hidden="true">
      <defs><mask id={mask}><ellipse className="documents-hint-stroke" cx="69" cy="17.6" rx="68" ry="16" fill="none" stroke="white" strokeWidth="12" pathLength="1" /></mask></defs>
      <image href={base + file} width="138.207" height="35.3199" mask={`url(#${mask})`} />
    </svg>;
}
