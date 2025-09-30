"use client";

import Link from "next/link";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { useRouter, usePathname } from "next/navigation";
import { Trash2, Plus, LogOut } from "lucide-react";
import { toast } from "sonner";
import type { CollectionInfo } from "@/lib/types";
import { Button } from "../ui/button";

export function Sidebar() {
  const pageSize = 20;
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<{ user_id: string; collections: CollectionInfo[]; page: number; limit: number; total: number }>(
    {
      queryKey: ["collections"],
      queryFn: ({ pageParam = 1 }) => apiFetch(`/documents/collections?page=${pageParam}&limit=${pageSize}`),
      initialPageParam: 1,
      getNextPageParam: (last) => {
        const fetched = last.page * last.limit;
        return fetched < last.total ? last.page + 1 : undefined;
      },
    }
  );
  const qc = useQueryClient();
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  const del = useMutation({
    mutationFn: (name: string) => apiFetch(`/documents/collections/${encodeURIComponent(name)}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collections"] });
      toast.success("Deleted");
      if (pathname?.startsWith("/app/chat/")) router.replace("/app");
    },
    onError: (e: any) => toast.error(e.message || "Delete failed"),
  });

  return (
    <div className="flex flex-col h-dvh">
      <div className="p-4 flex items-center justify-between border-b">
        <span className="font-semibold">Your Documents</span>
        <Button onClick={() => router.push("/app/new")}>
          <Plus size={16} /> New
        </Button>
      </div>
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">Loading...</p>
        ) : (
          <ul className="p-2 space-y-1">
            {data?.pages?.flatMap((p) => p.collections)?.map((c) => (
              <li key={c.name} className={`group flex items-center justify-between rounded-md hover:bg-black/5 ${pathname === `/app/chat/${encodeURIComponent(c.name)}` ? "bg-primary/10" : ""} dark:hover:bg-white/5`}>
                <Link href={`/app/chat/${encodeURIComponent(c.name)}`} className={`flex-1 px-3 py-2 truncate`} aria-current={pathname === `/app/chat/${encodeURIComponent(c.name)}` ? "page" : undefined}>
                  {c.document_name} <span className="opacity-60 text-xs">({c.count})</span>
                </Link>
                <Button aria-label={`Delete ${c.document_name}`} disabled={del.isPending} onClick={() => del.mutate(c.name)} className="opacity-60 group-hover:opacity-100 px-3 py-2">
                  {del.isPending ? (
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </Button>
              </li>
            ))}
            {data && data.pages?.[0]?.collections?.length === 0 && <p className="p-4 text-sm text-muted-foreground">No documents yet.</p>}
            {hasNextPage && (
              <li className="p-2">
                <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="w-full">
                  {isFetchingNextPage ? "Loading more..." : "Load more"}
                </Button>
              </li>
            )}
          </ul>
        )}
      </div>
      <div className="p-3 border-t">
        <Button onClick={() => { logout(); router.replace("/login"); }} className="w-full flex items-center gap-2 justify-center">
          <LogOut size={16} /> Logout
        </Button>
      </div>
    </div>
  );
}
