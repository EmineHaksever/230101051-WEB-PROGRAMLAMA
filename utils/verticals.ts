import type { HomeContent, ProductType } from '~/types'

export const verticals = {
  flight: {
    brandTitle: 'Popüler Hava Yolları',
    directory: 'Popüler Uçak Bileti Noktaları',
    title: 'Uçak Bileti İçin Neden Turna?',
    intro: 'Kalkış saatini, varış havalimanını ve fiyatı birlikte değerlendirerek yolculuğunuza uygun uçuşu seçebilirsiniz.',
    faqTitle: 'Uçak Bileti ile İlgili Sıkça Sorulan Sorular',
    items: [
      { q: 'Bagaj hakkımı nasıl öğrenirim?', a: 'Uçuş detayındaki bagaj bilgisini kontrol edin. Kabin bagajı ile teslim edilen bagajın sınırları farklı olabilir.' },
      { q: 'Koltuk seçimi kesinleşir mi?', a: 'Demo sırasında yaptığınız seçim hava yolunun koltuk planına iletilmez.' },
      ...commonQuestions()
    ]
  },
  hotel: {
    brandTitle: '',
    directory: 'Popüler Otel Lokasyonları',
    title: 'Otel İçin Neden Turna?',
    intro: 'Denize yakın bir tatil veya kısa bir şehir gezisi için önce temanızı seçin, ardından otelleri konum ve fiyat üzerinden karşılaştırın.',
    faqTitle: 'Otel ile İlgili Sıkça Sorulan Sorular',
    items: [
      { q: 'Kahvaltı fiyata dahil mi?', a: 'Otelin konaklama tipine bakın. Sadece oda seçeneğinde kahvaltı ayrı ücretlendirilebilir.' },
      { q: 'Termal otelleri nasıl bulurum?', a: 'Otel Temaları bölümünden Termal Oteller kartını açın.' },
      ...commonQuestions()
    ]
  },
  bus: {
    brandTitle: 'Popüler Otobüs Firmaları',
    directory: 'Otobüs Bileti Lokasyonları',
    title: 'Otobüs Bileti İçin Neden Turna?',
    intro: 'Aynı güzergâhtaki seferleri karşılaştırırken kalkış terminalini de inceleyin. Böylece evden terminale ulaşım süresini planınıza katabilirsiniz.',
    faqTitle: 'Otobüs Bileti ile İlgili Sıkça Sorulan Sorular',
    items: [
      { q: 'Cam kenarı koltuk ayırabilir miyim?', a: 'Demo sepeti gerçek bir koltuğu ayırmaz. Koltuk düzeni seferden sefere değişebilir.' },
      { q: 'Hangi terminalden bineceğim?', a: 'Rota bağlantısını açıp seferin kalkış noktasını kontrol edin. Aynı şehirde birden fazla terminal olabilir.' },
      ...commonQuestions()
    ]
  },
  car: {
    brandTitle: 'Araç Kiralama Firmaları',
    directory: 'Araç Kiralama Lokasyonları',
    title: 'Araç Kiralama İçin Neden Turna?',
    intro: 'Şehir içinde küçük bir araç, uzun bir aile yolculuğunda geniş bir bagaj işinize yarayabilir. Araçları günlük ücret ve kapasite açısından karşılaştırabilirsiniz.',
    faqTitle: 'Araç Kiralama ile İlgili Sıkça Sorulan Sorular',
    items: [
      { q: 'Teslim alırken depozito öder miyim?', a: 'Bu uygulamada depozito alınmaz ve kartınıza bloke konmaz.' },
      { q: 'Valizlerim için hangi aracı seçmeliyim?', a: 'Yolcu sayısıyla birlikte bagaj kapasitesini de kontrol edin. Arka koltuklar doluyken kullanılabilir alan azalabilir.' },
      ...commonQuestions()
    ]
  },
  ferry: {
    brandTitle: 'Popüler Feribot Firmaları',
    directory: 'Popüler Feribot Aramaları',
    title: 'Feribot Bileti İçin Neden Turna?',
    intro: 'Ada yolculuğunuzu planlarken kalkış limanını ve sefer saatini birlikte görebilir, dönüş için farklı rotaları inceleyebilirsiniz.',
    faqTitle: 'Feribot Bileti ile İlgili Sıkça Sorulan Sorular',
    items: [
      { q: 'Feribota araçla binebilir miyim?', a: 'Her sefer araç taşımaz. Yolcu bileti tek başına aracınız için yer sağlamaz.' },
      { q: 'Hangi limana gitmeliyim?', a: 'Sefer detayındaki kalkış limanına bakın. Aynı adaya farklı limanlardan sefer düzenlenebilir.' },
      ...commonQuestions()
    ]
  }
}

function commonQuestions() {
  return [
    { q: 'Ödeme sırasında hesabımdan para çekilir mi?', a: 'Ödeme adımı bir simülasyondur. Kart bilgisi girmezsiniz ve gerçek bir rezervasyon oluşmaz.' },
    { q: 'Deneme rezervasyonumu nasıl iptal ederim?', a: 'Hesabınızdaki siparişlerden rezervasyonu açıp iptal seçeneğini kullanın. İşlem yalnızca demo kaydını değiştirir.' },
    { q: 'Kazandığım puanları gerçek seyahatlerde kullanabilir miyim?', a: 'Puanlar yalnızca bu ders projesindeki üyelik deneyimini denemeniz içindir. Parasal karşılığı yoktur.' }
  ]
}

export function verticalRoutePath(r: import('~/types').PopularRoute) {
  if (r.type === 'bus') return '/otobus-bileti/' + slugify(r.from) + '-' + slugify(r.to)
  if (r.type === 'hotel') return '/otel/' + slugify(r.to)
  return '/urun/' + r.productId
}

export const verticalThemes = [
  ['Balayı', 'heart', 'İlk tatilinizi çiftlere özel odalarda ve sakin koylarda geçirin.'],
  ['Butik', 'star', 'Az odalı, kendine özgü tasarımlı otellerde konaklayın.', 'butik-oteller'],
  ['Bungalov', 'home', 'Ahşap evinizin verandasında kuş sesleriyle güne başlayın.'],
  ['Denize Sıfır', 'beach', 'Odanızdan çıkıp birkaç adımda sahile ulaşın.', 'denize-sifir-oteller'],
  ['Aqua Parklı', 'pool', 'Su kaydıraklarında çocuklarla birlikte eğlenin.'],
  ['Doğa', 'spa', 'Orman yürüyüşlerinden sonra yeşilin içinde dinlenin.'],
  ['Golf', 'area', 'Golf sahasına yakın konaklayıp oyuna daha çok vakit ayırın.'],
  ['Termal', 'spa', 'Sıcak su havuzlarında günün yorgunluğunu atın.', 'termal-oteller']
].map(([name, icon, description, slug]) => ({
  label: name + ' Otelleri', icon, description,
  to: slug ? '/kategori/' + slug : verticalSearch('hotel', name)
}))

export function verticalSearch(type: ProductType, name: string) {
  return '/arama?type=' + type + '&q=' + encodeURIComponent(name)
}

export function verticalTabs(type: ProductType, data: HomeContent) {
  const local = 'İstanbul|Antalya|İzmir|Ankara|Bodrum|Fethiye|Marmaris|Trabzon|Mardin|Dalaman|Kayseri|Bursa'
  const abroad = 'Paris|Roma|Londra|Dubai|Berlin|Amsterdam|Barselona|Atina|Viyana|Madrid|Prag|Milano'
  function tab(label: string, names: string) {
    return { label, links: names.split('|').map(name => ({
      label: type === 'hotel' ? name + ' Otelleri' : name,
      to: cities.find(city => city.label === name)?.to ?? verticalSearch(type, name)
    })) }
  }
  const routes = data.popularRoutes.filter(r => r.type === type)
    .map(r => ({ label: r.label, to: verticalRoutePath(r) }))
  const cities = data.cities.map(({ name, slug }) => ({
    label: name,
    to: type === 'hotel' ? '/otel/' + slug : `/arama?q=${encodeURIComponent(name)}&tur=${type}&type=${type}`
  }))
  if (type === 'car') return [
    tab('Popüler Havalimanları', 'İstanbul|Sabiha Gökçen|Antalya|İzmir Adnan Menderes|Ankara Esenboğa|Dalaman|Milas Bodrum|Trabzon|Kayseri|Gaziantep|Çukurova|Diyarbakır'.split('|').map(name => name + ' Havalimanı').join('|')),
    tab('Popüler Yurt İçi Şehirleri', local), tab('Popüler Yurt Dışı Şehirleri', abroad)
  ]
  if (type === 'hotel') return [
    tab('Popüler Otel Destinasyonları', local),
    { label: 'Otel Temaları', links: verticalThemes },
    tab('Popüler Uluslararası Destinasyonlar', abroad),
    tab('Popüler Ülkeler', 'Türkiye|Almanya|Fransa|İtalya|İspanya|Yunanistan|Hollanda|İngiltere|Portekiz|Avusturya|Mısır|Japonya')
  ]
  if (type === 'ferry') {
    const ferries = data.popularRoutes.filter(r => r.type === type)
    const greek = /Sakız|Rodos|Midilli|Samos|Kos/
    const cyprus = /Girne|Kıbrıs|Mağusa/
    return ['İç Hatlar', 'Yunan Adaları', 'Kıbrıs', 'Yurt Dışı'].map((label, index) => ({
      label, links: ferries.filter(r => {
        const ports = r.from + ' ' + r.to
        const international = greek.test(ports) || cyprus.test(ports)
        return [!international, greek.test(ports), cyprus.test(ports), international][index]
      }).map(r => ({ label: r.label, to: verticalRoutePath(r), route: r }))
    }))
  }
  return [
    { label: 'Rotalar', links: routes },
    { label: 'Lokasyonlar', links: cities }
  ].filter(tab => tab.links.length)
}