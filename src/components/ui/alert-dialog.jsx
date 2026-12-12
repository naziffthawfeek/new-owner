import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

const AlertDialog = AlertDialogPrimitive.Root

const AlertDialogTrigger = AlertDialogPrimitive.Trigger

const AlertDialogPortal = AlertDialogPrimitive.Portal

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay> & {className?: string}} props @param {React.ForwardedRef<HTMLDivElement>} ref */
function AlertDialogOverlayRender({ className, ...props }, ref) {
  return (
  <AlertDialogPrimitive.Overlay
    className={cn(
      "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
    ref={ref} />
  )
}
const AlertDialogOverlay = React.forwardRef(AlertDialogOverlayRender)
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> & {className?: string}} props @param {React.ForwardedRef<HTMLDivElement>} ref */
function AlertDialogContentRender({ className, ...props }, ref) {
  return (
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 overflow-y-auto rounded-lg border bg-background p-5 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg sm:p-6",
        className
      )}
      {...props} />
  </AlertDialogPortal>
  )
}
const AlertDialogContent = React.forwardRef(AlertDialogContentRender)
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName

/** @param {React.HTMLAttributes<HTMLDivElement> & {className?: string}} props */
function AlertDialogHeader({
  className,
  ...props
}) {
  return (
  <div
    className={cn("flex flex-col space-y-2 text-center sm:text-left", className)}
    {...props} />
  )
}
AlertDialogHeader.displayName = "AlertDialogHeader"

/** @param {React.HTMLAttributes<HTMLDivElement> & {className?: string}} props */
function AlertDialogFooter({
  className,
  ...props
}) {
  return (
  <div
    className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)}
    {...props} />
  )
}
AlertDialogFooter.displayName = "AlertDialogFooter"

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title> & {className?: string}} props @param {React.ForwardedRef<HTMLHeadingElement>} ref */
function AlertDialogTitleRender({ className, ...props }, ref) {
  return (
  <AlertDialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold", className)} {...props} />
  )
}
const AlertDialogTitle = React.forwardRef(AlertDialogTitleRender)
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description> & {className?: string}} props @param {React.ForwardedRef<HTMLParagraphElement>} ref */
function AlertDialogDescriptionRender({ className, ...props }, ref) {
  return (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props} />
  )
}
const AlertDialogDescription = React.forwardRef(AlertDialogDescriptionRender)
AlertDialogDescription.displayName =
  AlertDialogPrimitive.Description.displayName

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action> & {className?: string}} props @param {React.ForwardedRef<HTMLButtonElement>} ref */
function AlertDialogActionRender({ className, ...props }, ref) {
  return (
  <AlertDialogPrimitive.Action ref={ref} className={cn(buttonVariants(), className)} {...props} />
  )
}
const AlertDialogAction = React.forwardRef(AlertDialogActionRender)
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName

/** @param {React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel> & {className?: string}} props @param {React.ForwardedRef<HTMLButtonElement>} ref */
function AlertDialogCancelRender({ className, ...props }, ref) {
  return (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    className={cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className)}
    {...props} />
  )
}
const AlertDialogCancel = React.forwardRef(AlertDialogCancelRender)
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}