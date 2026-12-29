import React, { useRef } from 'react';
import clsx from 'clsx';
import { CardProps } from './Card.types';
import './Card.css';

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'medium',
  className,
  onClick,
  onKeyDown,
  onKeyUp,
  onBlur,
  role = onClick ? 'button' : undefined,
  tabIndex,
  ...props
}) => {
  const pressed = useRef(false);
  const isButton = !!onClick && role === 'button';
  const disabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const cardClasses = clsx(
    'itdo-card',
    `itdo-card--${variant}`,
    `itdo-card--padding-${padding}`,
    { 'itdo-card--clickable': onClick && !disabled },
    className,
  );

  return (
    <div
      {...props}
      className={cardClasses}
      role={role}
      tabIndex={tabIndex ?? (isButton && !disabled ? 0 : undefined)}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          !isButton ||
          disabled ||
          event.target !== event.currentTarget ||
          event.defaultPrevented ||
          event.nativeEvent.isComposing ||
          event.keyCode === 229 ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;
        if (event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) pressed.current = true;
        } else if (event.key === 'Enter' && !event.repeat) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (event.key !== ' ' || !pressed.current) return;
        pressed.current = false;
        if (
          isButton &&
          !disabled &&
          !event.defaultPrevented &&
          event.target === event.currentTarget
        ) {
          event.currentTarget.click();
        }
      }}
      onBlur={(event) => {
        pressed.current = false;
        onBlur?.(event);
      }}
    >
      {children}
    </div>
  );
};
