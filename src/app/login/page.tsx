"use client";

import { useEffect, useState } from "react";
import { Sparkles, LogIn, User, Lock, Shield } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { DEMO_USERS } from "@/data/demo-users";
import { getDefaultRoute } from "@/lib/auth/permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ROLE_BADGE: Record<string, string> = {
  owner: "bg-violet-500/15 text-violet-700",
  coach: "bg-blue-500/15 text-blue-700",
  marketing: "bg-amber-500/15 text-amber-700",
  front_desk: "bg-emerald-500/15 text-emerald-700",
};

export default function LoginPage() {
  const { user, ready, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) {
      window.location.href = getDefaultRoute(user.role);
    }
  }, [ready, user]);

  const handleLogin = (u: string, p: string) => {
    setError("");
    setLoading(true);
    const ok = login(u, p);
    if (!ok) {
      setError("账号或密码错误，请重试");
      setLoading(false);
      return;
    }
    const account = DEMO_USERS.find(
      (item) => item.username === u && item.password === p
    );
    window.location.href = account ? getDefaultRoute(account.role) : "/";
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(username, password);
  };

  if (!ready || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white/70">
        正在进入系统...
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(59,130,246,0.35), transparent 40%), radial-gradient(circle at 80% 80%, rgba(16,185,129,0.2), transparent 35%)",
        }}
      />

      <div className="relative z-10 grid w-full max-w-4xl gap-6 lg:grid-cols-5">
        <div className="flex flex-col justify-center text-white lg:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/40">
              <Sparkles className="size-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">易达AI私教增长系统</h1>
              <p className="text-sm text-white/60">Demo 演示登录</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-white/70">
            不同角色登录后，侧边栏菜单与可访问页面不同。点击下方演示账号可一键登录。
          </p>
        </div>

        <Card className="border-white/10 bg-white/95 shadow-2xl backdrop-blur lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <LogIn className="size-5 text-primary" />
              登录系统
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">账号</Label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入账号"
                    className="pl-9"
                    autoComplete="username"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <div className="relative">
                  <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="pl-9"
                    autoComplete="current-password"
                  />
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "登录中..." : "登录"}
              </Button>
            </form>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Shield className="size-4" />
                演示账号（点击快速登录）
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO_USERS.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleLogin(account.username, account.password)}
                    className="rounded-xl border bg-muted/30 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{account.name}</span>
                      <Badge
                        variant="secondary"
                        className={cn("shrink-0", ROLE_BADGE[account.role])}
                      >
                        {account.roleLabel}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      账号 {account.username} · 密码 {account.password}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
