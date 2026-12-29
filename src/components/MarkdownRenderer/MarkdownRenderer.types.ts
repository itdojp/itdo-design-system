import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';
import type { Components } from 'react-markdown';

export type MarkdownLinkComponent = (
  props: ComponentPropsWithoutRef<'a'> & { children?: ReactNode }
) => ReactElement;

export interface MarkdownRendererProps {
  content: string;
  className?: string;
  components?: Components;
  linkComponent?: MarkdownLinkComponent;
}
