import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'text';

function buttonClass(variant: ButtonVariant, block: boolean): string {
  const base = `${styles.button} ${styles[variant]}`;

  return block ? `${base} ${styles.block}` : base;
}

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant;
  block?: boolean;
}

export function Button({ variant = 'primary', block = false, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, block)} {...rest} />;
}

interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
  variant?: ButtonVariant;
  block?: boolean;
}

export function ButtonLink({ variant = 'primary', block = false, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, block)} {...rest} />;
}
