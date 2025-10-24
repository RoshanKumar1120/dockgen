"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CodeBlock } from "@/components/CodeBlock";
import { API_BASE } from "@/lib/config";

type Result = {
  success: boolean;
  detected?: any;
  dockerfile?: string;
  imageTag?: string;
  logs?: string[];
  error?: string;
};

export default function Home() {
  const [repoUrl, setRepoUrl] = React.useState("");
  const [pat, setPat] = React.useState("");
  const [imageName, setImageName] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [res, setRes] = React.useState<Result | null>(null);
  const [pushLoading, setPushLoading] = React.useState(false);
  const [pushMsg, setPushMsg] = React.useState<string | null>(null);
  const [pushBranch, setPushBranch] = React.useState<string | null>(null);

  function repoBranchUrl(repoUrl: string, branch: string) {
    try {
      const clean = repoUrl.replace(/\.git$/, "");
      if (clean.startsWith("https://github.com/")) {
        return `${clean}/tree/${branch}`;
      }
    } catch {}
    return null;
  }

  async function onGenerate() {
    setLoading(true);
    setRes(null);
    setPushMsg(null);
    try {
      const r = await fetch(`${API_BASE}/api/generate-build`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, pat, imageName: imageName || undefined }),
      });
      const data = await r.json();
      setRes(data);
    } catch (e: any) {
      setRes({ success: false, error: e.message });
    } finally {
      setLoading(false);
    }
  }

  async function onPush() {
    if (!res?.dockerfile) return;
    setPushLoading(true);
    setPushMsg(null);
    setPushBranch(null);
    try {
      const r = await fetch(`${API_BASE}/api/push-dockerfile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, pat, dockerfile: res.dockerfile }),
      });
      const data = await r.json();
      if (data.success) {
        setPushMsg(`Pushed to branch ${data.branch}`);
        setPushBranch(data.branch || null);
      }
      else setPushMsg(`Push failed: ${data.error || "unknown error"}`);
    } catch (e: any) {
      setPushMsg(`Push failed: ${e.message}`);
    } finally {
      setPushLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">DockGen AI</h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          Generate a Dockerfile from a GitHub repo and build a real Docker image in one click.
        </p>

        <div className="mt-8 grid gap-4">
          <label className="grid gap-2">
            <span className="text-sm">GitHub Repository URL</span>
            <Input placeholder="https://github.com/user/repo" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm">Personal Access Token (PAT)</span>
            <Input type="password" placeholder="ghp_..." value={pat} onChange={(e) => setPat(e.target.value)} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm">Image name (optional)</span>
            <Input placeholder="myapp:latest" value={imageName} onChange={(e) => setImageName(e.target.value)} />
          </label>
          <div className="flex gap-3">
            <Button onClick={onGenerate} disabled={loading || !repoUrl || !pat}>
              {loading ? "Generating & Building..." : "Generate & Build Image"}
            </Button>
            {res?.dockerfile ? (
              <Button variant="secondary" onClick={onPush} disabled={pushLoading}>
                {pushLoading ? "Pushing..." : "Push Dockerfile to Repo"}
              </Button>
            ) : null}
          </div>
          {pushMsg ? (
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              {pushMsg}
              {pushBranch ? (
                (() => {
                  const url = repoBranchUrl(repoUrl, pushBranch);
                  return url ? (
                    <>
                      {" "}
                      <a className="underline" href={url} target="_blank" rel="noreferrer">
                        View on GitHub
                      </a>
                    </>
                  ) : null;
                })()
              ) : null}
            </div>
          ) : null}
        </div>

        {res ? (
          <div className="mt-10 grid gap-6">
            {typeof res.detected !== "undefined" ? (
              <CodeBlock label="Detected stack" code={JSON.stringify(res.detected, null, 2)} />
            ) : null}
            {res.dockerfile ? <CodeBlock label="Generated Dockerfile" code={res.dockerfile} /> : null}
            {res.imageTag ? (
              <div className="text-sm">Image tag: <span className="font-mono">{res.imageTag}</span></div>
            ) : null}
            {Array.isArray(res.logs) ? <CodeBlock label="Build logs" code={res.logs.join("")} /> : null}
            {res.error ? (
              <div className="text-red-600">Error: {res.error}</div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-12 text-xs text-neutral-500">
          Note: Docker must be installed and running on the server where the backend executes.
        </div>
      </main>
    </div>
  );
}

