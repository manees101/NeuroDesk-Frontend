"use client";

import { useState } from "react";
import { apiUpload } from "@/lib/api";
import type { UploadResponse } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function NewDocumentPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setUploading] = useState(false);
  const router = useRouter();
  const qc = useQueryClient();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error("Please choose a file");
    try {
      setUploading(true);
      const res = await apiUpload<UploadResponse>("/documents/upload", file);
      toast.success("Document uploaded");
      qc.invalidateQueries({ queryKey: ["collections"] });
      router.replace(`/app/chat/${encodeURIComponent(res.collection_name)}`);
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="h-dvh grid place-items-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-md border rounded-xl p-8 bg-background space-y-6 shadow-sm">
        <div className="space-y-2 text-center">
          <h1 className="text-xl font-semibold">New Chat</h1>
          <p className="text-sm text-muted-foreground">Upload a PDF to start a chat with it.</p>
        </div>

        <label className="block">
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-8 cursor-pointer hover:bg-muted/30 transition-colors">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <div className="text-center">
              <p className="text-sm font-medium">
                {file ? file.name : "Choose a PDF file"}
              </p>
              <p className="text-xs text-muted-foreground">Max 10MB. Only PDF is supported.</p>
            </div>
          </div>
        </label>

        <Button className="w-full" disabled={isUploading || !file}>
          {isUploading ? "Uploading..." : "Upload & Start Chat"}
        </Button>
      </form>
    </div>
  );
}
