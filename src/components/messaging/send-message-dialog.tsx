"use client";

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, Send, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type SendChannel = "wechat" | "sms" | "copy";

interface SendMessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipientName: string;
  message: string;
  title?: string;
  description?: string;
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

export function SendMessageDialog({
  open,
  onOpenChange,
  recipientName,
  message,
  title = "发送消息",
  description,
}: SendMessageDialogProps) {
  const [content, setContent] = useState(message);
  const [channel, setChannel] = useState<SendChannel>("wechat");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setContent(message);
      setSent(false);
      setCopied(false);
      setChannel("wechat");
    }
  }, [open, message]);

  const handleCopy = async () => {
    await copyText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = async () => {
    if (!content.trim()) return;

    if (channel === "sms") {
      const smsUrl = `sms:?body=${encodeURIComponent(content)}`;
      window.open(smsUrl, "_blank");
    } else {
      await copyText(content);
    }

    setSent(true);
  };

  const channelLabel =
    channel === "wechat"
      ? "微信"
      : channel === "sms"
        ? "短信"
        : "剪贴板";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="size-5 text-primary" />
            {title}
          </DialogTitle>
          <DialogDescription>
            {description ?? `向 ${recipientName} 发送关怀话术，支持一键复制或调起短信。`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            {(
              [
                { id: "wechat" as const, label: "微信", icon: MessageCircle },
                { id: "sms" as const, label: "短信", icon: Smartphone },
                { id: "copy" as const, label: "仅复制", icon: Copy },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={channel === item.id ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => {
                    setChannel(item.id);
                    setSent(false);
                  }}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Button>
              );
            })}
          </div>

          <div className="relative">
            <Textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setSent(false);
              }}
              className="min-h-[140px] resize-none pr-12"
              placeholder="编辑要发送的话术..."
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute top-2 right-2 size-8"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="size-4 text-success" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
          </div>

          {sent && (
            <div
              className={cn(
                "rounded-lg border px-3 py-2 text-sm",
                channel === "wechat"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800"
                  : "border-primary/30 bg-primary/10 text-primary"
              )}
            >
              {channel === "sms"
                ? "已调起短信应用，请确认后发送。"
                : `话术已复制，请打开${channelLabel}粘贴发送给 ${recipientName}。`}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            type="button"
            onClick={channel === "copy" ? handleCopy : handleSend}
            className={cn(channel === "wechat" && "bg-emerald-600 hover:bg-emerald-700")}
          >
            {channel === "copy" ? (
              <>
                <Copy className="size-4" />
                复制话术
              </>
            ) : channel === "sms" ? (
              <>
                <Smartphone className="size-4" />
                发送短信
              </>
            ) : (
              <>
                <MessageCircle className="size-4" />
                发送到微信
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
