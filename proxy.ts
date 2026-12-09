import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-next-demo-source", "proxy");
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("X-Next-Demo-Proxy", "origin");
  return response;
}

export const config = { matcher: "/routing/proxy" };
