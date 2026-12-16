import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { deleteCookLog } from "@/lib/services/cook-log";

export const DELETE = authedRoute<{ id: string }>(({ params, viewer }) => deleteCookLog(params.id, viewer.id), {
  limit: limits.write,
});
