<script setup lang="ts">
import { COFFEE_BUTTON_SVG, componentText, parseAmount, type CryptoCoin, type CryptoNetwork, type GiveFrequency, type UpdateState } from '@glimstone/core';
import { BrandMark, CoffeeDialog, CryptoDonateDialog, InfoAboutCard, InfoComponentsCard, InfoHelpCard, InfoVersionCard, PaypalDialog, Selector, usePaypalButtons } from '@glimstone/vue';
import { computed, h, nextTick, onMounted, onUnmounted, ref, watch, type FunctionalComponent } from 'vue';
import { copyText } from '@/lib/clipboard';
import { releaseState } from '@/lib/release';
import { glyph } from '@/src/glyphs';
import { kitComponents, kitRows, loadKitComponents } from '@/src/settings/components';
import { COFFEE_WIDGET, coins, PAYPAL, PAYPAL_AMOUNTS } from '@/src/settings/donate';
import ReleaseNotesWindow from '@/src/settings/ReleaseNotesWindow.vue';
import { language, t } from '@/src/i18n';
import { toast } from '@/src/toast';
import { version } from '@/package.json';

const REPO = 'https://github.com/junkerderprovinz/castleparcel';
const DISCORD = 'https://discord.gg/R99DBA8Mh7';
const UPDATE_GUIDE = `${REPO}#updating`;

const words = computed(() => componentText(language()));
const rows = computed(() => kitRows(kitComponents.value, t));
onMounted(loadKitComponents);

// The page may only talk to its own server, which asks GitHub on its behalf.
const update = ref<UpdateState>({ kind: 'unchecked' });
async function check() {
  update.value = { kind: 'checking' };
  try {
    const res = await fetch('/api/latest-release');
    update.value = releaseState(await res.json(), version);
  } catch {
    update.value = { kind: 'failed' };
  }
}

// While a newer release waits, its notes are what is new.
const notes = ref<string | null>(null);
const whatsNew = () => {
  notes.value = update.value.kind === 'available' ? update.value.version : version;
};

const svgMark = (svg: string): FunctionalComponent => () => h(BrandMark, { svg });
const coffeeArt = svgMark(COFFEE_BUTTON_SVG);

// A giving window is mounted only while it is open, so nothing from a payment service loads before somebody asks.
type Giving = 'coffee' | 'paypal' | 'crypto';
const giving = ref<Giving | null>(null);
const dialog = ref<{ card: HTMLDivElement | null } | null>(null);
const close = () => { giving.value = null; };
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
watch(giving, async (now) => {
  document.removeEventListener('keydown', onKey);
  if (!now) return;
  document.addEventListener('keydown', onKey);
  await nextTick();
  dialog.value?.card?.focus();
});
onUnmounted(() => document.removeEventListener('keydown', onKey));

const frequency = ref<GiveFrequency>('once');
const preset = ref<string | null>('25');
const typed = ref('');
const typedValid = computed(() => parseAmount(typed.value) !== null);
const status = ref<'idle' | 'done' | 'failed'>('idle');
watch(typed, () => { if (typedValid.value) preset.value = null; });
function pickPreset(amount: string) {
  preset.value = amount;
  typed.value = '';
}
const buttonsRef = usePaypalButtons(() => ({
  config: PAYPAL,
  frequency: frequency.value,
  amount: typedValid.value ? parseAmount(typed.value) : preset.value,
  description: 'CastleParcel',
  onDone: () => { status.value = 'done'; },
  onError: () => { status.value = 'failed'; },
}));

const offered = computed(() => coins());
const coin = ref<CryptoCoin>(offered.value[0]!);
const network = ref<CryptoNetwork>(coin.value.networks[0]!);
function pick(next: CryptoCoin, on: CryptoNetwork) {
  coin.value = next;
  network.value = on;
}
async function copyAddress(on: CryptoNetwork) {
  toast(t(await copyText(on.address) ? 'common.copied' : 'common.copyFailed'));
}

function bugReport() {
  const report = JSON.stringify({ app: 'CastleParcel', version, userAgent: navigator.userAgent, secureContext: isSecureContext }, null, 2);
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([report], { type: 'application/json' })), download: 'castleparcel-bug-report.json' });
  a.click();
  URL.revokeObjectURL(a.href);
  toast(t('info.bugSaved'));
}
</script>

<template>
  <InfoVersionCard :text="words.versionCard" name="CastleParcel" :version="version" :repo-url="REPO" route="guide" :state="update" :on-check="check" :guide-url="UPDATE_GUIDE" :on-whats-new="whatsNew" />
  <InfoComponentsCard :text="words.componentsCard" name="CastleParcel" :rows="rows" />
  <InfoHelpCard :repo-url="REPO" :repo-glyph="glyph('IconGithub')" :discord-url="DISCORD" :discord-glyph="glyph('IconDiscord')" :bug-glyph="glyph('IconDiagnostics')" :on-bug-report="bugReport"
    :text="{ title: t('info.help'), report: t('info.report'), repoButton: t('info.repo'), discordButton: t('info.discord'), mailButton: '', mailSubject: '', bugReport: t('info.bug'), bugReportSub: t('info.bugSub') }" />
  <InfoAboutCard :coffee-art="coffeeArt" :paypal-glyph="glyph('IconPayPal')" :crypto-glyph="glyph('IconBitcoin')"
    :on-coffee="() => (giving = 'coffee')" :on-paypal="() => (giving = 'paypal')" :on-crypto="() => (giving = 'crypto')"
    :text="{ title: t('info.about'), body: t('info.body'), coffee: t('info.coffee'), coffeeButton: t('info.coffeeButton'), paypalButton: t('info.paypal'), cryptoButton: t('info.crypto') }" />
  <ReleaseNotesWindow v-if="notes" :version="notes" :repo="REPO" @close="notes = null" />
  <Teleport v-if="giving" to="body">
    <CoffeeDialog v-if="giving === 'coffee'" ref="dialog" :widget-url="COFFEE_WIDGET"
      :text="{ title: 'Buy Me a Coffee', appeal: t('info.appeal'), intro: t('info.coffeeIntro'), closeLabel: t('common.close') }" @close="close" />
    <PaypalDialog v-else-if="giving === 'paypal'" ref="dialog" v-model:frequency="frequency" v-model:typed="typed"
      :text="{
        title: 'PayPal', appeal: t('info.appeal'), intro: t('info.paypalIntro'), frequencyLabel: t('info.often'),
        frequencies: { once: t('info.once'), month: t('info.monthly'), year: t('info.yearly') },
        amountLabel: t('info.amount'), otherAmount: t('info.otherAmount'), loading: t('info.paypalLoading'),
        thanks: t('info.paypalThanks'), failed: t('info.paypalFailed'), closeLabel: t('common.close'),
      }"
      :amounts="PAYPAL_AMOUNTS" currency-symbol="€" :preset="preset" :typed-valid="typedValid" :buttons-ref="buttonsRef" :status="status"
      @update:preset="pickPreset" @close="close">
      <template #selector="{ labelledBy, options, value, onChange }">
        <Selector :aria-labelledby="labelledBy" :model-value="value" :items="options.map((o) => ({ id: o.value, label: o.label }))" activation="manual" inline button-height @update:model-value="onChange" />
      </template>
    </PaypalDialog>
    <CryptoDonateDialog v-else-if="giving === 'crypto'" ref="dialog" :coins="offered" :coin="coin" :network="network"
      :text="{ title: t('info.cryptoTitle'), appeal: t('info.appealCrypto'), intro: t('info.cryptoIntro'), networks: t('info.networks'), copyLabel: t('info.copyAddress'), closeLabel: t('common.close') }"
      @pick="pick" @copy="(_, on) => copyAddress(on)" @close="close" />
  </Teleport>
</template>
