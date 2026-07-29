import * as React from "react"
import { ChevronRight, MoreHorizontal } from "lucide-react"

function Breadcrumb(props: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={`flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5 ${className ?? ""}`} {...props} />
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={`inline-flex items-center gap-1.5 ${className ?? ""}`} {...props} />
}

function BreadcrumbLink({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" data-slot="breadcrumb-link" className={`transition-colors hover:text-foreground ${className ?? ""}`} {...props} />
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span role="link" aria-disabled="true" aria-current="page" data-slot="breadcrumb-page" className={`font-normal text-foreground ${className ?? ""}`} {...props} />
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return <li role="presentation" aria-hidden="true" data-slot="breadcrumb-separator" className={`[&>svg]:size-3.5 ${className ?? ""}`} {...props}>{children ?? <ChevronRight />}</li>
}

function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return <span role="presentation" aria-hidden="true" data-slot="breadcrumb-ellipsis" className={`flex size-9 items-center justify-center ${className ?? ""}`} {...props}><MoreHorizontal className="size-4" /><span className="sr-only">More</span></span>
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis }
