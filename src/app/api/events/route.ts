import { trackPageView } from "@/server/presentation/http/track-event";

export async function POST(request: Request) {
  return trackPageView(request);
}
