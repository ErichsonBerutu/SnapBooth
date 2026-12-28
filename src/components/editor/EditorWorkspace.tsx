"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EditorActionBar } from "@/components/editor/EditorActionBar";
import { EditorCanvasStage } from "@/components/editor/EditorCanvasStage";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { usePhotoEditor } from "@/hooks/usePhotoEditor";
import {
  loadBoothSession,
  type BoothSessionData,
} from "@/lib/booth-session-storage";
import { resolveTemplateSync } from "@/lib/templates-api";
import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateRecord,
} from "@/types/template";

interface EditorWorkspaceProps {
  templates: TemplateRecord[];
}

export function EditorWorkspace({ templates }: EditorWorkspaceProps) {
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const [session, setSession] = React.useState<BoothSessionData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    loadBoothSession()
      .then((data) => {
        if (active) {
          setSession(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const template = React.useMemo(() => {
    if (!session) return null;
    return resolveTemplateSync(session.templateId, templates);
  }, [session, templates]);

  const photos = React.useMemo(() => session?.photos ?? [], [session]);

  const editor = usePhotoEditor({
    template,
    photos,
    containerRef,
  });

  const handleRetake = React.useCallback(() => {
    if (template) {
      router.push(`/booth?template=${encodeURIComponent(template.id)}`);
    } else {
      router.push("/booth");
    }
  }, [router, template]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="h-[580px] animate-pulse rounded-[32px] border border-border bg-white/75" />
      </section>
    );
  }

  if (!session || !template || session.photos.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
        <Card className="p-8 sm:p-10">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-3xl border border-blush-200 bg-blush-50 text-blush-500">
            <AlertCircle className="size-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            No Captured Photos Yet
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            Choose a template and take a photo session in the camera booth first
            so we can open your strip in the editor.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="booth" size="lg" asChild>
              <Link href="/templates">Choose a Template</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/booth">Go to Booth</Link>
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  const layoutMeta = TEMPLATE_LAYOUT_OPTIONS.find(
    (item) => item.value === template.layoutVariant
  );
  const exportResolutionLabel = `${template.canvasWidth * 2} × ${template.canvasHeight * 2}px PNG`;

  return (
    <section className="mx-auto max-w-6xl px-5 pt-6 pb-20 sm:px-8 sm:pt-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-3" asChild>
            <Link href={`/booth?template=${encodeURIComponent(template.id)}`}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Booth
            </Link>
          </Button>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1">
              <Sparkles className="size-3.5 text-blush-400" aria-hidden="true" />
              Step 3 of 3 · Photo Editor
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              Original photos preserved
            </Badge>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Style your {template.name} strip
          </h1>
        </div>

        <p className="text-xs font-medium text-muted-foreground sm:text-sm">
          {layoutMeta?.label} · {photos.length} photos · Press{" "}
          <kbd className="rounded-md border border-border bg-white px-1.5 py-0.5 font-mono text-[10px]">
            Delete
          </kbd>{" "}
          to remove selected item
        </p>
      </div>

      {/* Main responsive editor workspace */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        {/* Live Fabric.js Canvas Preview */}
        <EditorCanvasStage
          containerRef={containerRef}
          canvasElRef={editor.canvasElRef}
          isReady={editor.isReady}
          isBusy={editor.isBusy}
          exportResolutionLabel={exportResolutionLabel}
          feedback={editor.feedback}
        />

        {/* Controls & Export sidebar (stacks cleanly underneath on mobile) */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-[92px]">
          <EditorToolbar
            activeFilter={editor.activeFilter}
            isBusy={editor.isBusy}
            samplePhotoUrl={photos[0]?.dataUrl}
            frameColor={editor.backgroundColor}
            defaultFrameColor={template.backgroundColor}
            onSelectFilter={(id) => void editor.selectFilter(id)}
            onChangeFrameColor={(hex) => void editor.changeBackgroundColor(hex)}
            onAddText={editor.addText}
            onAddDate={editor.addDate}
            onAddSticker={(sticker) => void editor.addSticker(sticker)}
          />

          <EditorActionBar
            activeDecoration={editor.activeDecoration}
            isExporting={editor.isExporting}
            isBusy={editor.isBusy}
            onDeleteSelected={editor.deleteSelected}
            onReset={() => void editor.resetAll()}
            onRetake={handleRetake}
            onExport={() => void editor.exportStrip()}
          />
        </div>
      </div>
    </section>
  );
}
