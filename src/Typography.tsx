import { Children, cloneElement, isValidElement, type ReactNode, type HTMLAttributes } from 'react';

import { keepWords } from './keepWords';
function format(children: ReactNode): ReactNode {
  return Children.map(children, child => {
    if (typeof child === 'string') return keepWords(child);
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children) return cloneElement(child, {}, format(child.props.children));
    return child;
  });
}
export function Caption({ children, ...props }: HTMLAttributes<HTMLElement>) { return <small {...props}>{format(children)}</small>; }
export function Paragraph({ children, ...props }: HTMLAttributes<HTMLParagraphElement>) { return <p {...props}>{format(children)}</p>; }
