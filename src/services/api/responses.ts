import { NextResponse } from "next/server";

export type ApiSuccess<T> = {
  data: T;
};

export type ApiFailure = {
  error: {
    code: string;
    message: string;
  };
};

export function apiSuccess<T>(data: T, init?: ResponseInit) {
  return NextResponse.json<ApiSuccess<T>>({ data }, init);
}

export function apiFailure(code: string, message: string, init?: ResponseInit) {
  return NextResponse.json<ApiFailure>(
    {
      error: {
        code,
        message,
      },
    },
    init,
  );
}
