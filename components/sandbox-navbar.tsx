"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Check, ChevronDown, Plus } from "lucide-react"
import { MasonLogo } from "@/components/mason-logo"

export function SandboxNavbar({ appName, deployed }: { appName?: string; deployed?: boolean } = {}) {

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border/50 bg-background px-4">
      <div className="flex h-full items-center justify-between">
        <div className="flex items-center gap-3">
          <MasonLogo className="h-3.5 w-auto text-foreground" />
          {appName && (
            <>
              <span className="text-muted-foreground">/</span>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-2 py-1 -mx-2 -my-1 text-sm font-medium outline-none transition-colors hover:bg-foreground/5 data-[state=open]:bg-foreground/5">
                  {appName}
                  <ChevronDown className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  <DropdownMenuItem className="justify-between">
                    {appName}
                    <Check className="size-4" />
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Plus className="size-4" />
                    Connect AWS Account
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
        {deployed && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Let Mason handle your infra</span>
            <Button variant="secondary" size="default">
              Talk to team
            </Button>
            <Button variant="default" size="default">
              Connect AWS
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
