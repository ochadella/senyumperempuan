import { handle } from '../../../server/router.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ path: string[] }> };
const run = async (req: Request, ctx: Context) => handle(req, (await ctx.params).path);
export { run as GET, run as POST };
