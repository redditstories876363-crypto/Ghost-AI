import { NextResponse } from "next/server";

export interface ApiErrorBody {
  error: string;
}

export function apiError(status: number, message: string) {
  return NextResponse.json<ApiErrorBody>({ error: message }, { status });
}
