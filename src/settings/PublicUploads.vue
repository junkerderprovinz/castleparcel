<script setup lang="ts">
// The owner's switch that lets everyone who knows the address send, and what such strangers may send. It waits for
// the owner's password, since until then every visitor is an admin anyway.
import { Card, FieldRow, Toggle } from '@glimstone/vue';
import { Select } from '@glimstone/vue/Select';
import { computed, onMounted, reactive } from 'vue';
import { EXPIRY_OPTIONS } from '@/lib/expiry';
import { config } from '@/src/config';
import { t } from '@/src/i18n';
import { toast } from '@/src/toast';

interface Limits { maxFileSize: number; maxExpiry: string; perDay: number }

const GB = 1 << 30;
const state = reactive({ loaded: false, on: false, ready: false, limits: { maxFileSize: 0, maxExpiry: '', perDay: 0 } as Limits });

// The select takes strings, so the byte counts travel as their decimal text.
const sizes = (gigabytes: number[]) => [
  ...gigabytes.map((n) => ({ value: String(n * GB), label: t('public.gb', { n }) })),
  { value: '0', label: t('public.noLimit') },
];
const fileSizes = computed(() => sizes([1, 2, 5, 10]));
const perDay = computed(() => sizes([1, 5, 10, 20, 50]));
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

const setLimit = (change: Partial<Limits>) => void save({ limits: { ...state.limits, ...change } });
const on = computed({ get: () => state.on, set: (v: boolean) => void save({ on: v }) });
const maxFileSize = computed({ get: () => String(state.limits.maxFileSize), set: (v: string) => setLimit({ maxFileSize: Number(v) }) });
const maxExpiry = computed({ get: () => state.limits.maxExpiry, set: (v: string) => setLimit({ maxExpiry: v }) });
const dayAmount = computed({ get: () => String(state.limits.perDay), set: (v: string) => setLimit({ perDay: Number(v) }) });

onMounted(() => call('GET').catch(() => undefined));
</script>

<template>
  <Card v-if="state.loaded" :title="t('public.title')">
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
