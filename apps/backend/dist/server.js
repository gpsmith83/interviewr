"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const zod_1 = require("zod");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json({ limit: '2mb' }));
    app.get('/health', (_req, res) => {
        res.json({ ok: true });
    });
    // POST /v1/jd/extract
    app.post('/v1/jd/extract', (req, res) => {
        const schema = zod_1.z.object({ url: zod_1.z.string().url() });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                error: { code: 'TURN_INVALID', message: 'Invalid request', details: parsed.error.flatten() },
            });
        }
        // MVP stub: extraction not implemented yet.
        return res.status(501).json({
            error: { code: 'NOT_IMPLEMENTED', message: 'JD extraction not implemented yet', details: { url: parsed.data.url } },
        });
    });
    // POST /v1/sessions
    app.post('/v1/sessions', (req, res) => {
        // MVP stub
        return res.status(501).json({
            error: { code: 'NOT_IMPLEMENTED', message: 'Session creation not implemented yet', details: {} },
        });
    });
    return app;
}
if (require.main === module) {
    const port = Number(process.env.PORT ?? 8787);
    const app = createApp();
    app.listen(port, () => {
        // eslint-disable-next-line no-console
        console.log(`backend listening on http://localhost:${port}`);
    });
}
