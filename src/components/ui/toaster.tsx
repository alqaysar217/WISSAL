"use client"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { ShieldCheck, AlertCircle, Info, Bell, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        
        // Select Icon based on variant
        let Icon = Bell
        let iconColor = "text-primary"
        
        if (variant === 'success') {
          Icon = ShieldCheck
          iconColor = "text-green-500"
        } else if (variant === 'destructive') {
          Icon = ShieldAlert
          iconColor = "text-destructive"
        } else if (variant === 'warning') {
          Icon = AlertCircle
          iconColor = "text-orange-500"
        } else if (variant === 'premium') {
          Icon = ShieldCheck
          iconColor = "text-white"
        }

        return (
          <Toast key={id} variant={variant} {...props}>
            <div className="flex gap-4 items-start w-full">
              {/* Premium Icon Container */}
              <div className={cn(
                "shrink-0 w-10 h-10 rounded-lg flex items-center justify-center shadow-sm",
                variant === 'premium' ? "bg-white/20" : "bg-muted/50"
              )}>
                <Icon className={cn("w-5.5 h-5.5", iconColor)} />
              </div>

              <div className="grid gap-0.5 flex-1 pt-0.5">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
