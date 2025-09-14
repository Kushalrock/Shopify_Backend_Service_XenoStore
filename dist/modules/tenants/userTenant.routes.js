"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../../middleware/auth");
const client_1 = require("../../db/client");
const router = (0, express_1.Router)();
router.get('/tenant', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user)
            return res.status(401).json({ message: 'Unauthorized' });
        const tenant = await client_1.prisma.tenant.findUnique({
            where: { id: String(req.user.tenantId) },
        });
        if (!tenant)
            return res.status(404).json({ message: 'Tenant not found' });
        return res.json(tenant);
    }
    catch (err) {
        return res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=userTenant.routes.js.map