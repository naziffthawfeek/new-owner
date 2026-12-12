import * as React from "react"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

const Accordion = AccordionPrimitive.Root

/** @param {React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item> & {className?: string}} props @param {React.ForwardedRef<HTMLDivElement>} ref */
function AccordionItemRender({ className, ...props }, ref) {
  return (
  <AccordionPrimitive.Item ref={ref} className={cn("border-b", className)} {...props} />
  )
}
const AccordionItem = React.forwardRef(AccordionItemRender)
AccordionItem.displayName = "AccordionItem"

/** @param {React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger> & {className?: string, children?: React.ReactNode}} props @param {React.ForwardedRef<HTMLButtonElement>} ref */
function AccordionTriggerRender({ className, children, ...props }, ref) {
  return (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex flex-1 items-center justify-between py-4 text-sm font-medium transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180",
        className
      )}
      {...props}>
      {children}
      <ChevronDown
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
  )
}
const AccordionTrigger = React.forwardRef(AccordionTriggerRender)
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

/** @param {React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content> & {className?: string, children?: React.ReactNode}} props @param {React.ForwardedRef<HTMLDivElement>} ref */
function AccordionContentRender({ className, children, ...props }, ref) {
  return (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}>
    <div className={cn("pb-4 pt-0", className)}>{children}</div>
  </AccordionPrimitive.Content>
  )
}
const AccordionContent = React.forwardRef(AccordionContentRender)
AccordionContent.displayName = AccordionPrimitive.Content.displayName

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
