

import AuditLog from '../models/auditLog.js'

async function recordAuditLog(req, { action, targetType, targetId, metadata = null}, transaction) {
    return await AuditLog.create({
        action,
        actor_id: req.user?.id ?? null,
        target_type: targetType,
        target_id: String(targetId),
        metadata,
        ip: req.ip,
        user_agent: req.get('user-agent') || null,
    },
    transaction ? { transaction } : undefined
    )
}

export default recordAuditLog
