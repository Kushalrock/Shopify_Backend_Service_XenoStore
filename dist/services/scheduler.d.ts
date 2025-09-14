export declare class SchedulerService {
    private syncJob;
    private isRunning;
    start(): void;
    stop(): void;
    runManualSync(): Promise<void>;
    runTenantSync(tenantId: string): Promise<void>;
    private runSync;
    private syncTenant;
    getStatus(): {
        isRunning: boolean;
        hasJob: boolean;
    };
}
export declare const schedulerService: SchedulerService;
//# sourceMappingURL=scheduler.d.ts.map