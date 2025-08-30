// src/components/ui/card.tsx
import * as React from "react"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-lg border bg-white shadow-sm p-4 ${className}`}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = ({ children, className = "" }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`border-b pb-2 mb-2 ${className}`}>{children}</div>
)

const CardTitle = ({ children, className = "" }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={`text-xl font-semibold ${className}`}>{children}</h3>
)

const CardContent = ({ children, className = "" }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`space-y-2 ${className}`}>{children}</div>
)

export { Card, CardHeader, CardTitle, CardContent }
