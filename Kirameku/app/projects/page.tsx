import { Suspense } from "react";
import ProjectsClient from "./ProjectsClient";

export const dynamic = "force-dynamic";

interface BackendProject {
  id: number;
  name: string;
  slug: string;
  description: string;
  long_description: string;
  cover_image: string;
  tech_stack: string;
  link_github: string;
  link_gitee: string;
  link_live: string;
  link_docs: string;
  status: string;
  status_label: string;
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function getProjects() {
  try {
    const res = await fetch(`${API}/api/projects`, { cache: "no-store" });
    if (!res.ok) return [];
    const data: BackendProject[] = await res.json();
    return data.map((p) => {
      let tags: string[] = [];
      const raw = (p as any).tech_stack;
      if (Array.isArray(raw)) {
        tags = raw;
      } else if (typeof raw === "string") {
        try { tags = JSON.parse(raw); } catch { tags = []; }
      }
      return {
        id: String(p.id),
        name: p.name,
        description: p.description,
        longDescription: p.long_description,
        coverImage: p.cover_image,
        techStack: tags,
        links: {
          github: p.link_github || undefined,
          gitee: p.link_gitee || undefined,
          live: p.link_live || undefined,
          docs: p.link_docs || undefined,
        },
        status: p.status as "active" | "archived" | "developing",
        statusLabel: p.status_label,
      };
    });
  } catch {
    return [];
  }
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-slate-500">加载中...</div>
    }>
      <ProjectsClient projects={projects} />
    </Suspense>
  );
}
