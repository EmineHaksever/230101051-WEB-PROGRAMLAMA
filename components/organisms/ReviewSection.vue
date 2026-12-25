<script setup lang="ts">
// ORGANİZMA: Ürün değerlendirmeleri: puan özeti, sayfalı liste (API) ve yorum yazma formu (Firestore / demo).
const props = defineProps<{ productId: string; productTitle: string; rating: number; reviewCount: number }>()
const page = ref(1)
const { data, pending, error, refresh } = useProductReviews(() => props.productId, page)
const auth = useAuthStore()
const account = useAccountStore()
const ui = useUiStore()
const toast = useToast()

const form = reactive({ rating: 0, title: '', text: '' })
const { errors, validate, validateField, clearErrors } = useFormValidation(form, {
  rating: [(v) => Number(v) > 0 || 'Lütfen puan verin.'],
  title: [validators.required(), validators.minLength(3), validators.maxLength(80)],
  text: [validators.required(), validators.minLength(10, 'Yorum en az 10 karakter olmalı.'), validators.maxLength(1000)]
})
const saving = ref(false)
const myReviews = computed(() => account.reviews.filter((r) => r.productId === props.productId))
onMounted(async () => {
  await auth.waitUntilReady()
  if (auth.isLoggedIn) await account.loadReviews().catch(() => undefined)
})

async function submit(): Promise<void> {
  if (!auth.isLoggedIn) {
    ui.openLogin()
    return
  }
  if (!validate()) return
  saving.value = true
  try {
    await account.addReview({ productId: props.productId, productTitle: props.productTitle, rating: form.rating, title: form.title.trim(), text: form.text.trim() })
    toast.success('Yorumunuz eklendi. Teşekkürler!')
    Object.assign(form, { rating: 0, title: '', text: '' })
    clearErrors()
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section id="yorumlar" class="rs">
    <h2 class="section-title">Değerlendirmeler</h2>
    <div class="rs__grid">
      <aside class="rs__summary">
        <strong class="rs__score">{{ rating.toFixed(1) }}</strong>
        <BaseRating :value="rating" :size="22" />
        <p class="muted">{{ reviewCount }} değerlendirme</p>
        <form class="rs__form" novalidate @submit.prevent="submit">
          <h3>Yorum yazın</h3>
          <ClientOnly>
            <p v-if="!auth.isLoggedIn" class="muted">Yorum yazmak için <button type="button" class="rs__link" @click="ui.openLogin()">giriş yapın</button>.</p>
          </ClientOnly>
          <div>
            <span class="rs__lbl">Puanınız</span>
            <BaseRating :value="form.rating" :size="28" interactive @select="form.rating = $event; validateField('rating')" />
            <p v-if="errors.rating" class="rs__err">{{ errors.rating }}</p>
          </div>
          <FormField label="Başlık" for="review-title" :error="errors.title" required>
            <BaseInput id="review-title" v-model="form.title" :invalid="!!errors.title" :maxlength="80" @blur="validateField('title')" />
          </FormField>
          <FormField label="Yorumunuz" for="review-text" :error="errors.text" required>
            <BaseTextarea id="review-text" v-model="form.text" :invalid="!!errors.text" :maxlength="1000" @blur="validateField('text')" />
          </FormField>
          <BaseButton type="submit" :loading="saving" block>Gönder</BaseButton>
        </form>
      </aside>
      <div>
        <ReviewItem v-for="r in myReviews" :key="r.id" :review="r" />
        <div v-if="pending && !data"><BaseSkeleton v-for="i in 3" :key="i" height="90px" style="margin-bottom: 12px" /></div>
        <ErrorState v-else-if="error" :message="apiErrorMessage(error)" @retry="refresh()" />
        <EmptyState v-else-if="data && !data.items.length && !myReviews.length" icon="comment" title="Henüz yorum yok" text="İlk yorumu siz yazın." />
        <template v-else-if="data">
          <ReviewItem v-for="r in data.items" :key="r.id" :review="r" />
          <AppPagination :page="data.pagination.page" :total-pages="data.pagination.totalPages" @change="page = $event" />
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rs__grid { display: grid; grid-template-columns: 340px 1fr; gap: 32px; align-items: start; }
.rs__summary { background: var(--c-bg-soft); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 6px; }
.rs__score { font-size: 44px; line-height: 1; color: var(--c-primary); }
.rs__form { margin-top: 16px; display: flex; flex-direction: column; gap: 12px; }
.rs__form h3 { font-size: 16px; }
.rs__lbl { font-size: 13px; font-weight: 600; color: var(--c-text-soft); display: block; }
.rs__err { color: var(--c-danger); font-size: 12.5px; }
.rs__link { border: 0; background: none; padding: 0; color: var(--c-purple); font-weight: 600; text-decoration: underline; }
@media (max-width: 991px) { .rs__grid { grid-template-columns: 1fr; } }
</style>
