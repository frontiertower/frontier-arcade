<script lang="ts">
  import Icon from '$components/primitives/Icon.svelte';
  import { mapApiGame } from '$stores';
  import type { ApiGame } from '$stores/games';
  import { onMount, onDestroy } from 'svelte';

  let { data }: { data: { games: ApiGame[]; health: any } } = $props();

  const mappedGames = data.games.map(mapApiGame);

  // Real-time reactive state
  let metricsData = $state<any>(null);
  let eventSource: EventSource | null = null;
  let connected = $state(false);
  let lastUpdate = $state<Date>(new Date());

  // Computed values from metrics stream
  const runningIds = $derived(new Set(Object.keys(metricsData?.running_games ?? data.health?.running_games ?? {})));
  const cpu = $derived(metricsData?.system?.cpu_percent?.toFixed(1) ?? data.health?.system?.cpu_percent?.toFixed(1) ?? '—');
  const memory = $derived(metricsData?.system?.memory_percent?.toFixed(1) ?? data.health?.system?.memory_percent?.toFixed(1) ?? '—');
  const disk = $derived(metricsData?.system?.disk_percent?.toFixed(1) ?? '—');
  const diskFree = $derived(metricsData?.system?.disk_free_gb?.toFixed(1) ?? '—');
  const processCount = $derived(metricsData?.system?.process_count ?? 0);
  const alerts = $derived(metricsData?.alerts ?? []);
  const processes = $derived(metricsData?.processes ?? []);

  onMount(() => {
    // Connect to SSE endpoint
    eventSource = new EventSource('http://localhost:8000/api/v1/stream/metrics');

    eventSource.addEventListener('metrics', (event) => {
      try {
        metricsData = JSON.parse(event.data);
        lastUpdate = new Date();
        connected = true;
      } catch (error) {
        console.error('[Admin] Error parsing metrics:', error);
      }
    });

    eventSource.onerror = (error) => {
      console.error('[Admin] SSE connection error:', error);
      connected = false;
    };

    eventSource.onopen = () => {
      connected = true;
      console.log('[Admin] SSE connection established');
    };
  });

  onDestroy(() => {
    if (eventSource) {
      eventSource.close();
    }
  });

  function getAlertClass(level: string) {
    switch (level) {
      case 'critical':
        return 'alert-critical';
      case 'error':
        return 'alert-error';
      case 'warning':
        return 'alert-warning';
      default:
        return 'alert-info';
    }
  }
</script>

<section class="admin-dashboard">
  <header class="admin-header">
    <h1>Admin Dashboard</h1>
    <div class="header-meta">
      <span class="header-chip" class:connected>
        <span class="status-dot"></span>
        {connected ? 'Live' : 'Offline'}
      </span>
      <span class="header-chip">
        <Icon name="controller" size={16} /> Running: {runningIds.size}
      </span>
      <span class="header-chip">
        <Icon name="info" size={16} /> Updated: {lastUpdate.toLocaleTimeString()}
      </span>
    </div>
  </header>

  {#if alerts.length > 0}
    <section class="alerts">
      {#each alerts as alert}
        <div class="alert {getAlertClass(alert.level)}">
          <Icon name="info" size={16} />
          <span>{alert.message}</span>
        </div>
      {/each}
    </section>
  {/if}

  <section class="system-cards">
    <article class="system-card">
      <h2>CPU Usage</h2>
      <p class="metric-value">{cpu}%</p>
    </article>
    <article class="system-card">
      <h2>Memory Usage</h2>
      <p class="metric-value">{memory}%</p>
    </article>
    <article class="system-card">
      <h2>Disk Usage</h2>
      <p class="metric-value">{disk}%</p>
      <p class="metric-detail">{diskFree} GB free</p>
    </article>
    <article class="system-card">
      <h2>Active Processes</h2>
      <p class="metric-value">{processCount}</p>
    </article>
  </section>

  {#if processes.length > 0}
    <section>
      <h2>Running Processes</h2>
      <table class="games-table">
        <thead>
          <tr>
            <th>Game</th>
            <th>PID</th>
            <th>CPU</th>
            <th>Memory</th>
            <th>Status</th>
            <th>Crashes</th>
          </tr>
        </thead>
        <tbody>
          {#each processes as proc}
            <tr class:crashed={proc.crash_count > 0}>
              <td>{proc.game_title}</td>
              <td>{proc.pid ?? 'N/A'}</td>
              <td>{proc.cpu_percent?.toFixed(1) ?? '—'}%</td>
              <td>{proc.memory_mb?.toFixed(1) ?? '—'} MB</td>
              <td>{proc.status}</td>
              <td>{proc.crash_count}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>
  {/if}

  <section>
    <h2>Discovered Games</h2>
    <table class="games-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Type</th>
          <th>Players</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {#each mappedGames as game}
          <tr class:running={runningIds.has(game.id)}>
            <td>{game.title}</td>
            <td>{game.type}</td>
            <td>{game.meta?.players ?? '—'}</td>
            <td>{runningIds.has(game.id) ? 'Running' : 'Idle'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
</section>

<style>
  .admin-dashboard {
    padding: var(--space-8);
    display: grid;
    gap: var(--space-6);
  }

  .admin-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .header-meta {
    display: flex;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .header-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-full);
    border: 1px solid rgba(139, 92, 246, 0.3);
    font-size: var(--text-xs);
  }

  .header-chip.connected {
    border-color: rgba(34, 197, 94, 0.5);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(139, 92, 246, 0.6);
    animation: pulse 2s ease-in-out infinite;
  }

  .connected .status-dot {
    background: rgba(34, 197, 94, 0.9);
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .alerts {
    display: grid;
    gap: var(--space-2);
  }

  .alert {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-lg);
    font-size: var(--text-sm);
  }

  .alert-critical {
    background: rgba(220, 38, 38, 0.15);
    border: 1px solid rgba(220, 38, 38, 0.4);
    color: rgb(252, 165, 165);
  }

  .alert-error {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.4);
    color: rgb(254, 202, 202);
  }

  .alert-warning {
    background: rgba(245, 158, 11, 0.15);
    border: 1px solid rgba(245, 158, 11, 0.4);
    color: rgb(253, 230, 138);
  }

  .alert-info {
    background: rgba(59, 130, 246, 0.15);
    border: 1px solid rgba(59, 130, 246, 0.4);
    color: rgb(191, 219, 254);
  }

  .system-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: var(--space-4);
  }

  .system-card {
    padding: var(--space-4);
    border-radius: var(--radius-xl);
    border: 1px solid rgba(139, 92, 246, 0.25);
    background: rgba(20, 20, 30, 0.8);
  }

  .system-card h2 {
    margin: 0 0 var(--space-2) 0;
    font-size: var(--text-sm);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.7);
  }

  .metric-value {
    margin: 0;
    font-size: var(--text-3xl);
    font-weight: 700;
  }

  .metric-detail {
    margin: var(--space-1) 0 0 0;
    font-size: var(--text-xs);
    color: rgba(255, 255, 255, 0.6);
  }

  .games-table {
    width: 100%;
    border-collapse: collapse;
    background: rgba(10, 10, 20, 0.6);
    border-radius: var(--radius-xl);
    overflow: hidden;
  }

  .games-table th,
  .games-table td {
    padding: var(--space-3) var(--space-4);
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .games-table th {
    font-size: var(--text-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.7);
    background: rgba(0, 0, 0, 0.3);
  }

  .games-table tr.running {
    background: rgba(57, 255, 20, 0.12);
  }

  .games-table tr.crashed {
    background: rgba(220, 38, 38, 0.12);
  }

  .games-table tr:last-child td {
    border-bottom: none;
  }
</style>
