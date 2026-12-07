import { LoaderCircle } from "lucide-solid";
import { For } from "solid-js";
import { t } from "~/i18n";
import { cn } from "~/lib/utils";

export function RadioQueueLoading(props: { compact?: boolean }) {
  return (
    <div role="status">
      <div class="flex items-center gap-2 px-1.5 pt-3 pb-1 text-xs text-muted-foreground">
        <LoaderCircle aria-hidden="true" class="size-3.5 text-primary motion-safe:animate-spin" />
        {t("radio.loading")}
      </div>
      <div aria-hidden="true">
        <For each={props.compact ? [0, 1] : [0, 1, 2, 3]}>
          {(row) => (
            <div
              class={cn("flex items-center gap-2.5 px-1.5 motion-safe:animate-pulse", props.compact ? "py-1" : "py-1.5")}
              style={{ "animation-delay": `${row * 150}ms` }}
            >
              <div class={cn("shrink-0 rounded bg-muted", props.compact ? "size-8" : "size-9")} />
              <div class="flex-1 space-y-1.5">
                <div class="h-2.5 w-3/4 rounded bg-muted" />
                <div class="h-2 w-1/2 rounded bg-muted/70" />
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
