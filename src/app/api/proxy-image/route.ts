import { NextRequest, NextResponse } from 'next/server';

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
];

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');

  if (!url) {
    return new NextResponse('Missing url parameter', { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return new NextResponse('Invalid URL', { status: 400 });
  }

  // Only allow public HTTP/HTTPS URLs
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return new NextResponse('Only http/https URLs allowed', { status: 400 });
  }

  // Block requests to localhost and private network ranges
  if (BLOCKED_HOST_PATTERNS.some((p) => p.test(parsed.hostname))) {
    return new NextResponse('Private hosts not allowed', { status: 403 });
  }

  try {
    const imageRes = await fetch(url, {
      headers: { 'User-Agent': 'lastfm-song-chart/1.0' },
    });

    if (!imageRes.ok) {
      return new NextResponse('Image fetch failed', { status: imageRes.status });
    }

    const contentType = imageRes.headers.get('content-type') ?? 'image/jpeg';
    const buffer = await imageRes.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return new NextResponse('Proxy error', { status: 500 });
  }
}
