import { headers } from "next/headers";
import type { NextRequest } from "next/server";

import type { RequestContext } from "@/lib/types";

function detectBrowser(userAgent: string) {
  if (/edg/i.test(userAgent)) return "Edge";
  if (/chrome|crios/i.test(userAgent)) return "Chrome";
  if (/safari/i.test(userAgent) && !/chrome|crios/i.test(userAgent)) return "Safari";
  if (/firefox|fxios/i.test(userAgent)) return "Firefox";
  return "Other";
}

function detectOperatingSystem(userAgent: string) {
  if (/windows/i.test(userAgent)) return "Windows";
  if (/mac os/i.test(userAgent)) return "macOS";
  if (/android/i.test(userAgent)) return "Android";
  if (/iphone|ipad|ios/i.test(userAgent)) return "iOS";
  if (/linux/i.test(userAgent)) return "Linux";
  return "Other";
}

function detectDevice(userAgent: string) {
  if (/ipad|tablet/i.test(userAgent)) return "Tablet";
  if (/mobi|android/i.test(userAgent)) return "Mobile";
  return "Desktop";
}

function getForwardedIp(rawForwardedFor: string | null) {
  if (!rawForwardedFor) {
    return "Unknown";
  }

  return rawForwardedFor.split(",")[0]?.trim() || "Unknown";
}

export async function buildRequestContext(request?: NextRequest): Promise<RequestContext> {
  const headerStore = request ? request.headers : await headers();
  const userAgent = headerStore.get("user-agent") || "Unknown";
  const ipAddress =
    getForwardedIp(headerStore.get("x-forwarded-for")) ||
    headerStore.get("x-real-ip") ||
    "Unknown";

  return {
    ipAddress,
    userAgent,
    browser: detectBrowser(userAgent),
    operatingSystem: detectOperatingSystem(userAgent),
    device: detectDevice(userAgent),
  };
}