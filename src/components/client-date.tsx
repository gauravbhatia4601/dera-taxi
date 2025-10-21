"use client";

import { useEffect, useState } from "react";

interface ClientDateProps {
  format: "date" | "time";
  className?: string;
  style?: React.CSSProperties;
}

export function ClientDate({ format, className, style }: ClientDateProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return placeholder during SSR to prevent hydration mismatch
    return (
      <span className={className} style={style}>
        {format === "date" ? "Loading..." : "Loading..."}
      </span>
    );
  }

  const now = new Date();
  
  if (format === "date") {
    return (
      <span className={className} style={style}>
        {now.toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}
      </span>
    );
  }

  return (
    <span className={className} style={style}>
      {now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}
    </span>
  );
}
