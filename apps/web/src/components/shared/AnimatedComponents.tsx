"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";
import {
  fadeInUp,
  staggerContainer,
  listItem,
  smoothTransition,
  fastTransition,
} from "@/lib/animations";
import { haptics } from "@/lib/haptics";

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  onClick?: () => void;
  enableHaptics?: boolean;
}

/**
 * Card com animação de entrada
 */
export function AnimatedCard({
  children,
  className = "",
  delay = 0,
  onClick,
  enableHaptics = false,
}: AnimatedCardProps) {
  const handleClick = () => {
    if (enableHaptics) haptics.light();
    onClick?.();
  };

  return (
    <motion.div
      {...fadeInUp}
      transition={{ ...smoothTransition, delay }}
      whileHover={onClick ? { scale: 1.01 } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      onClick={handleClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedListProps {
  children: ReactNode;
  className?: string;
}

/**
 * Container para lista com stagger animation
 */
export function AnimatedList({ children, className = "" }: AnimatedListProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedListItemProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  enableHaptics?: boolean;
}

/**
 * Item de lista animado
 */
export function AnimatedListItem({
  children,
  className = "",
  onClick,
  enableHaptics = false,
}: AnimatedListItemProps) {
  const handleClick = () => {
    if (enableHaptics) haptics.selection();
    onClick?.();
  };

  return (
    <motion.div
      variants={listItem}
      transition={fastTransition}
      whileHover={onClick ? { x: 4 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={handleClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
}

/**
 * Wrapper de fade in genérico
 */
export function FadeIn({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: FadeInProps) {
  const getInitial = () => {
    switch (direction) {
      case "up":
        return { opacity: 0, y: 20 };
      case "down":
        return { opacity: 0, y: -20 };
      case "left":
        return { opacity: 0, x: 20 };
      case "right":
        return { opacity: 0, x: -20 };
      default:
        return { opacity: 0 };
    }
  };

  return (
    <motion.div
      initial={getInitial()}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ ...smoothTransition, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedPresenceWrapperProps {
  children: ReactNode;
  show: boolean;
  className?: string;
}

/**
 * Wrapper para AnimatePresence
 */
export function AnimatedPresenceWrapper({
  children,
  show,
  className = "",
}: AnimatedPresenceWrapperProps) {
  return (
    <AnimatePresence mode="wait">
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={fastTransition}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface AnimatedButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  hapticType?: "light" | "medium" | "success";
}

/**
 * Botão com animação e haptics
 */
export function AnimatedButton({
  children,
  className = "",
  onClick,
  disabled = false,
  hapticType = "light",
}: AnimatedButtonProps) {
  const handleClick = () => {
    if (disabled) return;
    haptics[hapticType]();
    onClick?.();
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={handleClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </motion.button>
  );
}

interface AnimatedCounterProps {
  value: number;
  className?: string;
  formatter?: (value: number) => string;
}

/**
 * Contador animado para valores numéricos
 */
export function AnimatedCounter({
  value,
  className = "",
  formatter = (v) => v.toString(),
}: AnimatedCounterProps) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fastTransition}
      className={className}
    >
      {formatter(value)}
    </motion.span>
  );
}
