<script setup lang="ts">
// What the server takes in: the storage all shares together may use, and the owner's switch that lets everyone who
// knows the address send, with what such strangers may send. The switch waits for the owner's password, since until
// then every visitor is an admin anyway.
import { Card, FieldRow, Toggle } from '@glimstone/vue';
import { Select } from '@glimstone/vue/Select';
import { computed, onMounted, reactive } from 'vue';
import { EXPIRY_OPTIONS } from '@/lib/expiry';
import { config } from '@/src/config';
import { t } from '@/src/i18n';
import { toast } from '@/src/toast';

interface Limits { maxFileSize: number; maxExpiry: string; perDay: number }

const GB = 1 << 30;
const state = reactive({ loaded: false, on: false, ready: false, limits: { maxFileSize: 0, maxExpiry: '', perDay: 0 } as Limits, quota: 0 });

// The select takes strings, so the byte counts travel as their decimal text.
const sizes = (gigabytes: number[]) => [
  ...gigabytes.map((n) => ({ value: String(n * GB), label: t('public.gb', { n }) })),
  { value: '0', label: t('public.noLimit') },
];
const fileSizes = computed(() => sizes([1, 2, 5, 10]));
const perDay = computed(() => sizes([1, 5, 10, 20, 50]));
// A quota from STORAGE_QUOTA that none of the steps match stays selectable as it is.
const quotas = computed(() => {
  const steps = sizes([50, 100, 250, 500, 1000]);
  if (steps.some((o) => o.value === String(state.quota))) return steps;
  return [{ value: String(state.quota), label: t('public.gb', { n: Math.round((state.quota / GB) * 10) / 10 }) }, ...steps];
});
const expiries = computed(() => EXPIRY_OPTIONS.filter((o) => o.value !== 'never').map((o) => ({ value: o.value, label: t('expiry.' + o.value) })));

async function call(method: 'GET' | 'PUT', body?: unknown) {
  const res = await fetch('/api/uploads/public', {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  const next = (await res.json()) as { on: boolean; ready: boolean; limits: Limits };
  Object.assign(state, next, { loaded: true });
  config.publicUploads = next.on;
  config.strangerLimits = next.on ? next.limits : null;
}

async function save(change: Partial<{ on: boolean; limits: Limits }>) {
  try {
    await call('PUT', { on: state.on, limits: state.limits, ...change });
  } catch {
    toast(t('public.failed'), 'fail');
  }
}

async function saveQuota(quota: number) {
  try {
    const res = await fetch('/api/storage', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quota }) });
    if (!res.ok) throw new Error(String(res.status));
    state.quota = ((await res.json()) as { quota: number }).quota;
  } catch {
    toast(t('public.failed'), 'fail');
  }
}

const quota = computed({ get: () => String(state.quota), set: (v: string) => void saveQuota(Number(v)) });
const setLimit = (change: Partial<Limits>) => void save({ limits: { ...state.limits, ...change } });
const on = computed({ get: () => state.on, set: (v: boolean) => void save({ on: v }) });
const maxFileSize = computed({ get: () => String(state.limits.maxFileSize), set: (v: string) => setLimit({ maxFileSize: Number(v) }) });
const maxExpiry = computed({ get: () => state.limits.maxExpiry, set: (v: string) => setLimit({ maxExpiry: v }) });
const dayAmount = computed({ get: () => String(state.limits.perDay), set: (v: string) => setLimit({ perDay: Number(v) }) });

onMounted(() => {
  call('GET').catch(() => undefined);
  fetch('/api/storage').then(async (res) => { if (res.ok) state.quota = ((await res.json()) as { quota: number }).quota; }).catch(() => undefined);
});
</script>

<template>
  <Card v-if="state.loaded" :title="t('public.title')">
    <FieldRow :label="t('public.quota')" :hint="t('public.quotaHint')">
      <Select v-model="quota" :options="quotas" list-id="cp-storage-quota" />
    </FieldRow>
    <FieldRow :label="t('public.switch')" :hint="t('public.switchHint')">
      <Toggle v-model="on" :refused="state.ready ? undefined : t('public.needsPassword')" />
    </FieldRow>
    <template v-if="state.on">
      <FieldRow :label="t('public.maxFileSize')" :hint="t('public.maxFileSizeHint')">
        <Select v-model="maxFileSize" :options="fileSizes" list-id="cp-public-size" />
      </FieldRow>
      <FieldRow :label="t('public.maxExpiry')" :hint="t('public.maxExpiryHint')">
        <Select v-model="maxExpiry" :options="expiries" list-id="cp-public-expiry" />
      </FieldRow>
      <FieldRow :label="t('public.perDay')" :hint="t('public.perDayHint')">
        <Select v-model="dayAmount" :options="perDay" list-id="cp-public-day" />
      </FieldRow>
    </template>
  </Card>
</template>
