<script setup lang="ts">
// Settings: GlimStone's settings navigation beside the page, tiles in the visitor's order with cards and a list in
// its groups without them. Where the column is too narrow for both they take turns, and /settings alone is the list.
import { componentText } from '@glimstone/core';
import { notifyCardText } from '@glimstone/core/notifyCardTexts';
import { SettingsNav } from '@glimstone/vue';
import { computed, onBeforeUnmount, ref, watch, type Component } from 'vue';
import { config } from '@/src/config';
import { glyph } from '@/src/glyphs';
import { language, t } from '@/src/i18n';
import { prefs } from '@/src/prefs';
import { go, route } from '@/src/router';
import SignInPage from '@/src/signin/SignInPage.vue';
import { settingsLocked } from '@/src/signin/state';
import Apps from './Apps.vue';
import Fortress from './Fortress.vue';
import General from './General.vue';
import Info from './Info.vue';
import Look from './Look.vue';
import Notify from './Notify.vue';
import SignIn from './SignIn.vue';
import { GROUPS, type Page } from './groups';

const PAGES: Record<Page, { g: string; component: Component }> = {
  general: { g: 'IconTabGeneral', component: General },
  look: { g: 'IconTabLook', component: Look },
  app: { g: 'IconTabApp', component: Apps },
  notify: { g: 'IconNotifications', component: Notify },
  signin: { g: 'IconTabSecurity', component: SignIn },
  fortress: { g: 'IconLink', component: Fortress },
  info: { g: 'IconInfo', component: Info },
};
const isPage = (id: string | undefined): id is Page => !!id && id in PAGES;

// The column and the page take turns below 36rem of the navigation's own width, as its stylesheet does.
const TURNS = 576;
const root = ref<{ $el: HTMLElement } | null>(null);
const narrow = ref(false);
let watcher: ResizeObserver | undefined;
// A stranger's sign-in stands where the navigation goes, so it is measured once it shows.
watch(root, (nav) => {
  watcher?.disconnect();
  if (!nav) return;
  watcher = new ResizeObserver(([entry]) => { narrow.value = (entry?.contentRect.width ?? TURNS) < TURNS; });
  watcher.observe(nav.$el);
}, { flush: 'post' });
onBeforeUnmount(() => watcher?.disconnect());

const asked = computed(() => route.parts[1]);
const page = computed<Page | null>(() => (isPage(asked.value) ? asked.value : narrow.value ? null : 'general'));
const shown = computed(() => PAGES[page.value ?? 'general']);

// GlimStone's card brings the word for Notifications in every language.
const label = (id: Page) => (id === 'notify' ? notifyCardText(language()).title : t('settings.tabs.' + id));
const groups = computed(() => GROUPS.map((g) => ({
  title: t('settings.groups.' + g.id),
  items: g.pages.map((id) => ({ id, label: label(id), glyph: glyph(PAGES[id].g), href: '/settings/' + id })),
})));
const text = computed(() => componentText(language()).settingsNav);
</script>

<template>
  <div class="cp-settings">
    <SignInPage v-if="settingsLocked(config.publicUploads)" />
    <SettingsNav v-else ref="root" :groups="groups" :model-value="page" :label="t('settings.title')" back-href="/settings"
      :order="prefs.settingsOrder" :text="text" @update:model-value="(id) => go(id ? '/settings/' + id : '/settings')"
      @reorder="(order) => (prefs.settingsOrder = order)">
      <div class="cp-settings-body">
        <component :is="shown.component" :key="page ?? 'list'" />
      </div>
    </SettingsNav>
  </div>
</template>
