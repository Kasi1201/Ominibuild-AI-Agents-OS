"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverEffect?: boolean;
  interactive?: boolean;
}

export function GlassCard({
  children,
  className,
  hoverEffect = true,
  interactive = false,
  ...props
}: GlassCardProps) {
  const CardComponent = interactive ? motion.div : "div";
  const motionProps = interactive
    ? {
        whileHover: { y: -4, scale: 1.01 },
        whileTap: { scale: 0.99 },
        transition: { type: "spring", stiffness: 300, damping: 20 },
      }
    : {};

  return (
    // @ts-ignore
    <CardComponent
      className={cn(
        "glass-panel rounded-2xl p-6 transition-all duration-300",
        hoverEffect && "hover:border-primary-purple/30 hover:shadow-lg dark:hover:border-primary-purple/20",
        className
      )}
      {...motionProps}
      {...props}
    >
      {children}
    </CardComponent>
  );
}
