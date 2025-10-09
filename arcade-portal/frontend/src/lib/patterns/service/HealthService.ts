/**
 * Health Service
 *
 * Business logic for system health monitoring.
 */

import type { IHealthService, INotificationService } from './types';
import type { IHealthRepository, HealthStatus } from '../repository';

export class HealthService implements IHealthService {
  constructor(
    private repository: IHealthRepository,
    private notificationService: INotificationService
  ) {}

  async getSystemHealth(): Promise<HealthStatus> {
    try {
      return await this.repository.getHealth();
    } catch (error) {
      this.notificationService.error('Failed to fetch system health');
      throw error;
    }
  }

  async isSystemHealthy(): Promise<boolean> {
    try {
      const health = await this.repository.getHealth();
      return (
        health.status === 'ok' &&
        health.system.cpu_percent < 90 &&
        health.system.memory_percent < 90
      );
    } catch (error) {
      return false;
    }
  }

  getCachedHealth(): HealthStatus | null {
    return this.repository.getCachedHealth();
  }
}
