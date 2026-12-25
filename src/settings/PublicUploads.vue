<script setup lang="ts">
// What the server takes in: the storage all shares together may use, and the owner's switch that lets everyone who
// knows the address send, with what such strangers may send. The switch waits for the owner's password, since until
// then every visitor is an admin anyway.
import { Card, FieldRow, Toggle } from '@glimstone/vue';
import { Select } from '@glimstone/vue/Select';
import { Slider } from '@glimstone/vue/Slider';
import { computed, onMounted, reactive } from 'vue';
import { EXPIRY_OPTIONS } from '@/lib/expiry';
import { config } from '@/src/config';
import { t } from '@/src/i18n';
import { toast } from '@/src/toast';
import { gbScale } from './limitScale';

interface Limits { maxFileSize: number; maxExpiry: string; perDay: number }

const QUOTA = gbScale(10, 2000, 10);
const FILE = gbScale(1, 50, 1);
const DAY = gbScale(1, 100, 1);

const state = reactive({ loaded: false, on: false, ready: false, maxExpiry: '' });
const at = reactive({ quota: QUOTA.max, file: FILE.max, day: DAY.max });

const words = (scale: ReturnType<typeof gbScale>) => (position: number) =>
  scale.noLimit(position) ? t('public.noLimit') : t('public.gb', { n: position });
const expiries = computed(() => EXPIRY_OPTIONS.filter((o) => o.value !== 'never').map((o) => ({ value: o.value, label: t('expiry.' + o.value) })));
const limits = (): Limits => ({ maxFileSize: FILE.toBytes(at.file), maxExpiry: state.maxExpiry, perDay: DAY.toBytes(at.day) });

async function call(method: 'GET' | 'PUT', body?: unknown) {
  const res = await fetch('/api/uploads/public', {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  const next = (await res.json()) as { on: boolean; ready: boolean; limits: Limits };
  Object.assign(state, { loaded: true, on: next.on, ready: next.ready, maxExpiry: next.limits.maxExpiry });
  config.publicUploads = next.on;
  config.strangerLimits = next.on ? next.limits : null;
  return next.limits;
}

async function save(on = state.on) {
  try {
    await call('PUT', { on, limits: limits() });
  } catch {
    toast(t('public.failed'), 'fail');
  }
}

async function saveQuota() {
  try {
    const res = await fetch('/api/storage', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quota: QUOTA.toBytes(at.quota) }) });
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    toast(t('public.failed'), 'fail');
  }
}

// A slider reports every step while it is dragged, so its value is saved once it rests.
const timers = new Map<string, ReturnType<typeof setTimeout>>();
function later(key: string, run: () => void) {
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(run, 400));
}
const slid = (key: 'quota' | 'file' | 'day') => computed({
  get: () => at[key],
  set: (position: number) => {
    at[key] = position;
    later(key === 'quota' ? 'quota' : 'limits', () => void (key === 'quota' ? saveQuota() : save()));
  },
});
const quota = slid('quota');
const maxFileSize = slid('file');
const dayAmount = slid('day');
const on = computed({ get: () => state.on, set: (v: boolean) => void save(v) });
const maxExpiry = computed({ get: () => state.maxExpiry, set: (v: string) => { state.maxExpiry = v; void save(); } });

onMounted(() => {
  call('GET').then((saved) => {
    at.file = FILE.toPosition(saved.maxFileSize);
    at.day = DAY.toPosition(saved.perDay);
  }).catch(() => undefined);
  fetch('/api/storage').then(async (res) => {
    if (res.ok) at.quota = QUOTA.toPosition(((await res.json()) as { quota: number }).quota);
  }).catch(() => undefined);
});
</script>

<template>
  <Card v-if="state.loaded" :title="t('public.title')">
    <FieldRow :label="t('public.quota')" :hint="t('public.quotaHint')">
      <Slider v-model="quota" :min="QUOTA.min" :max="QUOTA.max" :step="QUOTA.step" :format="words(QUOTA)" data-cp="storage-quota" />
    </FieldRow>
    <FieldRow :label="t('public.switch')" :hint="t('public.switchHint')">
      <Toggle v-model="on" :refused="state.ready ? undefined : t('public.needsPassword')" />
    </FieldRow>
    <template v-if="state.on">
      <FieldRow :label="t('public.maxFileSize')" :hint="t('public.maxFileSizeHint')">
        <Slider v-model="maxFileSize" :min="FILE.min" :max="FILE.max" :step="FILE.step" :format="words(FILE)" data-cp="public-size" />
      </FieldRow>
      <FieldRow :label="t('public.maxExpiry')" :hint="t('public.maxExpiryHint')">
        <Select v-model="maxExpiry" :options="expiries" list-id="cp-public-expiry" />
      </FieldRow>
      <FieldRow :label="t('public.perDay')" :hint="t('public.perDayHint')">
        <Slider v-model="dayAmount" :min="DAY.min" :max="DAY.max" :step="DAY.step" :format="words(DAY)" data-cp="public-day" />
      </FieldRow>
    </template>
  </Card>
</template>

<style scoped>
/* The track keeps its length while the value beside it grows from 1 GB to 2000 GB. */
:deep(.glim-slider-value) {
  min-width: 5.5rem;
  white-space: nowrap;
  text-align: end;
}
</style>
