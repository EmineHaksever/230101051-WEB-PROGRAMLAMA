<script setup lang="ts">
// MOLEKÜL: Şehir otel listeleme ve otel detay sayfalarındaki "Özel Fırsatlar" kupon şeridi. Varsayılanlar otel kampanyasıdır.
withDefaults(defineProps<{
  title?: string
  badge?: string
  description?: string
  ctaLabel?: string
  to?: string
  code?: string
}>(), {
  title: 'Özel Fırsatlar',
  badge: 'Size özel',
  description: 'Otellerde 2500 TL ek indirim',
  ctaLabel: 'Kampanyayı Gör',
  to: '/kampanyalar/yurt-ici-otel-2500',
  code: 'OTEL2500'
})
</script>

<template>
  <div class="ds">
    <p class="ds__title">{{ title }}</p>
    <div class="ds__ticket">
      <div class="ds__stub">
        <span class="ds__badge">
          <BaseIcon name="chevronDoubleRight" :size="14" />
          {{ badge }}
        </span>
      </div>
      <span class="ds__divider" aria-hidden="true">
        <span class="ds__notch ds__notch--top" />
        <span class="ds__dash" />
        <span class="ds__notch ds__notch--bottom" />
      </span>
      <div class="ds__body">
        <span class="ds__desc">{{ description }}</span>
        <NuxtLink :to="to" class="ds__cta" :title="code ? `Kupon kodu: ${code}` : undefined">
          {{ ctaLabel }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ds {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 86px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #dedbf9;
  background: linear-gradient(#eeecfb -30%, #faf9fd);
}

.ds__title {
  flex-shrink: 0;
  font-size: 16px;
  line-height: 21px;
  font-weight: 600;
  color: var(--c-purple);
}

.ds__ticket {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 52px;
  display: flex;
  align-items: stretch;
  background: #fff;
  border: 1px solid #dedbf9;
  border-radius: 10px;
  overflow: hidden;
}

.ds__stub {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 8px 14px;
}

.ds__badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--c-purple-light);
  color: var(--c-purple);
  font-size: 13px;
  line-height: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.ds__divider {
  position: relative;
  width: 1px;
  flex-shrink: 0;
}

.ds__dash {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 0;
  width: 1px;
  background: repeating-linear-gradient(#dedbf9 0 4px, transparent 4px 8px);
}

.ds__notch {
  position: absolute;
  left: 50%;
  width: 12px;
  height: 12px;
  transform: translateX(-50%);
  border-radius: 50%;
  border: 1px solid #dedbf9;
}

.ds__notch--top {
  top: -7px;
  background: #f3f1fc;
}

.ds__notch--bottom {
  bottom: -7px;
  background: #f8f7fd;
}

.ds__body {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 14px 8px 16px;
}

.ds__desc {
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: var(--c-purple);
}

.ds__cta {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  border-radius: 10px;
  background: #4a2d8c;
  color: #fff;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s ease;
}

.ds__cta:hover {
  background: #3b2273;
}

@media (max-width: 767px) {
  .ds {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .ds__ticket {
    flex-wrap: wrap;
    height: auto;
  }

  .ds__divider {
    display: none;
  }

  .ds__stub {
    padding: 10px 12px 0;
  }

  .ds__body {
    width: 100%;
    padding: 8px 12px 10px;
  }
}
</style>
