import { PrismaClient } from '@prisma/client';
export declare const prisma: PrismaClient<{
    log: ("error" | "warn" | "info" | "query")[];
    datasources: {
        db: {
            url: string;
        };
    };
}, "error" | "warn" | "info" | "query", import("@prisma/client/runtime/library").DefaultArgs>;
export declare const disconnectPrisma: () => Promise<void>;
export declare const checkDatabaseHealth: () => Promise<boolean>;
export declare const initializeDatabase: () => Promise<void>;
//# sourceMappingURL=client.d.ts.map